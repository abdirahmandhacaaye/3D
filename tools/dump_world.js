// exporte une pièce du monde du nouvel outil (?part=nom) pour l'outil rapide
import{THREE}from"./gl.js";import{setup}from"./setup.js";import*as C from"./cast.js";import{guard}from"./guard.js";import{hall,city}from"./museum.js";
const b64=a=>{const u=new Uint8Array(a.buffer,a.byteOffset,a.byteLength);let s="";for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(s)};
function dump(root){root.updateMatrixWorld(true);const ids=new Map(),out=[];let n=0;root.traverse(o=>ids.set(o,n++));
 root.traverse(o=>{const e={id:ids.get(o),p:o.parent&&ids.has(o.parent)&&o!==root?ids.get(o.parent):-1,name:o.name||"",type:o.type,m:(o===root?o.matrixWorld:o.matrix).toArray(),vis:o.visible};
  if(o.isMesh||o.isPoints||o.isLine){const g=o.geometry,A=g.attributes;if(!A.position){out.push(e);return}e.pos=b64(A.position.array);e.nv=A.position.count;if(A.normal)e.nor=b64(A.normal.array);if(A.col)e.col=b64(A.col.array);if(A.uv)e.uv=b64(A.uv.array);
   if(g.index){const ix=g.index.array;e.idx=b64(ix instanceof Uint32Array?ix:new Uint32Array(ix))}
   const m=o.material,U=m.U||m.uniforms||{};e.mat={M:m.defines?.MAT,def:Object.keys(m.defines||{}),cA:U.cA?.value?.toArray?.(),cB:U.cB?.value?.toArray?.(),kA:U.kA?.value,kB:U.kB?.value,kC:U.kC?.value,uF:U.uF?.value?.toArray?.(),uE:U.uE?.value?.toArray?.()};
   if(o.isInstancedMesh){e.inst=b64(o.instanceMatrix.array.subarray(0,o.count*16));e.ni=o.count}
   for(const k in g.attributes)if(g.attributes[k].isInstancedBufferAttribute){e.iattr=e.iattr||{};e.iattr[k]=[g.attributes[k].itemSize,b64(g.attributes[k].array)]}}
  out.push(e)});return out}
export async function build(F){const part=new URLSearchParams(location.search).get("part");let W=new THREE.Scene(),r;
 if(part==="hall")r=hall();else if(part==="city")r=city();else if(part==="guard")r=guard().root;else if(part==="girl")r=C.girl().root;else if(part==="king")r=C.king().root;else if(part==="giant")r=C.giant().root;
 else{const X=await setup(F);const v=part.startsWith("folk")?X.fk[+part.slice(4)]:X[part];r=v.root??v;}
 r=r.root??r;window.DUMP=JSON.stringify(dump(r));console.log("DUMP",part,window.DUMP.length);
 return{shots:[{t0:0,t1:1,scene:W,N:6,R:10,skyR:10,cast:[],pose:()=>({cam:{p:new THREE.Vector3(0,10,30),t:new THREE.Vector3(0,8,0),fov:30,ap:0}})}],enter(){},overlay:null}}
