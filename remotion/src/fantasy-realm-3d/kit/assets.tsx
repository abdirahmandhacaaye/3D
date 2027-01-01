// Loading: fonts + images + Higgsfield GLBs, once per url. The frame is held (delayRender) until everything is loaded
// AND drawn, so no frame ever misses a model. A missing file stops the render with its url (never a silent blank).
// GLB props are re-dressed in the painted material so they sit in the world like everything else.
import React, {useEffect, useLayoutEffect, useMemo, useRef, useState} from 'react';
import {useThree} from '@react-three/fiber';
import {cancelRender, continueRender, delayRender} from 'remotion';
import * as THREE from 'three';
import {GLTFLoader, type GLTF} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {fontsReady} from './theme';
import {paintFrom, type PaintOpts} from './paint';
import type {V3} from './Stage';

const IMG = new Map<string, HTMLImageElement>();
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
const loadImage = (url: string) =>
  once('img:' + url, () =>
    new Promise<void>((res, rej) => {
      const im = new Image();
      im.onload = () => {
        IMG.set(url, im);
        res();
      };
      im.onerror = () => rej(new Error(`fantasy-realm-3d: missing image ${url}`));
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
        const mt = m.material as THREE.MeshStandardMaterial;
        if (mt.map) mt.map.anisotropy = 8;
      });
      GLB.set(url, g);
    });
  });

export const imageOf = (url: string) => IMG.get(url) ?? null;
export const glbOf = (url: string) => GLB.get(url) ?? null;

/** Renders its children only when fonts, images and GLBs are ready; holds the frame until they are drawn. */
export const AssetGate: React.FC<{images?: string[]; glbs?: string[]; children: React.ReactNode}> = ({images = [], glbs = [], children}) => {
  const {advance, invalidate} = useThree();
  const done = () => fonts && images.every((u) => IMG.has(u)) && glbs.every((u) => GLB.has(u));
  const [ready, setReady] = useState(done);
  const hold = useRef<number | null>(null);
  useLayoutEffect(() => {
    if (ready) return;
    const h = delayRender('fantasy-realm-3d: fonts, images, models', {timeoutInMilliseconds: 120000});
    hold.current = h;
    let alive = true;
    Promise.all([fontsReady().then(() => void (fonts = true)), ...images.map(loadImage), ...glbs.map(loadGlb)]).then(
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

/** the first mesh of a loaded GLB, its geometry and its painted material (one per url + options) */
const PAINTED = new Map<string, {geo: THREE.BufferGeometry; mat: THREE.MeshToonMaterial}>();
export const paintedMesh = (url: string, o: PaintOpts = {}) => {
  const key = url + JSON.stringify(o);
  let e = PAINTED.get(key);
  if (!e) {
    const g = glbOf(url);
    if (!g) return null;
    let mesh: THREE.Mesh | null = null;
    g.scene.traverse((x) => {
      if (!mesh && (x as THREE.Mesh).isMesh) mesh = x as THREE.Mesh;
    });
    if (!mesh) return null;
    const m = mesh as THREE.Mesh;
    m.updateWorldMatrix(true, false);
    const geo = m.geometry.clone().applyMatrix4(m.matrixWorld);
    e = {geo, mat: paintFrom(m.material as THREE.Material, o)};
    PAINTED.set(key, e);
  }
  return e;
};

/** split a geometry by a horizontal plane (triangles go by their centre): the parts below and above `y` */
export const splitAtHeight = (geo: THREE.BufferGeometry, y: number) => {
  const src = geo.index ? geo.toNonIndexed() : geo;
  const pos = src.attributes.position;
  const parts = [[], []] as number[][];
  for (let i = 0; i < pos.count; i += 3) {
    const cy = (pos.getY(i) + pos.getY(i + 1) + pos.getY(i + 2)) / 3;
    parts[cy > y ? 1 : 0].push(i);
  }
  const pick = (tris: number[]) => {
    const out = new THREE.BufferGeometry();
    for (const name of Object.keys(src.attributes)) {
      const a = src.attributes[name] as THREE.BufferAttribute;
      const arr = new Float32Array(tris.length * 3 * a.itemSize);
      tris.forEach((t, k) => {
        for (let j = 0; j < 3; j++) for (let c = 0; c < a.itemSize; c++) arr[(k * 3 + j) * a.itemSize + c] = a.getComponent(t + j, c);
      });
      out.setAttribute(name, new THREE.BufferAttribute(arr, a.itemSize));
    }
    out.computeBoundingBox();
    out.computeBoundingSphere();
    return out;
  };
  return {below: pick(parts[0]), above: pick(parts[1])};
};

/** A painted GLB prop standing on `position` (its bottom centre), scaled so its height = `height`. */
export const Prop: React.FC<{url: string; height: number; position?: V3; rotation?: V3; paint?: PaintOpts; shadow?: boolean; opacity?: number}> = ({url, height, position = [0, 0, 0], rotation = [0, 0, 0], paint = {}, shadow = true, opacity = 1}) => {
  const pm = paintedMesh(url, paint);
  const fit = useMemo(() => {
    if (!pm) return null;
    pm.geo.computeBoundingBox();
    const b = pm.geo.boundingBox!;
    const c = b.getCenter(new THREE.Vector3());
    return {k: height / (b.max.y - b.min.y), off: [-c.x, -b.min.y, -c.z] as V3};
  }, [pm, height]);
  if (!pm || !fit) return null;
  pm.mat.transparent = opacity < 0.999;
  pm.mat.opacity = opacity;
  return (
    <group position={position} rotation={rotation}>
      <group scale={fit.k}>
        <mesh geometry={pm.geo} material={pm.mat} position={fit.off} castShadow={shadow && opacity > 0.98} receiveShadow />
      </group>
    </group>
  );
};
