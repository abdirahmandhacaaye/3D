// Loading: fonts + images + Higgsfield GLBs, once per url. The frame is held (delayRender) until everything is loaded
// AND drawn, so no frame ever misses a texture or a model. A missing required file stops the render with its url.
import React, {useEffect, useLayoutEffect, useMemo, useRef, useState} from 'react';
import {useThree} from '@react-three/fiber';
import {cancelRender, continueRender, delayRender} from 'remotion';
import * as THREE from 'three';
import {GLTFLoader, type GLTF} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {fontsReady} from './theme';
import type {V3} from './Stage';

const IMG = new Map<string, HTMLImageElement | null>();
const GLB = new Map<string, GLTF>();
const PENDING = new Map<string, Promise<void>>();
let fonts = false;

const once = (key: string, make: () => Promise<void>) => {
  let p = PENDING.get(key);
  if (!p) {
    p = make();
    PENDING.set(key, p);
  }
  return p;
};
const loadImage = (url: string, optional: boolean) =>
  once('img:' + url, () =>
    new Promise<void>((res, rej) => {
      const im = new Image();
      im.onload = () => {
        IMG.set(url, im);
        res();
      };
      im.onerror = () => {
        if (optional) {
          IMG.set(url, null);
          res();
        } else rej(new Error(`case-file-3d: missing image ${url}`));
      };
      im.src = url;
    }),
  );
let loader: GLTFLoader | null = null;
const loadGlb = (url: string) =>
  once('glb:' + url, () => {
    loader ??= new GLTFLoader();
    return loader.loadAsync(url).then((g) => {
      g.scene.traverse((o) => {
        const m = o as THREE.Mesh;
        if (!m.isMesh) return;
        m.castShadow = true;
        m.receiveShadow = true;
        const mt = m.material as THREE.MeshStandardMaterial;
        for (const t of [mt.map, mt.normalMap, mt.roughnessMap, mt.metalnessMap]) if (t) t.anisotropy = 8;
      });
      GLB.set(url, g);
    });
  });

/** a loaded image (null if optional and missing) */
export const imageOf = (url: string) => IMG.get(url) ?? null;
export const glbOf = (url: string) => GLB.get(url) ?? null;

/** Renders its children only when fonts, images and GLBs are ready; holds the frame until they are drawn. */
export const AssetGate: React.FC<{images?: string[]; optional?: string[]; glbs?: string[]; children: React.ReactNode}> = ({images = [], optional = [], glbs = [], children}) => {
  const {advance, invalidate} = useThree();
  const done = () => fonts && images.every((u) => IMG.has(u)) && optional.every((u) => IMG.has(u)) && glbs.every((u) => GLB.has(u));
  const [ready, setReady] = useState(done);
  const hold = useRef<number | null>(null);
  useLayoutEffect(() => {
    if (ready) return;
    const h = delayRender('case-file-3d: fonts, images, models', {timeoutInMilliseconds: 120000});
    hold.current = h;
    let alive = true;
    Promise.all([fontsReady().then(() => void (fonts = true)), ...images.map((u) => loadImage(u, false)), ...optional.map((u) => loadImage(u, true)), ...glbs.map(loadGlb)]).then(
      () => alive && setReady(true),
      (e) => cancelRender(e instanceof Error ? e : new Error(String(e))),
    );
    return () => {
      alive = false;
      if (hold.current === h) {
        continueRender(h);
        hold.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // the children are in the scene now: draw once more, then let the frame go
  useEffect(() => {
    if (!ready || hold.current === null) return;
    invalidate();
    advance(performance.now());
    const h = hold.current;
    hold.current = null;
    continueRender(h);
  }, [ready, advance, invalidate]);
  return ready ? <>{children}</> : null;
};

/** A GLB prop: `orient` turns the raw model first (e.g. lay it flat), then it is scaled so its longest side = `size`
 *  metres and stands on `position` (the bottom centre). */
export const Model: React.FC<{url: string; size: number; orient?: V3; position?: V3; rotation?: V3; children?: React.ReactNode}> = ({url, size, orient = [0, 0, 0], position = [0, 0, 0], rotation = [0, 0, 0], children}) => {
  const g = glbOf(url);
  const fit = useMemo(() => {
    if (!g) return null;
    const inner = g.scene.clone(true);
    const wrap = new THREE.Group();
    inner.rotation.set(...orient);
    wrap.add(inner);
    wrap.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(wrap);
    const s = box.getSize(new THREE.Vector3());
    const c = box.getCenter(new THREE.Vector3());
    return {wrap, k: size / Math.max(s.x, s.y, s.z), off: [-c.x, -box.min.y, -c.z] as V3};
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [g, size, orient[0], orient[1], orient[2]]);
  if (!fit) return null;
  return (
    <group position={position} rotation={rotation}>
      <group scale={fit.k}>
        <primitive object={fit.wrap} position={fit.off} />
      </group>
      {children}
    </group>
  );
};
