"use client";

import dynamic from "next/dynamic";

const MapView = dynamic(() => import("./MapView"), {
  ssr: false,
  loading: () => <div className="text-sm text-gray-400">Loading map…</div>,
});

export default function MapViewWrapper() {
  return <MapView />;
}