import { useContext, useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Color, Euler, InstancedMesh, MathUtils, Matrix4, Vector3 } from "three";
import { residents, StreetContext } from "./Residents";
import type { Part } from "../world/Scenery";

export const vendors = [[-28.2, -3.58], [-11, 15.96], [4, 6]];

type Actor = {
  x: number; z: number; yaw: number; shirt: string;
  play?: boolean; walk?: number; vendor?: boolean;
};
const actors: Actor[] = [
  ...residents,
  { x: 13, z: 6, yaw: 1.57, shirt: "#28a7ca", play: true },
  { x: 17, z: 6, yaw: -1.57, shirt: "#f24938", play: true },
  { x: -15, z: -3.42, yaw: 0, walk: 8, shirt: "#19b49d" },
  { x: 17, z: -3.42, yaw: 0, walk: 9, shirt: "#fc6875" },
  { x: 10, z: 15.9, yaw: 0, walk: 8, shirt: "#637cca" },
  ...vendors.flatMap(([x, z]) => [
    { x, z: z - .83, yaw: .45, shirt: "#ff663c", vendor: true },
    { x: x + 1, z: z + 1.24, yaw: 3.59, shirt: "#894bb4", vendor: true },
  ]),
];

function buildActor({ x, shirt, yaw }: Actor) {
  const skin = x % 2 ? "#965334" : "#d99463";
  const parts: Part[] = [
    [0, 1, 0, .49, .62, .33, shirt],
    [0, 1.57, 0, .42, .45, .4, skin],
    [0, 1.81, -.04, .48, .18, .47, "#392336"],
    [-.1, 1.58, .21, .05, .05, .02, "#192731"],
    [.1, 1.58, .21, .05, .05, .02, "#192731"],
  ];
  for (let side = 0; side < 2; side++) {
    parts.push([0, -.14, 0, .15, .29, .22, shirt], [0, -.4, 0, .14, .3, .16, skin],
      [0, -.31, 0, .22, .64, .26, "#263653"], [0, -.65, .05, .22, .12, .36, "#fff3cb"]);
  }
  return { yaw, arms: [new Euler(), new Euler()],
    pieces: parts.map(([x, y, z, w, h, d, tint]) => ({
      local: new Matrix4().makeScale(w, h, d).setPosition(x, y, z),
      color: new Color(tint),
    })),
  };
}

// One draw for the whole crowd. Pack only visible actors into the instance buffer.
// Retain a margin for their shadows and track IDs separately for pointer picking.
export function Crowd() {
  const mesh = useRef<InstancedMesh>(null!);
  const { position, talking, greet } = useContext(StreetContext);
  const rig = useMemo(() => ({
    poses: actors.map(buildActor), ids: new Int16Array(actors.length).fill(-1),
    root: new Matrix4(), joint: new Matrix4(), part: new Matrix4(),
    point: new Vector3(), small: new Vector3(.78, .78, .78),
  }), []);
  const stride = rig.poses[0].pieces.length;
  useLayoutEffect(() => { rig.ids.fill(-1); }, [rig]);
  useFrame(({ clock, camera }, dt) => {
    const batch = mesh.current;
    const { poses, ids, root, joint, part, point, small } = rig;
    const time = clock.elapsedTime;
    const speaker = 1 + Math.floor(time / 2.6) % 3;
    let count = 0;
    let recolor = false;
    for (let id = 0; id < actors.length; id++) {
      const actor = actors[id];
      const { z, walk, play } = actor;
      const t = time + actor.x;
      const x = actor.x + (walk ? walk * Math.sin(t * .32) : 0);
      point.set(x, 1, z).project(camera);
      if (point.z > 1 || Math.abs(point.x) > 1.65 || Math.abs(point.y) > 1.65) continue;

      const pose = poses[id];
      const start = count * stride;
      if (ids[count] !== id) {
        ids[count] = id;
        for (let j = 0; j < stride; j++) batch.setColorAt(start + j, pose.pieces[j].color);
        recolor = true;
      }
      count++;
      const dx = position.current[0] - x, dz = position.current[1] - z;
      const engaged = id < residents.length && (talking === id || (talking < 0 && dx * dx + dz * dz < 12));
      const partner = residents[speaker === id ? 1 + speaker % 3 : speaker];
      const facing = engaged ? Math.atan2(dx, dz) : walk ? Math.sign(Math.cos(t * .32)) * Math.PI / 2 :
        id > 0 && id < residents.length ? Math.atan2(partner.x - x, partner.z - z) : actor.yaw;
      const diff = facing + .06 * Math.sin(t * 2) - pose.yaw;
      pose.yaw += Math.atan2(Math.sin(diff), Math.cos(diff)) * (1 - Math.exp(-9 * dt));
      const step = Math.sin(t * 7);
      const lift = walk ? .045 * Math.abs(step) : play ? .12 * Math.abs(Math.cos(time * 1.8)) : 0;
      root.makeRotationY(pose.yaw).setPosition(x, .09 + lift, z);
      if (play) root.scale(small);
      for (let j = 0; j < 5; j++) batch.setMatrixAt(start + j, part.multiplyMatrices(root, pose.pieces[j].local));
      const catching = play ? Math.max(0, Math.sin(time * 1.8) * (x === 13 ? -1 : 1)) : 0;
      const gesture = id === speaker || (actor.vendor && (id + Math.floor(time / 2)) % 2 === 0);
      for (let side = 0; side < 2; side++) {
        const sign = side ? 1 : -1;
        const wave = engaged && side && (talking === id || time % 4 < 1.8);
        const arm = pose.arms[side];
        const angle = play ? -.4 - catching * 1.16 : gesture ? -.95 + .36 * Math.sin(t * 6 + side) : -.25 + .16 * Math.sin(t * 3 + side);
        arm.x = walk ? sign * step * .58 : MathUtils.damp(arm.x, wave ? -2.56 : angle, 12, dt);
        arm.z = MathUtils.damp(arm.z, wave ? .54 + .32 * Math.sin(time * 10) : 0, 12, dt);
        const j = 5 + side * 4;
        joint.makeRotationFromEuler(arm).setPosition(sign * .32, 1.24, 0).premultiply(root);
        batch.setMatrixAt(start + j, part.multiplyMatrices(joint, pose.pieces[j].local));
        batch.setMatrixAt(start + j + 1, part.multiplyMatrices(joint, pose.pieces[j + 1].local));
        joint.makeRotationX(walk ? -sign * step * .54 : 0).setPosition(sign * .135, .72, 0).premultiply(root);
        batch.setMatrixAt(start + j + 2, part.multiplyMatrices(joint, pose.pieces[j + 2].local));
        batch.setMatrixAt(start + j + 3, part.multiplyMatrices(joint, pose.pieces[j + 3].local));
      }
    }
    batch.count = count * stride;
    batch.instanceMatrix.needsUpdate = true;
    if (recolor && batch.instanceColor) batch.instanceColor.needsUpdate = true;
    batch.boundingSphere = null;
  });
  return <instancedMesh ref={mesh} args={[undefined, undefined, actors.length * stride]}
    frustumCulled={false} castShadow onClick={event => {
      if (event.instanceId == null) return;
      const id = rig.ids[Math.floor(event.instanceId / stride)];
      if (id < 0 || id >= residents.length) return;
      event.stopPropagation();
      greet(id);
    }}>
    <boxGeometry />
    <meshStandardMaterial />
  </instancedMesh>;
}
