// The lens + film finish: scene -> depth of field (focus in metres) -> bloom (lamp only, high threshold) -> tone map
// (Neutral: paper and photos keep their colours) -> grade in display space (S-curve, warm highlights / cool shadows,
// vignette, directional blur for fast camera moves, fade). Deterministic: no noise, no time uniforms. Film grain is a
// 2D overlay (overlay.tsx), never a per-frame shader noise.
import * as THREE from 'three';
import {EffectComposer} from 'three/examples/jsm/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/examples/jsm/postprocessing/RenderPass.js';
import {ShaderPass} from 'three/examples/jsm/postprocessing/ShaderPass.js';
import {UnrealBloomPass} from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/examples/jsm/postprocessing/OutputPass.js';
import {FullScreenQuad, Pass} from 'three/examples/jsm/postprocessing/Pass.js';

export type Look = {
  /** metres from the camera to the sharp plane */
  focus: number;
  /** blur strength: circle of confusion in px (at 1080p) = blur * |z - focus| / z, capped at 18 px */
  blur: number;
  /** 0..1 to black */
  fade: number;
  /** directional blur in px (at 1080p): [dx, dy] of the picture's motion this frame (0 when slow) */
  motion: [number, number];
  /** vignette centre x in 0..1 (the content centre) */
  vx: number;
};

const DOF_FRAG = /* glsl */ `
#include <packing>
uniform sampler2D tDiffuse; uniform sampler2D tDepth;
uniform float near; uniform float far; uniform float focus; uniform float kBlur; uniform float maxR; uniform vec2 texel;
varying vec2 vUv;
float viewZ(vec2 uv){ return -perspectiveDepthToViewZ(texture2D(tDepth, uv).x, near, far); }
float coc(vec2 uv){ float z = viewZ(uv); return min(maxR, kBlur * abs(z - focus) / max(z, 1e-4)); }
void main(){
  vec4 c0 = texture2D(tDiffuse, vUv);
  float cc = coc(vUv);
  if (cc < 0.5) { gl_FragColor = c0; return; }
  vec3 acc = c0.rgb; float ws = 1.0;
  for (int i = 0; i < 48; i++) {
    float fi = float(i);
    float a = fi * 2.39996323;
    float r = sqrt((fi + 0.5) / 48.0) * cc;
    vec2 uv2 = vUv + vec2(cos(a), sin(a)) * r * texel;
    // a tap only counts as far as its own blur reaches (a sharp subject never smears into the blur behind it)
    float w = clamp(coc(uv2) - r + 1.0, 0.0, 1.0);
    acc += texture2D(tDiffuse, uv2).rgb * w; ws += w;
  }
  gl_FragColor = vec4(acc / ws, c0.a);
}`;

const GRADE_FRAG = /* glsl */ `
uniform sampler2D tDiffuse; uniform vec2 texel; uniform vec2 motion; uniform float fade; uniform float vx;
varying vec2 vUv;
vec3 tex(vec2 uv){ return texture2D(tDiffuse, uv).rgb; }
void main(){
  vec3 c;
  float ml = length(motion);
  if (ml > 0.75) {
    vec3 a = vec3(0.0);
    for (int i = 0; i < 24; i++) { float t = float(i) / 23.0 - 0.5; a += tex(vUv + motion * t * texel); }
    c = a / 24.0;
  } else c = tex(vUv);
  // gentle filmic S-curve around mid grey, blacks lifted to a warm near-black
  c = mix(c, c * c * (3.0 - 2.0 * c), 0.35);
  float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
  c = mix(c, c * vec3(1.04, 1.0, 0.93), smoothstep(0.35, 0.95, l));
  c = mix(c, c * vec3(0.92, 1.0, 1.1), 1.0 - smoothstep(0.02, 0.3, l));
  c = c * 0.965 + vec3(0.043, 0.035, 0.028) * (1.0 - c);
  vec2 d = (vUv - vec2(vx, 0.5)) * vec2(1.0, 0.62);
  c *= 1.0 - 0.55 * smoothstep(0.18, 0.72, length(d));
  c *= 1.0 - fade;
  gl_FragColor = vec4(c, 1.0);
}`;

const VERT = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';

class DofPass extends Pass {
  mat = new THREE.ShaderMaterial({
    uniforms: {tDiffuse: {value: null}, tDepth: {value: null}, near: {value: 0.02}, far: {value: 20}, focus: {value: 1}, kBlur: {value: 0}, maxR: {value: 18}, texel: {value: new THREE.Vector2()}},
    vertexShader: VERT,
    fragmentShader: DOF_FRAG,
    depthTest: false,
    depthWrite: false,
  });
  quad = new FullScreenQuad(this.mat);
  render(r: THREE.WebGLRenderer, write: THREE.WebGLRenderTarget, read: THREE.WebGLRenderTarget) {
    this.mat.uniforms.tDiffuse.value = read.texture;
    this.mat.uniforms.tDepth.value = read.depthTexture;
    r.setRenderTarget(this.renderToScreen ? null : write);
    this.quad.render(r);
  }
  dispose() {
    this.mat.dispose();
    this.quad.dispose();
  }
}

/** build the chain for a renderer / scene / camera; call render(look) once per frame */
export const makePost = (gl: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.Camera) => {
  const size = gl.getDrawingBufferSize(new THREE.Vector2());
  const rt = new THREE.WebGLRenderTarget(size.x, size.y, {type: THREE.HalfFloatType, samples: 4});
  rt.depthTexture = new THREE.DepthTexture(size.x, size.y);
  rt.depthTexture.type = THREE.UnsignedIntType;
  const composer = new EffectComposer(gl, rt);
  composer.setPixelRatio(1);
  const dof = new DofPass();
  const bloom = new UnrealBloomPass(new THREE.Vector2(size.x, size.y), 0.42, 0.55, 1.6);
  const grade = new ShaderPass({uniforms: {tDiffuse: {value: null}, texel: {value: new THREE.Vector2()}, motion: {value: new THREE.Vector2()}, fade: {value: 0}, vx: {value: 0.5}}, vertexShader: VERT, fragmentShader: GRADE_FRAG});
  composer.addPass(new RenderPass(scene, camera));
  composer.addPass(dof);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());
  composer.addPass(grade);
  const render = (look: Look) => {
    const s = gl.getDrawingBufferSize(new THREE.Vector2());
    if (s.x !== size.x || s.y !== size.y) {
      composer.setSize(s.x, s.y);
      size.copy(s);
    }
    const k = size.y / 1080;
    const cam = camera as THREE.PerspectiveCamera;
    const u = dof.mat.uniforms;
    u.near.value = cam.near;
    u.far.value = cam.far;
    u.focus.value = look.focus;
    u.kBlur.value = look.blur * k;
    u.maxR.value = 18 * k;
    u.texel.value.set(1 / size.x, 1 / size.y);
    dof.enabled = look.blur > 0.01;
    const g = grade.uniforms;
    g.texel.value.set(1 / size.x, 1 / size.y);
    g.motion.value.set(look.motion[0] * k, -look.motion[1] * k);
    g.fade.value = look.fade;
    g.vx.value = look.vx;
    // the same start on every draw, whatever passes are on (deterministic ping-pong)
    composer.readBuffer = composer.renderTarget2;
    composer.writeBuffer = composer.renderTarget1;
    composer.render();
  };
  const dispose = () => {
    dof.dispose();
    bloom.dispose();
    grade.dispose();
    composer.dispose();
    rt.depthTexture?.dispose();
    rt.dispose();
  };
  return {render, dispose};
};
