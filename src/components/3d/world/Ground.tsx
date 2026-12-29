import { useLayoutEffect, useRef } from "react";
import * as T from "three";

// Seeded tiles keep the colour palette stable between visits, with no image downloads.
function tile(w: number, h: number, water = false) {
  const pixels = new Uint8Array(64 * 64 * 4);
  let seed = 21;
  for (let y = 0; y < 64; y++) {
    for (let x = 0; x < 64; x++) {
      seed = Math.imul(seed, 1664525) + 1013904223 | 0;
      const ripple = Math.sin((y + Math.sin(x * Math.PI / 16) * 1.4) * Math.PI / 4);
      const shade = water ? 239 + Math.round(14 * ripple) : 225 + (seed >>> 27) * .95;
      const offset = (64 * y + x) * 4;
      pixels.fill(shade, offset, offset + 3);
      pixels[offset + 3] = 255;
    }
  }
  const map = new T.DataTexture(pixels, 64, 64);
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.repeat.set(w, h);
  map.generateMipmaps = true;
  map.minFilter = T.LinearMipmapLinearFilter;
  map.magFilter = T.LinearFilter;
  map.needsUpdate = true;
  return map;
}

const surfaces = {
  lawn: new T.MeshStandardMaterial({ color: "#b1dd6e", roughness: .94, map: tile(17, 12) }),
  road: new T.MeshStandardMaterial({ color: "#5c6374", roughness: .86, map: tile(14, 1) }),
  sea: new T.MeshStandardMaterial({ color: "#49c7cf", roughness: .32, metalness: .06, map: tile(15, 24, true) }),
};
const cube = new T.BoxGeometry();

export function Surface({ kind, position, size }: {
  kind: keyof typeof surfaces; position: [number, number, number]; size: [number, number, number];
}) {
  return <mesh geometry={cube} material={surfaces[kind]} position={position} scale={size}
    receiveShadow dispose={null} />;
}

// Each tuft is a fan of folded, tapered blades. Bake its faces once for the district.
function blades() {
  const vertices: number[] = [];
  for (let i = 0; i < 5; i++) {
    const a = i * 2.4;
    const dx = Math.cos(a), dz = Math.sin(a);
    const h = .23 + i * .045;
    const tip = [dx * .23, h, dz * .23];
    const ridge = [dx * .06, h * .62, dz * .06];
    vertices.push(-dz * .09, 0, dx * .09, ...ridge, ...tip,
      ...tip, ...ridge, dz * .09, 0, -dx * .09);
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
  geo.computeVertexNormals();
  return geo;
}

const tuft = blades();
const leaf = new T.MeshStandardMaterial({ side: T.DoubleSide, roughness: .9, flatShading: true });
const count = 240;

export function Meadow() {
  const mesh = useRef<T.InstancedMesh>(null!);
  useLayoutEffect(() => {
    const clumps = mesh.current;
    const matrix = new T.Matrix4();
    const color = new T.Color();
    const scale = new T.Vector3();
    for (let i = 0; i < count; i++) {
      const side = i % 2 === 0 ? 1 : -1;
      const x = -24 + 16 * (Math.floor(i / 2) % 4) + side * (2 + (i * 37 % 79) * .046);
      const z = i % 3 === 0 ? -14.9 + Math.sin(i) : 6.8 + Math.sin(i * 11) * 1.65;
      matrix.makeRotationY(i * 7.3).scale(scale.setScalar(.57 + (i % 9) * .09));
      clumps.setMatrixAt(i, matrix.setPosition(x, z > 0 && z <= 8.4 ? .085 : -.05, z));
      clumps.setColorAt(i, color.set(["#73b34c", "#87bf51", "#589a50", "#a2ca52"][i % 4]));
    }
    clumps.instanceMatrix.needsUpdate = true;
    if (clumps.instanceColor) clumps.instanceColor.needsUpdate = true;
    clumps.computeBoundingSphere();
  }, []);
  return <instancedMesh ref={mesh} args={[tuft, leaf, count]} receiveShadow />;
}
