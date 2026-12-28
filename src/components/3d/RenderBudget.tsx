import { useFrame } from "@react-three/fiber";
import { useRef } from "react";

// Only change the drawing buffer. Geometry, shadow quality, materials and CSS stay intact.
export function startingDpr() {
  const mobile = window.matchMedia("(pointer: coarse)").matches;
  return Math.min(window.devicePixelRatio, mobile || navigator.hardwareConcurrency <= 4 ? 1.25 : 1.6);
}

export function RenderBudget({ paused, setDpr }: { paused: boolean; setDpr: (value: number) => void }) {
  const sample = useRef({ time: 0, frames: 0, fast: 0 });
  useFrame(({ viewport }, dt) => {
    const s = sample.current;
    if (paused || document.hidden || dt <= 0) {
      s.frames = s.time = s.fast = 0;
      return;
    }
    // Keep genuinely slow frames in the sample. Bound a single resume hitch.
    s.time += Math.min(dt, .5);
    s.frames++;
    if (s.time < 1.25 || s.frames < 4) return;
    const fps = s.frames / s.time;
    s.frames = s.time = 0;
    // Require sustained headroom before increasing resolution to avoid oscillation.
    s.fast = fps > 55 ? s.fast + 1 : 0;
    const current = viewport.dpr;
    const ceiling = Math.min(window.devicePixelRatio, 1.6);
    const floor = Math.min(1, ceiling);
    if (fps < 20 && current > floor) setDpr(floor);
    else if (fps < 35 && current > floor) setDpr(Math.max(floor, current - .2));
    else if (s.fast >= 3 && current < ceiling) {
      setDpr(Math.min(ceiling, current + .1));
      s.fast = 0;
    }
  });
  return null;
}
