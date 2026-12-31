// exporte l'avatar 1 (nox) : hiérarchie, formes et réglages de matière, pour l'outil rapide (Blender)
import{THREE}from"./gl.js";import*as C from"./cast.js";
const b64=a=>{const u=new Uint8Array(a.buffer,a.byteOffset,a.byteLength);let s="";for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(s)};
export async function build(F){const W=new THREE.Scene(),c=C.nox();W.add(c.root);if(c.idle)c.idle(0);c.root.updateMatrixWorld(true);
 const ids=new Map(),out=[];let n=0;c.root.traverse(o=>ids.set(o,n++));
 c.root.traverse(o=>{const e={id:ids.get(o),p:o.parent&&ids.has(o.parent)?ids.get(o.parent):-1,name:o.name||"",type:o.type,m:o.matrix.toArray(),vis:o.visible};
  if(o.isMesh){const g=o.geometry,A=g.attributes;e.pos=b64(A.position.array);e.nv=A.position.count;if(A.normal)e.nor=b64(A.normal.array);if(A.col)e.col=b64(A.col.array);if(A.uv)e.uv=b64(A.uv.array);
   if(g.index){const ix=g.index.array;e.idx=b64(ix instanceof Uint32Array?ix:new Uint32Array(ix))}
   const m=o.material,U=m.U||m.uniforms||{};e.mat={M:m.defines?.MAT,def:Object.keys(m.defines||{}),cA:U.cA?.value?.toArray?.(),cB:U.cB?.value?.toArray?.(),kA:U.kA?.value,kB:U.kB?.value,kC:U.kC?.value,uF:U.uF?.value?.toArray?.(),uE:U.uE?.value?.toArray?.()};
   if(o.isInstancedMesh){e.inst=b64(o.instanceMatrix.array);e.ni=o.count}}
  out.push(e)});
 window.DUMP=JSON.stringify(out);console.log("DUMP ready",out.length);
 return{shots:[{t0:0,t1:1,scene:W,N:6,R:10,skyR:10,cast:[],pose:()=>({cam:{p:new THREE.Vector3(0,10,30),t:new THREE.Vector3(0,8,0),fov:30,ap:0}})}],enter(){},overlay:null}}
