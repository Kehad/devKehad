"use client";

export default function SceneError({ reset }: { reset: () => void }) {
  return (
    <main className="scene-status">
      <h1>The 3D scene couldn’t load.</h1>
      <button onClick={reset}>Try again</button>
      <a href="/">View the 2D portfolio</a>
    </main>
  );
}
