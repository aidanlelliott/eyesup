"use client";
import dynamic from "next/dynamic";
import { createContext, useContext, useEffect, useState } from "react";

const GlobeCanvas = dynamic(() => import("./GlobeCanvas"), { ssr: false });

export type GlobeView = { focus: { name: string; lat: number; lon: number } | null };

const SetGlobeView = createContext<(view: GlobeView | null) => void>(() => {});
const HeaderCovered = createContext(false);

export const useHeaderCovered = () => useContext(HeaderCovered);

export function GlobeProvider({ children }: { children: React.ReactNode }) {
  const [view, setView] = useState<GlobeView | null>(null);
  const [headerCovered, setHeaderCovered] = useState(false);

  return (
    <SetGlobeView value={setView}>
      <div aria-hidden className={`pointer-events-none fixed inset-0 -z-10 overflow-hidden ${view ? "" : "invisible"}`}>
        <GlobeCanvas focus={view?.focus ?? null} onHeaderCovered={setHeaderCovered} />
      </div>
      <HeaderCovered value={headerCovered}>{children}</HeaderCovered>
    </SetGlobeView>
  );
}

export function FadeInWhenClear({ children }: { children: React.ReactNode }) {
  const covered = useHeaderCovered();

  return (
    <div
      inert={covered}
      className={`flex w-full justify-center transition-opacity duration-1000 motion-reduce:transition-none ${covered ? "opacity-0" : ""}`}
    >
      {children}
    </div>
  );
}

export function Globe({ name, lat, lon }: { name?: string; lat?: number; lon?: number }) {
  const setView = useContext(SetGlobeView);

  useEffect(() => {
    setView({ focus: name !== undefined && lat !== undefined && lon !== undefined ? { name, lat, lon } : null });
    return () => setView(null);
  }, [setView, name, lat, lon]);

  return null;
}
