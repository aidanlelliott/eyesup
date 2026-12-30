"use client";
import { Combobox } from "@base-ui/react/combobox";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { FaMapLocationDot } from "react-icons/fa6";
import { calculateNearestCity } from "../../lib/nearestCity"

export type City = { slug: string; name: string; country: string; lat: number; lon: number };

export function LocationPicker() {
  const router = useRouter();
  const [cities, setCities] = useState<City[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const request = useRef<Promise<City[]> | null>(null);

  function pushRouterWithC(c: City) {
    router.push(`/tonight/${c.slug}`);
  }

  function loadCities() {
    request.current ??= (async () => {
      setStatus("loading");
      try {
        const res = await fetch("/cities.json");
        if (!res.ok) throw new Error(`cities.json: ${res.status}`);
        const list: City[] = await res.json();
        setCities(list);
        setStatus("ready");
        return list;
      } catch {
        request.current = null;
        setStatus("error");
        return [];
      }
    })();
    return request.current;
  }

  function userLocation() {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(success, err)
    } else {
      alert("Geolocation is not supported by your browser")
    }

    async function success({ coords }: GeolocationPosition) {
      const list = await loadCities();
      let nearestCity: City | undefined = calculateNearestCity(list, [coords.latitude, coords.longitude]);

      if (nearestCity != undefined) {
        pushRouterWithC(nearestCity);
      } else {
        err();
      }
    }

    function err() {
      alert("Geolocation could not be determined")
    }
  }

  return (
    <Combobox.Root
      items={cities}
      limit={5}
      openOnInputClick={false}
      autoHighlight
      itemToStringLabel={(c: City) => c.name}
      itemToStringValue={(c: City) => c.slug}
      onValueChange={(c: City | null) => c && pushRouterWithC(c)}
    >
      <div className="relative w-full max-w-68 sm:max-w-sm">
      <Combobox.Input
        aria-label="Your city"
        onFocus={() => loadCities()}
        placeholder="where are you?"
        className="w-full border-b border-2 bg-transparent py-3 pr-10 text-search text-4 outline-none transition-colors placeholder:text-2-2 focus:border-3"
      />
      <button type="button" aria-label="Use my location" className="absolute -right-2 top-1/2 p-2 -translate-y-1/2" onClick={userLocation}>
        <FaMapLocationDot 
          aria-hidden
          className="h-5 w-5"
        />
      </button>
      </div>
      <Combobox.Portal>
        <Combobox.Positioner sideOffset={8}>
          <Combobox.Popup className="w-(--anchor-width) rounded bg-1 text-4 transition-opacity duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0">
            <Combobox.Empty className="px-3 py-2 text-3 empty:hidden">
              {status === "ready" ? "no city found" : status === "loading" ? "loading cities…" : "couldn't load cities"}
            </Combobox.Empty>
            <Combobox.List>
              {(c: City) => (
                <Combobox.Item key={c.slug} value={c} className="flex justify-between gap-4 px-3 py-2 data-highlighted:bg-2">
                  <span>{c.name}</span>
                  <span className="text-right text-3 in-data-highlighted:text-4">{c.country}</span>
                </Combobox.Item>
              )}
            </Combobox.List>
          </Combobox.Popup>
        </Combobox.Positioner>
      </Combobox.Portal>
    </Combobox.Root>
  );
}