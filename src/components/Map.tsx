import { useEffect, useRef } from "react";
import L from "leaflet";

interface MapProps {
  lat: number;
  lon: number;
  radius: number; // in km
  onSelectLocation: (lat: number, lon: number) => void;
  occurrences: Array<{ decimalLatitude?: number; decimalLongitude?: number; scientificName: string; class?: string }>;
}

export default function Map({ lat, lon, radius, onSelectLocation, occurrences }: MapProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);
  const circleRef = useRef<L.Circle | null>(null);
  const occurrenceMarkersRef = useRef<L.CircleMarker[]>([]);

  // 1. Initialize map on mount
  useEffect(() => {
    if (!mapContainerRef.current) return;

    // Fix default marker icon issues in Leaflet by using stable CDN resources
    delete (L.Icon.Default.prototype as any)._getIconUrl;
    L.Icon.Default.mergeOptions({
      iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
      iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
      shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
    });

    // Create Leaflet map
    const map = L.map(mapContainerRef.current, {
      center: [lat, lon],
      zoom: 11,
      zoomControl: false, // Position custom below
    });

    L.control.zoom({ position: "bottomright" }).addTo(map);

    // Modern styled high-contrast minimalist tile layer
    // CartoDB Positron is extremely polished and fits scientific white layouts
    L.tileLayer("https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png", {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
      subdomains: "abcd",
      maxZoom: 20,
    }).addTo(map);

    mapRef.current = map;

    // Define click handler on map
    map.on("click", (e: L.LeafletMouseEvent) => {
      onSelectLocation(e.latlng.lat, e.latlng.lng);
    });

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []); // Run once on load

  // 2. Synchronize center, radius circle, and center marker
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const latLng = L.latLng(lat, lon);

    // Relocate map view smoothly if center changed significantly
    if (!map.getBounds().contains(latLng)) {
      map.setView(latLng, map.getZoom(), { animate: true });
    }

    // A. Center marker setup
    if (markerRef.current) {
      markerRef.current.setLatLng(latLng);
    } else {
      // Define polished custom SVG pin icon
      const customIcon = L.divIcon({
        html: `
          <div class="relative flex items-center justify-center">
            <div class="absolute w-8 h-8 bg-blue-500/25 rounded-full animate-ping"></div>
            <div class="relative bg-blue-600 text-white rounded-full p-2 shadow-md border border-white flex items-center justify-center w-9 h-9">
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-crosshair"><circle cx="12" cy="12" r="10"/><line x1="22" y1="12" x2="18" y2="12"/><line x1="6" y1="12" x2="2" y2="12"/><line x1="12" y1="6" x2="12" y2="2"/><line x1="12" y1="22" x2="12" y2="18"/></svg>
            </div>
          </div>`,
        className: "custom-center-pin",
        iconSize: [36, 36],
        iconAnchor: [18, 18],
      });

      markerRef.current = L.marker(latLng, { icon: customIcon }).addTo(map);
    }

    // B. Search radius circle setup
    if (circleRef.current) {
      circleRef.current.setLatLng(latLng);
      circleRef.current.setRadius(radius * 1000); // km to meters
    } else {
      circleRef.current = L.circle(latLng, {
        radius: radius * 1000,
        color: "#2563eb",
        weight: 1.5,
        fillColor: "#3b82f6",
        fillOpacity: 0.1,
        dashArray: "4 4",
      }).addTo(map);
    }
  }, [lat, lon, radius]);

  // 3. Mark individual coordinates for biological occurrences
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    // Remove existing markers
    occurrenceMarkersRef.current.forEach((marker) => marker.remove());
    occurrenceMarkersRef.current = [];

    // Draw little points for occurrences
    const maxMarkersToShow = 150; // Performance shield
    const subset = occurrences.slice(0, maxMarkersToShow);

    subset.forEach((occ) => {
      if (typeof occ.decimalLatitude !== "number" || typeof occ.decimalLongitude !== "number") return;

      const occurrenceMarker = L.circleMarker([occ.decimalLatitude, occ.decimalLongitude], {
        radius: 4,
        fillColor: "#3b82f6",
        color: "#ffffff",
        weight: 1,
        opacity: 0.8,
        fillOpacity: 0.8,
      });

      // Bind simple popup
      occurrenceMarker.bindPopup(`
        <div class="text-xs">
          <p class="font-bold text-gray-800 italic">${occ.scientificName || "Unnamed species"}</p>
          <span class="inline-block mt-1 px-1.5 py-0.5 rounded text-[10px] uppercase tracking-wider font-semibold font-mono bg-slate-100 text-slate-700">
            ${occ.class || "Unknown Class"}
          </span>
        </div>
      `, {
        closeButton: false,
        offset: [0, -2],
      });

      occurrenceMarker.addTo(map);
      occurrenceMarkersRef.current.push(occurrenceMarker);
    });
  }, [occurrences]);

  return (
    <div className="relative w-full h-full rounded-xl overflow-hidden border border-slate-100 shadow-sm" id="map-frame">
      {/* Search HUD Overlay */}
      <div className="absolute top-4 left-4 z-10 bg-white/95 backdrop-blur-md px-3 py-2 rounded-lg border border-slate-100 shadow-sm text-xs text-slate-600 font-sans flex items-center gap-2 pointer-events-none">
        <span className="w-2 h-2 rounded-full bg-blue-600 animate-pulse"></span>
        <span className="font-medium text-slate-700">Lat: {lat.toFixed(5)}</span>
        <span className="text-slate-300">|</span>
        <span className="font-medium text-slate-700">Lon: {lon.toFixed(5)}</span>
        <span className="text-slate-300">|</span>
        <span className="font-medium text-slate-700">Radius: {radius} km</span>
      </div>

      {/* Map Tile Canvas */}
      <div ref={mapContainerRef} className="w-full h-full z-0" />

      {/* Instructions Prompt */}
      <div className="absolute bottom-4 left-4 z-10 bg-white/95 backdrop-blur-md px-3 py-2 rounded-lg border border-slate-100 shadow-sm text-xs text-slate-500 font-sans pointer-events-none">
        Klik di mana saja pada peta untuk menganalisis kesenjangan data
      </div>
    </div>
  );
}
