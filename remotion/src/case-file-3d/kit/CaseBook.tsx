// The case-file book: a manila back board, a paper block, loose pages that flip with a curl, a hinged cover and a
// cloth spine. The spine (hinge) runs along z at x = 0; closed, the book lies over x 0..0.243; the cover swings up and
// over to the left (x < 0). Everything is a pure function of its props.
import React, {useEffect, useMemo} from 'react';
import * as THREE from 'three';
import {inOut, ramp} from './timing';

/** sizes in metres (a case file a little larger than letter size) */
export const BOOK = (() => {
  const W = 0.235; // page width (x)
  const H = 0.305; // page height (z)
  const BW = 0.243; // board width
  const BH = 0.313; // board height
  const T = 0.0025; // board thickness
  const stackTop = T + 0.0108;
  const pageY = stackTop + 0.0004; // the top loose page at rest
  const coverBottom = pageY + 0.0003;
  const coverTop = coverBottom + T;
  const h = coverTop / 2; // hinge height: the open cover lies flat on the desk
  return {W, H, BW, BH, T, stackTop, pageY, coverBottom, coverTop, h, x0: 0.004};
})();

/** angles for a page flip 0..1 (to the cover's angle): the free edge leads, the bound edge follows -> a curl */
export const flipAngles = (p: number, coverAngle = Math.PI) => ({
  root: coverAngle * inOut(ramp(p, 0.18, 1)),
  edge: coverAngle * inOut(ramp(p, 0, 0.82)),
});

const SEG = 48;
/** a page as a strip bent into a circular arc from its bound edge: root angle -> edge angle */
const usePageGeometry = () => {
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const n = (SEG + 1) * 2;
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    const uv = new Float32Array(n * 2);
    const idx: number[] = [];
    for (let i = 0; i <= SEG; i++) {
      uv.set([i / SEG, 1, i / SEG, 0], i * 4); // v = 1 at z = -H/2 (the top of the page seen from above)
      if (i < SEG) {
        const a = i * 2;
        const b = (i + 1) * 2;
        idx.push(a, a + 1, b, b, a + 1, b + 1);
      }
    }
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    g.setIndex(idx);
    return g;
  }, []);
  useEffect(() => () => geo.dispose(), [geo]);
  return geo;
};
const bendPage = (geo: THREE.BufferGeometry, root: number, edge: number, yoff: number) => {
  const {W, H, x0} = BOOK;
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const nor = geo.attributes.normal as THREE.BufferAttribute;
  const k = (edge - root) / W;
  // the bound edge rides round the hinge with the root angle
  const rx = x0 * Math.cos(root) - yoff * Math.sin(root);
  const ry = x0 * Math.sin(root) + yoff * Math.cos(root);
  for (let i = 0; i <= SEG; i++) {
    const s = (i / SEG) * W;
    const phi = root + k * s;
    const x = Math.abs(k) < 1e-5 ? rx + s * Math.cos(root) : rx + (Math.sin(phi) - Math.sin(root)) / k;
    const y = Math.abs(k) < 1e-5 ? ry + s * Math.sin(root) : ry + (Math.cos(root) - Math.cos(phi)) / k;
    const nx = -Math.sin(phi);
    const ny = Math.cos(phi);
    pos.setXYZ(i * 2, x, y, -H / 2);
    pos.setXYZ(i * 2 + 1, x, y, H / 2);
    nor.setXYZ(i * 2, nx, ny, 0);
    nor.setXYZ(i * 2 + 1, nx, ny, 0);
  }
  pos.needsUpdate = true;
  nor.needsUpdate = true;
  geo.computeBoundingSphere();
};

export type PageSpec = {front: THREE.Texture; back: THREE.Texture; flip: number; ghosts?: number[]; frontRough?: THREE.Texture | null};

/** one loose page (front up on the right, back up on the left), optional ghost copies for the flip's motion blur */
const BOUNCE = '#FFE2B8';
const Page: React.FC<{spec: PageSpec; cover: number; yoff: number}> = ({spec, cover, yoff}) => {
  const geo = usePageGeometry();
  const ghostGeos = [usePageGeometry(), usePageGeometry()];
  const mats = useMemo(() => {
    const paper = {roughness: 0.82, metalness: 0};
    const front = new THREE.MeshStandardMaterial({...paper, side: THREE.FrontSide});
    const back = new THREE.MeshStandardMaterial({...paper, side: THREE.BackSide});
    // ghost copies a moment behind the page: front and back each keep their own print
    const ghost = [0, 1].map(() => ({
      front: new THREE.MeshStandardMaterial({...paper, side: THREE.FrontSide, transparent: true, depthWrite: false}),
      back: new THREE.MeshStandardMaterial({...paper, side: THREE.BackSide, transparent: true, depthWrite: false}),
    }));
    return {front, back, ghost};
  }, []);
  useEffect(() => () => [mats.front, mats.back, ...mats.ghost.flatMap((g) => [g.front, g.back])].forEach((m) => m.dispose()), [mats]);
  mats.front.map = spec.front;
  mats.front.roughnessMap = spec.frontRough ?? null;
  mats.back.map = spec.back;
  const a = flipAngles(spec.flip, cover);
  bendPage(geo, a.root, a.edge, yoff);
  // a standing page turns one side away from the lamp; the lit paper around it bounces warm light back onto it
  const bounce = 0.3 * Math.max(0, Math.sin((a.root + a.edge) / 2));
  for (const m of [mats.front, mats.back, ...mats.ghost.flatMap((g) => [g.front, g.back])]) {
    m.emissive.set(BOUNCE);
    m.emissiveMap = m === mats.front || m === mats.back ? m.map : m.side === THREE.FrontSide ? spec.front : spec.back;
    m.emissiveIntensity = bounce;
  }
  const ghosts = (spec.ghosts ?? []).slice(0, 2);
  const shown = ghosts.map((gp, i) => {
    const ga = flipAngles(gp, cover);
    bendPage(ghostGeos[i], ga.root, ga.edge, yoff);
    // only visible while the page really moves (they would just double the page when it slows down)
    const k = Math.min(1, Math.abs(a.edge - ga.edge) / 0.03) * (i === 0 ? 0.3 : 0.15);
    const g = mats.ghost[i];
    g.front.map = spec.front;
    g.back.map = spec.back;
    g.front.opacity = g.back.opacity = k;
    return k > 0.01;
  });
  const lying = spec.flip <= 0.001 || spec.flip >= 0.999;
  return (
    <group>
      <mesh geometry={geo} material={mats.front} castShadow={!lying} receiveShadow />
      <mesh geometry={geo} material={mats.back} castShadow={!lying} receiveShadow />
      {shown.map((on, i) =>
        on ? (
          <group key={i}>
            <mesh geometry={ghostGeos[i]} material={mats.ghost[i].front} />
            <mesh geometry={ghostGeos[i]} material={mats.ghost[i].back} />
          </group>
        ) : null,
      )}
    </group>
  );
};

/** cloth-bound board: a box for the edges and two printed faces */
const useBookMats = (coverOut: THREE.Texture, coverIn: THREE.Texture, edge: THREE.Texture | null) => {
  const m = useMemo(() => {
    const manila = new THREE.MeshStandardMaterial({color: '#B89A63', roughness: 0.85});
    const out = new THREE.MeshStandardMaterial({roughness: 0.78});
    const inn = new THREE.MeshStandardMaterial({roughness: 0.82});
    const cloth = new THREE.MeshStandardMaterial({color: '#3A2A1E', roughness: 0.95});
    const block = new THREE.MeshStandardMaterial({color: '#E6DCC6', roughness: 0.9});
    return {manila, out, inn, cloth, block};
  }, []);
  useEffect(() => () => Object.values(m).forEach((x) => x.dispose()), [m]);
  m.out.map = coverOut;
  m.inn.map = coverIn;
  m.block.map = edge;
  return m;
};

export const CaseBook: React.FC<{
  /** cover angle 0..1 (0 = closed, 1 = flat open to the left) */
  open: number;
  coverOut: THREE.Texture;
  coverIn: THREE.Texture;
  /** the page under all loose pages (top of the paper block) */
  under: THREE.Texture;
  /** loose pages, top first */
  pages: PageSpec[];
  /** fore-edge texture of the paper block (fine layered lines) */
  edge?: THREE.Texture | null;
  /** things lying on the LEFT side when open (in world coords at open = 1): they close with the cover */
  left?: React.ReactNode;
  position?: [number, number, number];
  rotationY?: number;
  children?: React.ReactNode;
}> = ({open, coverOut, coverIn, under, pages, edge = null, left, position = [0, 0, 0], rotationY = 0, children}) => {
  const {W, H, BW, BH, T, stackTop, pageY, coverBottom, h, x0} = BOOK;
  const m = useBookMats(coverOut, coverIn, edge);
  const angle = Math.PI * open;
  // the standing cover shows its inside to the room, away from the lamp: give it the same warm bounce as a page
  m.inn.emissive.set(BOUNCE);
  m.inn.emissiveMap = coverIn;
  m.inn.emissiveIntensity = 0.3 * Math.max(0, Math.sin(angle));
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* back board + paper block + the page under the loose ones */}
      <mesh position={[BW / 2, T / 2, 0]} material={m.manila} castShadow receiveShadow>
        <boxGeometry args={[BW, T, BH]} />
      </mesh>
      <mesh position={[x0 + W / 2, (T + stackTop) / 2, 0]} material={m.block} castShadow receiveShadow>
        <boxGeometry args={[W, stackTop - T, H]} />
      </mesh>
      <mesh position={[x0 + W / 2, stackTop + 0.0001, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[W, H]} />
        <meshStandardMaterial map={under} roughness={0.82} />
      </mesh>
      {/* everything that turns on the hinge */}
      <group position={[0, h, 0]}>
        {/* the spine rolls half as far as the cover: outside when closed, tucked under when open */}
        <group rotation={[0, 0, angle / 2]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} material={m.cloth} castShadow receiveShadow>
            <cylinderGeometry args={[h, h, BH, 32, 1, false, Math.PI, Math.PI]} />
          </mesh>
        </group>
        {pages.map((p, i) => (
          <Page key={i} spec={p} cover={angle} yoff={pageY - i * 0.00025 - h} />
        ))}
        <group rotation={[0, 0, angle]}>
          <group position={[BW / 2, coverBottom + T / 2 - h, 0]}>
            <mesh material={m.manila} castShadow receiveShadow>
              <boxGeometry args={[BW, T * 0.98, BH]} />
            </mesh>
            <mesh position={[0, T / 2 + 0.00005, 0]} rotation={[-Math.PI / 2, 0, 0]} material={m.out} castShadow receiveShadow>
              <planeGeometry args={[BW, BH]} />
            </mesh>
            {/* inside face, readable from above once the cover lies open */}
            <mesh position={[0, -T / 2 - 0.00005, 0]} rotation={[Math.PI / 2, 0, Math.PI]} material={m.inn} receiveShadow>
              <planeGeometry args={[BW, BH]} />
            </mesh>
          </group>
        </group>
        {/* things on the left side ride with the cover when it closes */}
        <group rotation={[0, 0, angle - Math.PI]}>
          <group position={[0, -h, 0]}>{left}</group>
        </group>
      </group>
      {children}
    </group>
  );
};
