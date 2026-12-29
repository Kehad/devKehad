import { memo, useLayoutEffect, useRef } from "react";
import { Color, InstancedMesh, Matrix4 } from "three";

export type Part = [x: number, y: number, z: number, width: number, height: number, depth: number, color: string];

// Group parts that always move together, keeping each click target independent.
export const Batch = memo(function Batch({
  parts, leaves = false, shadows = false, receiveShadow = shadows && !leaves,
}: { parts: Part[]; leaves?: boolean; shadows?: boolean; receiveShadow?: boolean }) {
  const mesh = useRef<InstancedMesh>(null!);
  useLayoutEffect(() => {
    const batch = mesh.current;
    const matrix = new Matrix4();
    const tint = new Color();
    parts.forEach(([x, y, z, w, h, d, color], i) => {
      batch.setMatrixAt(i, matrix.makeScale(w, h, d).setPosition(x, y, z));
      batch.setColorAt(i, tint.set(color));
    });
    batch.instanceMatrix.needsUpdate = true;
    if (batch.instanceColor) batch.instanceColor.needsUpdate = true;
    batch.computeBoundingSphere();
  }, [parts]);
  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, parts.length]}
      castShadow={shadows} receiveShadow={receiveShadow}>
      {leaves ? <dodecahedronGeometry args={[1, 0]} /> : <boxGeometry />}
      <meshStandardMaterial flatShading={leaves} />
    </instancedMesh>
  );
});

const blocks: Part[] = [];
const crowns: Part[] = [];
function tree(x: number, z: number, s = 1) {
  blocks.push([x, s, z, .36*s, 2*s, .36*s, "#955335"]);
  crowns.push(
    [x, 2.55*s, z, 1.4*s, 1.4*s, 1.4*s, "#409967"],
    [x+.45*s, 3.45*s, z, 1.05*s, 1.05*s, 1.05*s, "#80ba46"],
    [x-.88*s, 2.65*s, z+.18*s, .85*s, .85*s, .85*s, "#62b751"],
  );
}
for (let i = 0; i < 19; i++) tree(i*4-36, -15, 1+(i%3)*.38);
export const street = [-24, -8, 8, 24];
for (const x of street) {
  tree(x-6.35, -7, 1.22);
  tree(x+6.35, -7, .86);
  tree(x-4, 7);
  tree(x+4, 7);
  for (let i = 0; i < 7; i++) blocks.push([x, .08, i*.73-2.2, 2, .02, .38, "#fff0cc"]);
}
for (const z of [0, 12, 30]) {
  for (let i = 0; i < 31; i++) blocks.push([i*2-30, .065, z, 1, .02, .13, "#fff0cc"]);
}
for (let i = 0; i < 90; i++) {
  blocks.push([(i*37)%103-51, -.96, (i*47)%79-39, 1+i%3, .02, .14, "#a5eff1"]);
}

export function Landscape() {
  return <>
    <Batch parts={blocks} shadows />
    <Batch parts={crowns} shadows leaves />
  </>;
}

function track(swim: boolean) {
  const parts: Part[] = [];
  const length = swim ? 50 : 120;
  for (let i = 0; i < length/4; i++) {
    const z = -i*4;
    for (const a of [-1, 1]) {
      parts.push([a*8.35, .14, z, .62, .43, 4, i%2 ? "#f3593b" : "#fff0cd"]);
      parts.push([a*10, .6, z, 1, 1.7, 2, i%2 ? "#278265" : "#64ae5b"]);
    }
    if (swim) parts.push([0, .004, z, 15, .01, .05, "#7ee3ee"]);
  }
  for (let i = 0; i < 32; i++) {
    const row = Math.floor(i/16);
    parts.push([i%16-7.5, .02, -length+row, 1, .03, 1, (i+row)%2 ? "#152441" : "white"]);
  }
  return parts;
}
export const poolParts = track(true);
export const trackParts = track(false);
