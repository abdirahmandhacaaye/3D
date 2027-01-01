import {geoConicConformal, geoGraticule, geoPath} from 'd3-geo';
import {feature} from 'topojson-client';
import type {GeometryCollection, Topology} from 'topojson-specification';
import landTopo from 'world-atlas/land-50m.json';
import {P, spline, toD} from './path';

// Real geography: a conformal conic projection centred on the region (here Eastern Europe), like an atlas page.
// Map units are pixels at zoom 1. Scale is set so Kovno -> Moscow spans 1250 px at zoom 1.
const base = geoConicConformal().parallels([50, 60]).rotate([-28, 0]).center([0, 54.5]).translate([0, 0]).scale(1000);
const A = base([23.9, 54.9]) as P;
const B = base([37.62, 55.76]) as P;
// clipExtent = the area any camera view can show (smaller = a lighter land path).
export const projection = base.scale((1000 * 1250) / Math.hypot(B[0] - A[0], B[1] - A[1])).clipExtent([
  [-3200, -1600],
  [2500, 1700],
]);
export const proj = (lon: number, lat: number): P => projection([lon, lat]) as P;

let LAND = '';
/** Land outline (world-atlas land-50m), projected once and cached. */
export const landPath = () => {
  if (LAND) return LAND;
  const topo = landTopo as unknown as Topology<{land: GeometryCollection}>;
  LAND = geoPath(projection)(feature(topo, topo.objects.land) as never) ?? '';
  return LAND;
};
let GRAT = '';
export const graticulePath = () => {
  if (!GRAT) GRAT = geoPath(projection)(geoGraticule().step([5, 5])()) ?? '';
  return GRAT;
};

export type City = {name: string; lon: number; lat: number};
export const CITIES = {
  kovno: {name: 'KOVNO', lon: 23.9, lat: 54.9},
  vilna: {name: 'VILNA', lon: 25.28, lat: 54.69},
  vitebsk: {name: 'VITEBSK', lon: 30.2, lat: 55.19},
  smolensk: {name: 'SMOLENSK', lon: 32.05, lat: 54.78},
  borodino: {name: 'BORODINO', lon: 35.82, lat: 55.52},
  moscow: {name: 'MOSCOW', lon: 37.62, lat: 55.76},
} satisfies Record<string, City>;

/** The Niemen (Neman), traced through towns on its banks: Stolbtsy, Mosty, Grodno, Alytus, Kaunas, Jurbarkas, Sovetsk. */
const NIEMEN: [number, number][] = [
  [26.73, 53.48],
  [24.53, 53.41],
  [23.83, 53.68],
  [23.97, 54.02],
  [24.05, 54.4],
  [24.03, 54.61],
  [23.9, 54.9],
  [22.77, 55.08],
  [21.88, 55.08],
  [21.3, 55.3],
];
export const niemenPts = () => spline(NIEMEN.map(([lon, lat]) => proj(lon, lat)), 12);

/**
 * The other big rivers of the theatre, traced through towns on their banks (approximate, for an atlas look):
 * they give the map its real-world detail. w = stroke width in px.
 */
export const RIVERS: {name: string; w: number; pts: [number, number][]}[] = [
  // Western Dvina (Daugava): Velizh, Vitebsk, Polotsk, Daugavpils, Jekabpils, Riga
  {name: 'dvina', w: 2.6, pts: [[32.8, 56.9], [32.27, 56.65], [32.08, 56.26], [31.2, 55.61], [30.73, 55.42], [30.2, 55.19], [29.46, 55.05], [28.79, 55.49], [28.21, 55.57], [27.94, 55.78], [27.17, 55.9], [26.53, 55.87], [26.18, 56.35], [25.86, 56.5], [25.25, 56.6], [24.6, 56.82], [24.1, 56.95], [24.03, 57.05]]},
  // Dnieper: Dorogobuzh, Smolensk, Orsha, Shklow, Mogilev, Rogachev, Rechytsa, Loyew, Kyiv
  {name: 'dnieper', w: 2.8, pts: [[34.05, 55.85], [33.6, 55.3], [33.3, 54.92], [32.75, 54.95], [32.05, 54.78], [31.4, 54.72], [30.69, 54.57], [30.42, 54.51], [30.29, 54.21], [30.34, 53.9], [30.24, 53.52], [30.05, 53.09], [30.03, 52.89], [30.39, 52.36], [30.8, 51.94], [30.6, 51.2], [30.52, 50.45]]},
  // Berezina: Borisov, Babruysk, Svetlahorsk, into the Dnieper
  {name: 'berezina', w: 2.0, pts: [[27.85, 54.85], [28.2, 54.55], [28.5, 54.23], [28.85, 53.6], [29.22, 53.14], [29.73, 52.63], [30.3, 52.42]]},
  // Neris (Viliya): Vileyka, Vilna, Jonava, into the Niemen at Kovno
  {name: 'neris', w: 1.8, pts: [[27.6, 54.7], [26.92, 54.49], [26.2, 54.78], [25.48, 54.85], [25.28, 54.69], [24.7, 54.82], [24.28, 55.08], [23.9, 54.9]]},
  // Moskva: Mozhaysk, Zvenigorod, Moscow, Bronnitsy, Voskresensk, into the Oka at Kolomna
  {name: 'moskva', w: 2.1, pts: [[35.4, 55.45], [36.03, 55.5], [36.45, 55.63], [36.86, 55.73], [37.25, 55.8], [37.62, 55.75], [37.88, 55.6], [38.26, 55.43], [38.67, 55.32], [38.78, 55.08]]},
  // Oka: Oryol, Belyov, Kaluga, Aleksin, Serpukhov, Kashira, Kolomna, Ryazan
  {name: 'oka', w: 2.3, pts: [[36.07, 52.97], [36.13, 53.81], [36.25, 54.1], [36.26, 54.51], [37.07, 54.51], [37.18, 54.72], [37.41, 54.92], [38.16, 54.84], [38.78, 55.08], [39.3, 54.9], [39.74, 54.63], [40.4, 54.75]]},
  // Upper Volga: Selizharovo, Rzhev, Staritsa, Tver, Dubna, Kalyazin, Uglich
  {name: 'volga', w: 2.8, pts: [[32.47, 57.25], [33.45, 56.85], [34.33, 56.26], [34.58, 56.18], [34.93, 56.51], [35.9, 56.86], [36.77, 56.7], [37.17, 56.73], [37.36, 56.87], [37.85, 57.24], [38.33, 57.53], [38.83, 58.05]]},
  // Vistula: Krakow, Sandomierz, Warsaw, Plock, Torun, Grudziadz, Gdansk
  {name: 'vistula', w: 2.6, pts: [[19.94, 50.06], [21.75, 50.68], [21.97, 51.42], [21.85, 51.56], [21.01, 52.23], [20.72, 52.43], [19.7, 52.55], [19.07, 52.65], [18.6, 53.01], [18.43, 53.35], [18.75, 53.48], [18.79, 54.09], [18.95, 54.35]]},
  // Western Bug: Brest, Drohiczyn, Wyszkow, towards the Vistula
  {name: 'bug', w: 1.8, pts: [[24.1, 50.9], [23.7, 52.1], [22.66, 52.4], [21.46, 52.59], [21.07, 52.51], [20.72, 52.43]]},
  // Pripyat: Pinsk, Turaw, Mazyr, into the Dnieper
  {name: 'pripyat', w: 1.9, pts: [[24.2, 51.55], [26.1, 52.11], [27.74, 52.07], [28.5, 52.13], [29.24, 52.05], [29.5, 51.8], [30.22, 51.27], [30.6, 51.2]]},
  // Desna: Zhukovka, Bryansk, Trubchevsk, Chernihiv, into the Dnieper at Kyiv
  {name: 'desna', w: 1.9, pts: [[33.2, 54.5], [33.73, 53.53], [34.37, 53.25], [33.77, 52.58], [33.27, 52.0], [31.3, 51.49], [30.55, 50.55]]},
];
let RIVER_D: {name: string; w: number; d: string}[] | null = null;
/** River paths in map units (smoothed), built once. */
export const riverPaths = () => {
  if (RIVER_D) return RIVER_D;
  RIVER_D = RIVERS.map((r) => {
    const pts = spline(r.pts.map(([lon, lat]) => proj(lon, lat)), 10);
    return {name: r.name, w: r.w, d: toD(pts)};
  });
  return RIVER_D;
};

/** Map labels drawn at constant screen size (territories as they were in 1812). */
export const REGIONS = [
  {text: 'RUSSIAN EMPIRE', lon: 31.5, lat: 57.4, size: 36, spacing: 0.42},
  {text: 'DUCHY OF WARSAW', lon: 19.9, lat: 52.1, size: 32, spacing: 0.32},
  {text: 'PRUSSIA', lon: 20.6, lat: 54.05, size: 32, spacing: 0.32},
  {text: 'Baltic Sea', lon: 19.2, lat: 56.35, size: 40, spacing: 0.06, italic: true},
  {text: 'Niemen', lon: 22.45, lat: 55.28, size: 34, spacing: 0.06, italic: true},
  {text: 'Dvina', lon: 27.35, lat: 56.12, size: 34, spacing: 0.06, italic: true},
  {text: 'Dnieper', lon: 31.05, lat: 54.12, size: 34, spacing: 0.06, italic: true},
  {text: 'Berezina', lon: 29.15, lat: 53.62, size: 32, spacing: 0.06, italic: true},
  {text: 'Volga', lon: 35.35, lat: 56.98, size: 34, spacing: 0.06, italic: true},
  {text: 'Moskva', lon: 38.62, lat: 55.5, size: 32, spacing: 0.06, italic: true},
  {text: 'Oka', lon: 36.75, lat: 54.33, size: 32, spacing: 0.06, italic: true},
  {text: 'Vistula', lon: 19.25, lat: 52.92, size: 34, spacing: 0.06, italic: true},
];
