// The finish of the 3D picture: scene -> bloom (crystals, flames, the sun: high threshold) -> tone map (Neutral keeps
// the painted colours) -> grade in display space (soft S-curve, warm highlights / violet shadows, vignette on the
// content centre, directional blur for fast camera moves, fade). Deterministic: no noise, no time uniforms. Grain and
// the painted canvas texture are 2D layers on top (film.tsx).
import * as THREE from 'three';
import {EffectComposer} from 'three/examples/jsm/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/examples/jsm/postprocessing/RenderPass.js';
import {ShaderPass} from 'three/examples/jsm/postprocessing/ShaderPass.js';
import {UnrealBloomPass} from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/examples/jsm/postprocessing/OutputPass.js';

export type Look = {
  /** directional blur in px (at 1080p): the picture's motion this frame, [dx, dy]; 0 when slow */
  motion: [number, number];
  /** 0..1 to black */
  fade: number;
  /** vignette centre x in 0..1 (the content centre) */
  vx: number;
  /** bloom strength multiplier (1 = normal) */
  bloom?: number;
  /** 0..1 lift toward warm white (a soft flash, e.g. a loot reveal) */
  glow?: number;
};

const VERT = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';

const GRADE_FRAG = /* glsl */ `
uniform sampler2D tDiffuse; uniform vec2 texel; uniform vec2 motion; uniform float fade; uniform float vx; uniform float glow;
varying vec2 vUv;
vec3 tex(vec2 uv){ return texture2D(tDiffuse, uv).rgb; }
void main(){
  vec3 c;
  if (length(motion) > 0.75) {
    vec3 a = vec3(0.0);
    for (int i = 0; i < 24; i++) { float t = float(i) / 23.0 - 0.5; a += tex(vUv + motion * t * texel); }
    c = a / 24.0;
  } else c = tex(vUv);
  // soft S-curve, then a painterly split tone: warm gold highlights, violet shadows
  c = mix(c, c * c * (3.0 - 2.0 * c), 0.22);
  float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
  c = mix(c, c * vec3(1.05, 1.0, 0.9), smoothstep(0.45, 1.0, l));
  c = mix(c, c * vec3(0.96, 0.92, 1.12), 1.0 - smoothstep(0.05, 0.45, l));
  // a little extra colour (stylized), lifted blacks (never pure black)
  c = mix(vec3(l), c, 1.08);
  c = c * 0.96 + vec3(0.05, 0.035, 0.07) * (1.0 - c);
  c = mix(c, vec3(1.0, 0.93, 0.8), glow * 0.35);
  vec2 d = (vUv - vec2(vx, 0.5)) * vec2(1.0, 0.68);
  c *= 1.0 - 0.42 * smoothstep(0.25, 0.8, length(d));
  c *= 1.0 - fade;
  gl_FragColor = vec4(clamp(c, 0.0, 1.0), 1.0);
}`;

const SAFE_FRAG = /* glsl */ `
uniform sampler2D tDiffuse; varying vec2 vUv;
void main(){
  vec4 c = texture2D(tDiffuse, vUv);
  if (any(isnan(c)) || any(isinf(c))) c = vec4(0.0, 0.0, 0.0, 1.0);
  gl_FragColor = clamp(c, 0.0, 64.0);
}`;

/** build the chain for a renderer / scene / camera; call render(look) once per frame */
export const makePost = (gl: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.Camera) => {
  const size = gl.getDrawingBufferSize(new THREE.Vector2());
  const rt = new THREE.WebGLRenderTarget(size.x, size.y, {type: THREE.HalfFloatType, samples: 4});
  const composer = new EffectComposer(gl, rt);
  composer.setPixelRatio(1);
  const bloom = new UnrealBloomPass(new THREE.Vector2(size.x, size.y), 0.5, 0.6, 0.9);
  const grade = new ShaderPass({
    uniforms: {tDiffuse: {value: null}, texel: {value: new THREE.Vector2()}, motion: {value: new THREE.Vector2()}, fade: {value: 0}, vx: {value: 0.5}, glow: {value: 0}},
    vertexShader: VERT,
    fragmentShader: GRADE_FRAG,
  });
  composer.addPass(new RenderPass(scene, camera));
  // safety net: one NaN pixel would spread through the bloom and black out the frame
  composer.addPass(new ShaderPass({uniforms: {tDiffuse: {value: null}}, vertexShader: VERT, fragmentShader: SAFE_FRAG}));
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
    bloom.strength = 0.5 * (look.bloom ?? 1);
    const g = grade.uniforms;
    g.texel.value.set(1 / size.x, 1 / size.y);
    g.motion.value.set(look.motion[0] * k, -look.motion[1] * k);
    g.fade.value = look.fade;
    g.vx.value = look.vx;
    g.glow.value = look.glow ?? 0;
    // the same start on every draw (deterministic ping-pong)
    composer.readBuffer = composer.renderTarget2;
    composer.writeBuffer = composer.renderTarget1;
    composer.render();
  };
  const dispose = () => {
    bloom.dispose();
    grade.dispose();
    composer.dispose();
    rt.dispose();
  };
  return {render, dispose};
};
