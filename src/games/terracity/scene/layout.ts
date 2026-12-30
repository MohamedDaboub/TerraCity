import { Path } from 'three';

export const roadY = 0.16;
export const deckY = 4.08;
export const bridgeProfile = [
  [24, roadY],
  [40, deckY],
  [74, deckY],
  [94, roadY],
] as const;

export function bridgeHeight(z: number) {
  if (z <= 24 || z >= 94) return roadY;
  if (z < 40) return roadY + ((deckY - roadY) * (z - 24)) / 16;
  if (z > 74) return roadY + ((deckY - roadY) * (94 - z)) / 20;
  return deckY;
}

export type Street = [number, number, number, number];
// Chaque segment joint deux carrefours. La piste reste dans un îlot réservé.
export const streets: Street[] = [];
function grid(xs: number[], zs: number[]) {
  for (const z of zs) {
    for (let i = 1; i < xs.length; i++) streets.push([xs[i - 1], z, xs[i], z]);
  }
  for (const x of xs) {
    for (let i = 1; i < zs.length; i++) streets.push([x, zs[i - 1], x, zs[i]]);
  }
}
grid([-54, -16, 16, 46, 74, 102], [-46, -22, 2, 22]);
export const southAvenues = [-130,-100,-76,-42,0,42,76,100,130];
grid(southAvenues,[96,132,162,192]);
export function southLot(index:number){
 const i=index%8;
 return {x:(southAvenues[i]+southAvenues[i+1])/2,z:index<8?147:177};
}
// Les embranchements divisent explicitement les avenues pour éviter deux chaussées superposées.
function splitStreet(x: number, z: number) {
  const index = streets.findIndex(
    ([a, b, c, d]) => (x === a && x === c && z > b && z < d) || (z === b && z === d && x > a && x < c)
  );
  if (index < 0) throw new Error('Embranchement hors réseau');
  const [a, b, c, d] = streets[index];
  streets.splice(index, 1, [a, b, x, z], [x, z, c, d]);
}
for (const z of [-30, -10, 10]) splitStreet(-54, z);
splitStreet(0, 22);
streets.push(
  [-104, -46, -54, -46],
  [-104, -46, -104, -30],
  [-104, -30, -54, -30],
  [-104, 10, -54, 10],
  [-104, 22, -54, 22],
  [-104, 10, -104, 22]
);

export function roundedLoop(left: number, top: number, right: number, bottom: number, r: number) {
  const path = new Path();
  path.moveTo(left + r, bottom);
  path.lineTo(right - r, bottom);
  path.absarc(right - r, bottom - r, r, Math.PI / 2, 0, true);
  path.lineTo(right, top + r);
  path.absarc(right - r, top + r, r, 0, -Math.PI / 2, true);
  path.lineTo(left + r, top);
  path.absarc(left + r, top + r, r, -Math.PI / 2, -Math.PI, true);
  path.lineTo(left, bottom - r);
  path.absarc(left + r, bottom - r, r, Math.PI, Math.PI / 2, true);
  return path;
}

export const railway = roundedLoop(19.5, -59, 97, -34, 8);
export const railLength = railway.getLength();
export function railPoint(distance: number) {
  return railway.getPoint((((distance % railLength) + railLength) % railLength) / railLength);
}

// Séparation des deux sens sur le pont, puis retour par les avenues latérales.
export function trafficLoop() {
  const p = new Path();
  const x = 1.65;
  const outer = 42;
  p.moveTo(x, 26);
  p.lineTo(x, 92);
  p.quadraticCurveTo(x, 96, 6, 96);
  p.lineTo(outer, 96);
  p.lineTo(outer, 132);
  p.lineTo(-outer, 132);
  p.lineTo(-outer, 96);
  p.lineTo(-6, 96);
  p.quadraticCurveTo(-x, 96, -x, 92);
  p.lineTo(-x, 26);
  p.quadraticCurveTo(-x, 22, -6, 22);
  p.lineTo(-54, 22);
  p.lineTo(-54, -46);
  p.lineTo(46, -46);
  p.lineTo(46, 22);
  p.lineTo(6, 22);
  p.quadraticCurveTo(x, 22, x, 26);
  return p;
}
