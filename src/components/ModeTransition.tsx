"use client";

import { useEffect, useRef } from "react";

export function ModeMark() {
  return (
    <svg className="mode-mark" viewBox="0 0 60 64" aria-hidden="true">
      <path fill="#fff1ce" d="M30 1 58 16 30 31 2 16Z" />
      <path fill="#ff7043" d="M1 19 28 34V63L1 48Z" />
      <path fill="#88dce0" d="M32 34 59 19V48L32 63Z" />
    </svg>
  );
}

// Retain document navigation so styles, WebGL contexts and 2D listeners never overlap.
export default function ModeTransition({ destination }: { destination: "/" | "/3d" }) {
  const veil = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const layer = veil.current!;
    let timer: number | undefined;
    function reset() {
      window.clearTimeout(timer);
      layer.classList.remove("is-leaving");
    }
    function leave(event: MouseEvent) {
      if (event.defaultPrevented || event.button || event.altKey || event.ctrlKey ||
          event.shiftKey || event.metaKey || !(event.target instanceof Element)) return;
      const link = event.target.closest("a");
      if (!link || link.getAttribute("href") !== destination || link.target ||
          link.hasAttribute("download") || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      event.preventDefault();
      if (layer.classList.contains("is-leaving")) return;
      layer.classList.add("is-leaving");
      timer = window.setTimeout(() => {
        location.assign(destination);
        // Also uncover the page if navigation is cancelled.
        timer = window.setTimeout(reset, 5000);
      }, 320);
    }
    document.addEventListener("click", leave);
    window.addEventListener("pageshow", reset);
    return () => {
      reset();
      document.removeEventListener("click", leave);
      window.removeEventListener("pageshow", reset);
    };
  }, [destination]);
  return <div className="mode-veil" ref={veil} aria-hidden="true"><ModeMark /></div>;
}
