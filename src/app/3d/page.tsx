"use client";

import SceneLoader from "@/components/3d/SceneLoader";
import dynamic from "next/dynamic";

const Scene = dynamic(() => import("@/components/3d/App"), {
  ssr: false,
  loading: () => <SceneLoader />,
});

export default function ThreeDPage() {
  return <Scene />;
}
