"use client";

import { useEffect } from "react";

export default function Interactions() {
  useEffect(() => {
    // The module runs once per document, including under Strict Mode.
    void import("./main.js").catch((error) => {
      document.getElementById("pageTransition")?.remove();
      console.error("Could not start portfolio interactions", error);
    });
  }, []);

  return null;
}
