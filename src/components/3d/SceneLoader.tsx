import { ModeMark } from "../ModeTransition";

export default function SceneLoader({ ready = false }: { ready?: boolean }) {
  return (
    <div className="scene-loader" data-ready={ready} aria-hidden={ready}>
      <ModeMark />
      <span role="status">Loading 3D portfolio…</span>
      <a href="/">← 2D portfolio</a>
    </div>
  );
}
