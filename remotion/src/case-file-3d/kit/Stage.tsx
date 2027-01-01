// The detective desk at night: one ThreeCanvas holding the camera rig (lens shift for the webcam layout), a code-built
// banker's lamp (the warm key, VSM soft shadows), moonlight through window blinds (the cool fill), a walnut desk, slow
// dust in the beam, dark reflections, and the lens/film chain (post.ts). Units: metres, desk top at y = 0.
import React, {useLayoutEffect, useMemo, useEffect} from 'react';
import {useFrame, useThree} from '@react-three/fiber';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import {makePost, type Look} from './post';
import {C} from './theme';
import {hash01} from './timing';

export type V3 = [number, number, number];
/** camera = orbit around a target: distance (m), azimuth / elevation (deg, az 0 = from the front +z, el 90 = top-down) */
export type Pose = {target: V3; dist: number; az: number; el: number; fov: number; roll?: number};
export const poseVec = (p: Pose) => [p.target[0], p.target[1], p.target[2], Math.log(p.dist), p.az, p.el, p.fov, p.roll ?? 0];
export const vecPose = (v: number[]): Pose => ({target: [v[0], v[1], v[2]], dist: Math.exp(v[3]), az: v[4], el: v[5], fov: v[6], roll: v[7]});

const D2R = Math.PI / 180;
/** camera basis from a pose (well defined top-down too: right stays horizontal) */
export const poseBasis = (p: Pose) => {
  const az = p.az * D2R;
  const el = p.el * D2R;
  const dir = new THREE.Vector3(Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az));
  const pos = new THREE.Vector3(...p.target).addScaledVector(dir, p.dist);
  const f = dir.clone().negate();
  const r = new THREE.Vector3(Math.cos(az), 0, -Math.sin(az));
  const u = new THREE.Vector3().crossVectors(r, f);
  const roll = (p.roll ?? 0) * D2R;
  if (roll) {
    r.applyAxisAngle(f, roll);
    u.applyAxisAngle(f, roll);
  }
  return {pos, r, u, f};
};
/** a world point -> frame px (1920 x 1080) for this pose; lensDx = the webcam lens shift */
export const project = (p: Pose, w: V3, lensDx = 0) => {
  const {pos, r, u, f} = poseBasis(p);
  const d = new THREE.Vector3(...w).sub(pos);
  const z = d.dot(f);
  const k = 540 / (Math.tan((p.fov * D2R) / 2) * Math.max(z, 1e-4));
  return {x: 960 + d.dot(r) * k + lensDx, y: 540 - d.dot(u) * k, z};
};

const Rig: React.FC<{pose: Pose; lensDx: number; shake: [number, number]}> = ({pose, lensDx, shake}) => {
  const {camera} = useThree();
  useLayoutEffect(() => {
    const c = camera as THREE.PerspectiveCamera;
    const {pos, r, u, f} = poseBasis(pose);
    c.position.copy(pos);
    c.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(r, u, f.clone().negate()));
    c.fov = pose.fov;
    c.near = 0.02;
    c.far = 20;
    c.setViewOffset(1920, 1080, -lensDx - shake[0], -shake[1], 1920, 1080);
    c.updateProjectionMatrix();
    c.updateMatrixWorld();
  });
  return null;
};

const PostFx: React.FC<{look: Look}> = ({look}) => {
  const {gl, scene, camera} = useThree();
  const post = useMemo(() => makePost(gl, scene, camera), [gl, scene, camera]);
  useEffect(() => () => post.dispose(), [post]);
  useFrame(() => {
    gl.toneMapping = THREE.NeutralToneMapping;
    gl.toneMappingExposure = 1;
    post.render(look);
  }, 1);
  return null;
};

/** when the canvas goes away its WebGL context goes too (no piling up while scrubbing) */
const ReleaseGL: React.FC = () => {
  const {gl} = useThree();
  useEffect(
    () => () => {
      gl.dispose();
      gl.forceContextLoss();
    },
    [gl],
  );
  return null;
};

// ---- the lamp ------------------------------------------------------------------------------------------------------
export const LAMP = {base: [-0.44, 0, -0.36] as V3, yaw: 0.5, head: [-0.3, 0.34, -0.22] as V3, aim: [0.12, 0, 0.0] as V3};
const brass = () => new THREE.MeshStandardMaterial({color: '#B08A4E', metalness: 1, roughness: 0.32});
/** a brass rod from a to b */
const Rod: React.FC<{a: V3; b: V3; r: number; mat: THREE.Material}> = ({a, b, r, mat}) => {
  const A = new THREE.Vector3(...a);
  const B = new THREE.Vector3(...b);
  const d = B.clone().sub(A);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
  return (
    <mesh position={A.clone().add(B).multiplyScalar(0.5)} quaternion={q} material={mat} castShadow>
      <cylinderGeometry args={[r, r, d.length(), 16]} />
    </mesh>
  );
};
/** a banker's lamp: brass base + stem, green glass shade; `on` 0..1 lights the bulb, the shade's inside and the key */
export const Lamp: React.FC<{on: number}> = ({on}) => {
  const m = useMemo(() => {
    const shade = new THREE.MeshPhysicalMaterial({color: '#0F4A2E', roughness: 0.12, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.08, side: THREE.FrontSide});
    const inner = new THREE.MeshStandardMaterial({color: '#E9DDC4', roughness: 0.6, side: THREE.BackSide, emissive: new THREE.Color('#FFD9A8')});
    const bulb = new THREE.MeshStandardMaterial({color: '#FFF4E0', emissive: new THREE.Color('#FFE2B8')});
    const base = new THREE.LatheGeometry([0, 0.075, 0.078, 0.074, 0.06, 0.03, 0.016, 0.012].map((r, i) => new THREE.Vector2(r, [0, 0, 0.006, 0.014, 0.022, 0.03, 0.04, 0.05][i])), 48);
    // a half cylinder over the top (open underneath), its axis along x after the z turn
    const shadeGeo = new THREE.CylinderGeometry(0.068, 0.068, 0.25, 48, 1, true, 0, Math.PI);
    return {shade, inner, bulb, brass: brass(), base, shadeGeo};
  }, []);
  useEffect(() => () => Object.values(m).forEach((x) => (x as {dispose: () => void}).dispose()), [m]);
  m.inner.emissiveIntensity = 0.7 * on;
  m.bulb.emissiveIntensity = 7 * on;
  const [hx, hy, hz] = LAMP.head;
  const [bx, , bz] = LAMP.base;
  const top = hy + 0.11;
  return (
    <group>
      <group position={[bx, 0, bz]}>
        <mesh geometry={m.base} material={m.brass} castShadow receiveShadow />
      </group>
      <Rod a={[bx, 0.045, bz]} b={[bx, top, bz]} r={0.0075} mat={m.brass} />
      <Rod a={[bx, top, bz]} b={[hx, top, hz]} r={0.006} mat={m.brass} />
      <Rod a={[hx, top, hz]} b={[hx, hy + 0.066, hz]} r={0.005} mat={m.brass} />
      <group position={[hx, hy, hz]} rotation={[0, LAMP.yaw, 0]}>
        <group rotation={[0, 0, Math.PI / 2]}>
          <mesh geometry={m.shadeGeo} material={m.shade} castShadow />
          <mesh geometry={m.shadeGeo} material={m.inner} scale={0.985} />
        </group>
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * 0.126, 0, 0]} rotation={[0, (s * Math.PI) / 2, 0]} material={m.brass} castShadow>
            <circleGeometry args={[0.07, 32, 0, Math.PI]} />
          </mesh>
        ))}
        <mesh position={[0, -0.012, 0]} material={m.bulb}>
          <sphereGeometry args={[0.022, 24, 16]} />
        </mesh>
        {/* pull chain */}
        {Array.from({length: 9}, (_, i) => (
          <mesh key={i} position={[0.07, -0.02 - i * 0.0085, 0.05]} material={m.brass}>
            <sphereGeometry args={[0.0028, 8, 6]} />
          </mesh>
        ))}
      </group>
    </group>
  );
};

/** the key light under the shade (warm, soft VSM shadows) + a very soft light cone */
export const LampLight: React.FC<{on: number}> = ({on}) => {
  const light = useMemo(() => {
    const l = new THREE.SpotLight(C.lamp, 0, 3.5, 1.2, 1, 2);
    l.castShadow = true;
    l.shadow.mapSize.set(2048, 2048);
    l.shadow.camera.near = 0.05;
    l.shadow.camera.far = 2.5;
    l.shadow.radius = 9;
    l.shadow.blurSamples = 20;
    l.shadow.bias = -0.0004;
    l.shadow.normalBias = 0.0015;
    l.shadow.camera.layers.enableAll();
    return l;
  }, []);
  const target = useMemo(() => new THREE.Object3D(), []);
  useEffect(() => () => light.dispose(), [light]);
  light.intensity = 0.95 * on;
  light.target = target;
  return (
    <>
      <primitive object={light} position={[LAMP.head[0], LAMP.head[1] - 0.03, LAMP.head[2]]} />
      <primitive object={target} position={LAMP.aim} />
    </>
  );
};

/** a soft warm fill over a prop that sits outside the lamp's pool, faded in only while the camera studies it */
export const InspectLight: React.FC<{k: number; at: V3}> = ({k, at}) => {
  const light = useMemo(() => new THREE.SpotLight(C.lamp, 0, 2.4, 0.62, 1, 2), []);
  const target = useMemo(() => new THREE.Object3D(), []);
  useEffect(() => () => light.dispose(), [light]);
  light.intensity = 2.4 * k; // stays mounted at 0 so the light count (and the shaders) never change
  light.target = target;
  return (
    <>
      <primitive object={light} position={[at[0] - 0.16, 0.5, at[2] + 0.1]} />
      <primitive object={target} position={at} />
    </>
  );
};

// ---- moonlight through blinds --------------------------------------------------------------------------------------
const blinds = () => {
  // a window with many thin slats: soft bright bands inside a soft-edged frame
  const S = 1024;
  const c = document.createElement('canvas');
  c.width = S;
  c.height = S;
  const g = c.getContext('2d')!;
  g.fillStyle = '#000';
  g.fillRect(0, 0, S, S);
  g.filter = 'blur(6px)';
  const N = 34;
  for (let i = 0; i < N; i++) {
    g.fillStyle = '#fff';
    g.fillRect(150, 120 + (i * (S - 240)) / N, S - 300, ((S - 240) / N) * 0.55);
  }
  g.filter = 'none';
  // fade towards the window frame
  const v = g.createRadialGradient(S / 2, S / 2, S * 0.2, S / 2, S / 2, S * 0.52);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(0,0,0,1)');
  g.fillStyle = v;
  g.fillRect(0, 0, S, S);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
};
export const Moonlight: React.FC<{k?: number}> = ({k = 1}) => {
  const light = useMemo(() => {
    const l = new THREE.SpotLight(C.window, 0, 8, 0.5, 0.2, 0);
    l.castShadow = true;
    l.shadow.mapSize.set(1024, 1024);
    l.shadow.radius = 5;
    l.shadow.blurSamples = 12;
    l.shadow.bias = -0.0006;
    l.shadow.normalBias = 0.003;
    l.map = blinds();
    return l;
  }, []);
  const target = useMemo(() => new THREE.Object3D(), []);
  useEffect(() => () => light.dispose(), [light]);
  light.intensity = 3.6 * k;
  light.target = target;
  return (
    <>
      <primitive object={light} position={[1.5, 1.5, -1.5]} />
      <primitive object={target} position={[0.05, 0, -0.1]} />
      <hemisphereLight args={['#2B3A4C', '#0B0907', 0.12 * k]} />
    </>
  );
};

// ---- walnut desk ---------------------------------------------------------------------------------------------------
/** a varnished walnut top: planks along x, fine meandering grain lines, pores; colour + height (bump/roughness).
 *  The canvases are made once per page load (they take a moment) and tile seamlessly. */
let WALNUT: {col: HTMLCanvasElement; hgt: HTMLCanvasElement} | null = null;
const walnutCanvases = () => {
  if (WALNUT) return WALNUT;
  const W = 2048;
  const H = 1024;
  const col = document.createElement('canvas');
  col.width = W;
  col.height = H;
  const hgt = document.createElement('canvas');
  hgt.width = W;
  hgt.height = H;
  const gc = col.getContext('2d')!;
  const gh = hgt.getContext('2d')!;
  const ic = gc.createImageData(W, H);
  const ih = gh.createImageData(W, H);
  const T = new Float32Array(256 * 256).map((_, i) => hash01(i * 1.618 + 7));
  // value noise whose x lattice wraps every n cells (seamless along the tile)
  const vn = (x: number, y: number, n: number) => {
    const x0 = Math.floor(x);
    const y0 = Math.floor(y);
    const fx = x - x0;
    const fy = y - y0;
    const sx = fx * fx * (3 - 2 * fx);
    const sy = fy * fy * (3 - 2 * fy);
    const at = (a: number, b: number) => T[((b & 255) << 8) | (((a % n) + n) % n)];
    const a = at(x0, y0) + (at(x0 + 1, y0) - at(x0, y0)) * sx;
    const b = at(x0, y0 + 1) + (at(x0 + 1, y0 + 1) - at(x0, y0 + 1)) * sx;
    return a + (b - a) * sy;
  };
  const PLANKS = 4;
  for (let y = 0; y < H; y++) {
    const fy = (y / H) * PLANKS;
    const plank = Math.floor(fy);
    const ly = fy - plank;
    const tone = 0.88 + 0.24 * hash01(plank * 9.7 + 1);
    for (let x = 0; x < W; x++) {
      const u = x / W;
      // grain lines meander slowly along the plank
      const warp = 1.9 * vn(u * 6, ly * 2.5 + plank * 17, 6) + 0.7 * vn(u * 24, ly * 7 + plank * 5, 24) + 0.25 * vn(u * 64, ly * 20, 64);
      const g = ly * 62 + warp * 3.1 + plank * 13.7;
      const f = g - Math.floor(g);
      const ringK = 0.55 + 0.45 * hash01(Math.floor(g) * 3.7 + plank * 101);
      const late = Math.pow(f, 5) * ringK; // a thin dark latewood line at the end of each ring
      const streak = vn(u * 220, y * 0.9, 220); // fine fibres along the grain
      const pore = hash01(Math.floor(x / 8) * 7.31 + y * 913.1) > 0.9965 ? 1 : 0;
      const seam = Math.min(ly, 1 - ly) * (H / PLANKS) < 1.6 ? 1 : 0;
      let v = tone * (1.02 - 0.42 * late) * (0.9 + 0.2 * streak) * (1 - 0.18 * pore);
      v *= seam ? 0.4 : 1;
      const i = (y * W + x) * 4;
      ic.data[i] = Math.min(255, 66 * v);
      ic.data[i + 1] = Math.min(255, 46 * v);
      ic.data[i + 2] = Math.min(255, 31 * v);
      ic.data[i + 3] = 255;
      // R = height (bump), G = roughness (pores and seams are rough, the varnish between them is satin)
      ih.data[i] = Math.round(255 * (0.62 - 0.12 * late - 0.25 * pore - 0.5 * seam));
      ih.data[i + 1] = Math.round(255 * (0.62 + 0.08 * late + 0.3 * pore + 0.35 * seam + 0.08 * (streak - 0.5)));
      ih.data[i + 2] = 0;
      ih.data[i + 3] = 255;
    }
  }
  gc.putImageData(ic, 0, 0);
  gh.putImageData(ih, 0, 0);
  WALNUT = {col, hgt};
  return WALNUT;
};
export const Desk: React.FC = () => {
  const mat = useMemo(() => {
    const {col, hgt} = walnutCanvases();
    const map = new THREE.CanvasTexture(col);
    map.colorSpace = THREE.SRGBColorSpace;
    const bump = new THREE.CanvasTexture(hgt);
    for (const t of [map, bump]) {
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(4, 8);
      t.anisotropy = 16;
    }
    return new THREE.MeshStandardMaterial({map, bumpMap: bump, bumpScale: 0.08, roughnessMap: bump, roughness: 0.78, metalness: 0});
  }, []);
  useEffect(
    () => () => {
      mat.map?.dispose();
      mat.bumpMap?.dispose();
      mat.dispose();
    },
    [mat],
  );
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} material={mat} receiveShadow>
      <planeGeometry args={[6.4, 6.4]} />
    </mesh>
  );
};

// ---- dust in the beam ----------------------------------------------------------------------------------------------
/** slow motes (few). `cycles` = whole loops over the showcase so frame 0 == the last frame */
export const Dust: React.FC<{t: number; total: number; on: number; n?: number}> = ({t, total, on, n = 28}) => {
  const {geo, mat} = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const g = c.getContext('2d')!;
    const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(255,255,255,1)');
    gr.addColorStop(0.35, 'rgba(255,255,255,0.35)');
    gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, 64, 64);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    const mat = new THREE.PointsMaterial({size: 0.0055, map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexColors: true, sizeAttenuation: true});
    return {geo, mat};
  }, [n]);
  useEffect(
    () => () => {
      geo.dispose();
      mat.map?.dispose();
      mat.dispose();
    },
    [geo, mat],
  );
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const col = geo.attributes.color as THREE.BufferAttribute;
  const ph = (t / total) * Math.PI * 2;
  const apex = new THREE.Vector3(...LAMP.head);
  const axis = new THREE.Vector3(...LAMP.aim).sub(apex).normalize();
  for (let i = 0; i < n; i++) {
    const a = hash01(i * 3.1);
    const b = hash01(i * 7.7);
    const c = hash01(i * 11.3);
    // each mote drifts on a slow closed loop (1 or 2 turns per showcase)
    const turns = 1 + (i % 2);
    const x = -0.2 + 0.42 * a + 0.03 * Math.sin(ph * turns + i);
    const y = 0.1 + 0.22 * b + 0.025 * Math.sin(ph * turns * 2 + i * 1.7);
    const z = -0.24 + 0.34 * c + 0.03 * Math.cos(ph * turns + i * 0.6);
    pos.setXYZ(i, x, y, z);
    // brightest inside the beam
    const v = new THREE.Vector3(x, y, z).sub(apex);
    const along = v.dot(axis);
    const off = v.clone().addScaledVector(axis, -along).length() / Math.max(0.05, along * Math.tan(0.8));
    const k = 0.45 * on * Math.max(0, 1 - off) * (0.35 + 0.65 * hash01(i * 5.9));
    col.setXYZ(i, 1.0 * k, 0.82 * k, 0.6 * k);
  }
  pos.needsUpdate = true;
  col.needsUpdate = true;
  return <points geometry={geo} material={mat} frustumCulled={false} />;
};

// ---- dark reflections (brass, glossy photos) -----------------------------------------------------------------------
const EnvMap: React.FC<{k: number}> = ({k}) => {
  const {gl, scene} = useThree();
  const env = useMemo(() => {
    const s = new THREE.Scene();
    const box = new THREE.Mesh(new THREE.BoxGeometry(10, 6, 10), new THREE.MeshBasicMaterial({color: '#0a0806', side: THREE.BackSide}));
    s.add(box);
    const warm = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 1.2), new THREE.MeshBasicMaterial({color: new THREE.Color('#FFC98A').multiplyScalar(2.2), side: THREE.DoubleSide}));
    warm.position.set(-2.5, 2.4, -1.5);
    warm.lookAt(0, 0, 0);
    const cool = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 2.4), new THREE.MeshBasicMaterial({color: new THREE.Color('#5C7A99').multiplyScalar(0.9), side: THREE.DoubleSide}));
    cool.position.set(3.5, 1.8, -3);
    cool.lookAt(0, 0, 0);
    s.add(warm, cool);
    const pm = new THREE.PMREMGenerator(gl);
    const rt = pm.fromScene(s, 0.035);
    pm.dispose();
    box.geometry.dispose();
    return rt;
  }, [gl]);
  useEffect(() => () => env.dispose(), [env]);
  scene.environment = env.texture;
  scene.environmentIntensity = k;
  return null;
};

// ---- the stage -----------------------------------------------------------------------------------------------------
export const Stage: React.FC<{
  pose: Pose;
  look: Look;
  lensDx: number;
  shake?: [number, number];
  /** 0..1 lamp on */
  lamp: number;
  t: number;
  total: number;
  inspect?: {k: number; at: V3};
  children?: React.ReactNode;
}> = ({pose, look, lensDx, shake = [0, 0], lamp, inspect, t, total, children}) => (
  <ThreeCanvas
    width={1920}
    height={1080}
    shadows="variance"
    gl={{antialias: false, alpha: false, preserveDrawingBuffer: true, powerPreference: 'high-performance'}}
    camera={{fov: pose.fov, near: 0.02, far: 20, position: [0, 1, 1]}}
    style={{position: 'absolute', left: 0, top: 0}}
  >
    <color attach="background" args={[C.black]} />
    <Rig pose={pose} lensDx={lensDx} shake={shake} />
    <PostFx look={look} />
    <ReleaseGL />
    <EnvMap k={0.06 + 0.5 * lamp} />
    <Moonlight k={1 - 0.62 * lamp} />
    <LampLight on={lamp} />
    {inspect ? <InspectLight k={inspect.k} at={inspect.at} /> : null}
    <Lamp on={lamp} />
    <Desk />
    <Dust t={t} total={total} on={lamp} />
    {children}
  </ThreeCanvas>
);
