import { BoxGeometry, MeshStandardMaterial } from "three";

// One vertex buffer for the district, course and pedestrians. The palette is
// fixed and shared across room changes for the lifetime of the 3D document.
const cube = new BoxGeometry();
const palette = new Map<string, MeshStandardMaterial>();

export function cuboid(castShadow: boolean, receiveShadow: boolean) {
  return (x: number, y: number, z: number, w: number, h: number, d: number, color: string) => {
    let material = palette.get(color);
    if (!material) {
      material = new MeshStandardMaterial({ color });
      palette.set(color, material);
    }
    return (
      <mesh position={[x, y, z]} scale={[w, h, d]} geometry={cube}
        material={material} castShadow={castShadow} receiveShadow={receiveShadow}
        dispose={null} />
    );
  };
}
