// The stage: one ThreeCanvas with an orbit camera rig (+ lens shift for the webcam layout), a golden-hour sky dome
// (gradient, sun glow, faint painted bands, dithered), a low warm sun with soft shadows, a violet sky fill and the
// post chain (post.ts). World units: 1 = about a metre; y up.
import React, {useEffect, useLayoutEffect, useMemo} from 'react';
import {useFrame, useThree} from '@react-three/fiber';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import {makePost, type Look} from './post';
import {PAINT} from './paint';
import {C} from './theme';

export type V3 = [number, number, number];
/** camera = orbit around a target: distance, azimuth / elevation (deg; az 0 = from +z, el 90 = straight down), fov */
export type Pose = {target: V3; dist: number; az: number; el: number; fov: number};
export const poseVec = (p: Pose) => [p.target[0], p.target[1], p.target[2], Math.log(p.dist), p.az, p.el, p.fov];
export const vecPose = (v: number[]): Pose => ({target: [v[0], v[1], v[2]], dist: Math.exp(v[3]), az: v[4], el: v[5], fov: v[6]});

const D2R = Math.PI / 180;
export const poseBasis = (p: Pose) => {
  const az = p.az * D2R;
  const el = p.el * D2R;
  const dir = new THREE.Vector3(Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az));
  const pos = new THREE.Vector3(...p.target).addScaledVector(dir, p.dist);
  const f = dir.clone().negate();
  const r = new THREE.Vector3(Math.cos(az), 0, -Math.sin(az));
  const u = new THREE.Vector3().crossVectors(r, f);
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

const Rig: React.FC<{pose: Pose; lensDx: number}> = ({pose, lensDx}) => {
  const {camera} = useThree();
  useLayoutEffect(() => {
    const c = camera as THREE.PerspectiveCamera;
    const {pos, r, u, f} = poseBasis(pose);
    c.position.copy(pos);
    c.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(r, u, f.clone().negate()));
    c.fov = pose.fov;
    c.near = 0.25;
    c.far = 5000;
    c.setViewOffset(1920, 1080, -lensDx, 0, 1920, 1080);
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

// ---- sky -----------------------------------------------------------------------------------------------------------
const SKY_FRAG = /* glsl */ `
uniform vec3 sunDir; uniform vec3 top; uniform vec3 mid; uniform vec3 horizon; uniform vec3 glow; uniform vec3 coral; uniform vec3 sunCol; uniform vec3 below;
varying vec3 vDir;
float h21(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main(){
  vec3 d = normalize(vDir);
  float h = d.y;
  // a light peach glow on the horizon, orange, coral, then mauve and indigo high up
  vec3 c = mix(glow, horizon, smoothstep(-0.01, 0.06, h));
  c = mix(c, coral, smoothstep(0.08, 0.3, h));
  c = mix(c, mid, smoothstep(0.25, 0.5, h));
  c = mix(c, top, smoothstep(0.42, 0.9, h));
  c = mix(c, below, smoothstep(0.0, -0.2, h));
  float s = max(dot(d, sunDir), 0.0);
  c += sunCol * (0.55 * pow(s, 9.0) + 0.22 * pow(s, 2.5));
  c += sunCol * smoothstep(0.9988, 0.9996, s) * 4.0;
  // faint painted bands (static), strongest low in the sky
  float az = atan(d.x, d.z);
  float band = sin(h * 46.0 + sin(az * 2.0 + h * 9.0) * 2.2);
  c *= 1.0 + 0.03 * band * smoothstep(0.0, 0.08, h) * (1.0 - smoothstep(0.35, 0.7, h));
  // static dither against banding
  c += (h21(gl_FragCoord.xy) - 0.5) / 255.0;
  gl_FragColor = vec4(c, 1.0);
}`;
const SKY_VERT = 'varying vec3 vDir; void main(){ vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';

const lin = (hex: string) => new THREE.Color(hex);
export const Sky: React.FC<{at: THREE.Vector3}> = ({at}) => {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          sunDir: PAINT.sun,
          top: {value: lin(C.skyTop)},
          mid: {value: lin(C.skyMid)},
          horizon: {value: lin(C.horizon)},
          glow: {value: lin('#F7A274')},
          coral: {value: lin('#D9675C')},
          below: {value: lin('#E39A7A')},
          sunCol: {value: lin(C.sun)},
        },
        vertexShader: SKY_VERT,
        fragmentShader: SKY_FRAG,
        side: THREE.BackSide,
        depthWrite: false,
      }),
    [],
  );
  useEffect(() => () => mat.dispose(), [mat]);
  return (
    <mesh position={at} material={mat} renderOrder={-10} frustumCulled={false}>
      <sphereGeometry args={[3000, 48, 24]} />
    </mesh>
  );
};

// ---- light ---------------------------------------------------------------------------------------------------------
/** the low sun (warm key, soft PCF shadows over `area` units round `focus`) + the violet sky fill */
export const Sun: React.FC<{focus: V3; area?: number; k?: number}> = ({focus, area = 46, k = 1}) => {
  const light = useMemo(() => {
    const l = new THREE.DirectionalLight('#FFD8A2', 0);
    l.castShadow = true;
    l.shadow.mapSize.set(2048, 2048);
    l.shadow.radius = 4;
    l.shadow.bias = -0.0004;
    l.shadow.normalBias = 0.04;
    return l;
  }, []);
  const target = useMemo(() => new THREE.Object3D(), []);
  useEffect(() => () => light.dispose(), [light]);
  const cam = light.shadow.camera;
  cam.left = -area;
  cam.right = area;
  cam.top = area;
  cam.bottom = -area;
  cam.near = 1;
  cam.far = 400;
  cam.updateProjectionMatrix();
  light.intensity = 2.9 * k;
  light.target = target;
  const s = PAINT.sun.value;
  return (
    <>
      <primitive object={light} position={[focus[0] + s.x * 160, focus[1] + s.y * 160, focus[2] + s.z * 160]} />
      <primitive object={target} position={focus} />
      <hemisphereLight args={['#A99CE6', '#C9875F', 1.55 * k]} />
    </>
  );
};

// ---- the stage -----------------------------------------------------------------------------------------------------
export const Stage: React.FC<{pose: Pose; look: Look; lensDx: number; children?: React.ReactNode}> = ({pose, look, lensDx, children}) => {
  const {pos} = poseBasis(pose);
  return (
    <ThreeCanvas
      width={1920}
      height={1080}
      shadows="percentage"
      gl={{antialias: false, alpha: false, preserveDrawingBuffer: true, powerPreference: 'high-performance'}}
      camera={{fov: pose.fov, near: 0.25, far: 5000, position: [0, 10, 40]}}
      style={{position: 'absolute', left: 0, top: 0}}
    >
      <color attach="background" args={[C.skyTop]} />
      <Rig pose={pose} lensDx={lensDx} />
      <PostFx look={look} />
      <ReleaseGL />
      <Sky at={pos} />
      {children}
    </ThreeCanvas>
  );
};
