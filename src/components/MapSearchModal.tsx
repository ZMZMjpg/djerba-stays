"use client";

import { useState, useCallback, useEffect } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import { X, LocateFixed, MapPin } from "lucide-react";

const LeafletMap = dynamic(() => import("./LeafletRadiusMap"), { ssr: false });

const DJERBA_CENTER: [number, number] = [33.8076, 10.8451];

export default function MapSearchModal({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const [center, setCenter] = useState<[number, number]>(DJERBA_CENTER);
  const [radiusKm, setRadiusKm] = useState(10);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, []);

  const handlePick = useCallback((lat: number, lng: number) => {
    setCenter([lat, lng]);
  }, []);

  function useMyLocation() {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition((position) => {
      setCenter([position.coords.latitude, position.coords.longitude]);
    });
  }

  function apply() {
    const params = new URLSearchParams();
    params.set("lat", center[0].toString());
    params.set("lng", center[1].toString());
    params.set("radius", radiusKm.toString());
    router.push("/stays?" + params.toString());
    onClose();
  }

  if (!mounted) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex animate-fade-in items-center justify-center bg-ink/60 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="flex max-h-[90vh] w-full max-w-2xl animate-scale-in flex-col overflow-hidden rounded-xl bg-cream shadow-float"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-ink/[0.07] px-5 py-4">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-ink/35">Search the island</p>
            <p className="mt-1 font-serif text-lg text-ink">Search on map</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close map search"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-ink/10 text-ink/50 transition-colors hover:border-ink/25 hover:text-ink"
          >
            <X size={17} />
          </button>
        </div>

        <div className="h-[320px] w-full md:h-[380px]">
          <LeafletMap center={center} radiusKm={radiusKm} onPick={handlePick} />
        </div>

        <div className="space-y-4 overflow-y-auto px-5 py-5">
          <p className="flex items-start gap-2 text-[12.5px] leading-relaxed text-ink/55">
            <MapPin size={14} className="mt-0.5 shrink-0 text-djerba/60" />
            Click anywhere on the map to set your search area, or use your current location.
          </p>

          <button
            type="button"
            onClick={useMyLocation}
            className="inline-flex items-center gap-2 text-[12px] font-semibold text-ocean transition-colors hover:text-ocean-dark"
          >
            <LocateFixed size={14} />
            Use my current location
          </button>

          <div>
            <div className="flex items-center justify-between text-[12px] text-ink/60">
              <span className="font-semibold uppercase tracking-[0.14em] text-ink/40">Radius</span>
              <span className="font-medium text-ink">{radiusKm} km</span>
            </div>
            <input
              type="range"
              min={1}
              max={50}
              value={radiusKm}
              onChange={(e) => setRadiusKm(Number(e.target.value))}
              aria-label="Search radius in kilometres"
              className="mt-2 w-full accent-ocean"
            />
          </div>

          <button
            type="button"
            onClick={apply}
            className="w-full rounded-md bg-ocean px-6 py-3.5 text-[12px] font-semibold uppercase tracking-[0.14em] text-cream transition-colors duration-300 hover:bg-ocean-dark"
          >
            Search this area
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
