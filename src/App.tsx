import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  MapPin, 
  Search, 
  Loader2, 
  BookOpen, 
  Info, 
  HelpCircle, 
  RefreshCw, 
  ArrowLeft, 
  Compass, 
  Sliders, 
  Sparkles,
  TreePine,
  Wind,
  Droplet
} from "lucide-react";
import Map from "./components/Map";
import CoverageCard from "./components/CoverageCard";
import TaxonomyChart from "./components/TaxonomyChart";
import GapList from "./components/GapList";
import RecommendationBox from "./components/RecommendationBox";
import DownloadPanel from "./components/DownloadPanel";
import { AnalysisResponse, GBIFOccurrence } from "./types";
import { Language, translations } from "./lib/i18n";

// Landmark preset coordinate structures for 1-click exploration (localized names and flavor texts)
const CORE_PRESETS = [
  {
    nameId: "Taman Nasional Komodo",
    nameEn: "Komodo National Park",
    descId: "Nusa Tenggara Timur, Indonesia",
    descEn: "East Nusa Tenggara, Indonesia",
    lat: -8.5420,
    lon: 119.4673,
    radius: 15,
    icon: TreePine,
    tag: "Terrestrial & Marine",
    flavorId: "Habitat spesies reptilia purba Komodo (Varanus komodoensis). Kawasan ini memiliki keunikan sabana tropis kering yang kaya satwa endemik.",
    flavorEn: "Habitat of the ancient Komodo dragon (Varanus komodoensis). The park has unique dry tropical savannah rich in endemic wildlife."
  },
  {
    nameId: "Kawasan Raja Ampat",
    nameEn: "Raja Ampat Marine",
    descId: "Papua Barat Daya, Indonesia",
    descEn: "Southwest Papua, Indonesia",
    lat: -0.2163,
    lon: 130.5000,
    radius: 20,
    icon: Droplet,
    tag: "Epic Marine Registry",
    flavorId: "Pusat segitiga terumbu karang dunia dengan tingkat keanekaragaman hayati laut tertinggi di bumi, merekam ribuan jenis ikan dan karang hias.",
    flavorEn: "The epicentre of the global coral triangle with the highest marine biodiversity on Earth, charting thousands of fish and coral species."
  },
  {
    nameId: "Hutan Hujan Amazon",
    nameEn: "Amazon Rainforest Basin",
    descId: "Cagar Biosfer Yasuni, Ekuador",
    descEn: "Yasuni Biosphere Reserve, Ecuador",
    lat: -1.0252,
    lon: -77.5622,
    radius: 12,
    icon: TreePine,
    tag: "High Diversity",
    flavorId: "Hutan hujan tropis Amazon dengan rekor keanekaragaman hayati raksasa, mencakup kepadatan spesies botani, burung, dan serangga.",
    flavorEn: "Amazonian tropical rainforest with massive biodiversity records, holding rich classes of botanical, avian, and insect populations."
  },
  {
    nameId: "Taman Nasional Serengeti",
    nameEn: "Serengeti National Park",
    descId: "Padang Rumput Serengeti, Tanzania",
    descEn: "Tanzania Grasslands Plains",
    lat: -2.1542,
    lon: 34.6853,
    radius: 15,
    icon: Wind,
    tag: "Megafauna Baseline",
    flavorId: "Sabana Afrika timur dengan perpindahan tahunan jutaan mamalia. Kaya akan catatan karnivora besar, namun minim survei herpetofauna.",
    flavorEn: "East African savannah famous for its annual migration of millions of mammals. Rich carnivore documentation but thin herpetofaunal surveys."
  }
];

export default function App() {
  // Global Language selection hook (default to Indonesian "id")
  const [lang, setLang] = useState<Language>("id");
  const t = translations[lang] || translations.id;

  // Primary coordinate & search state (Default to Komodo National Park, Indonesia - rich, stunning biodiversity baseline!)
  const [lat, setLat] = useState<number>(-8.5420);
  const [lon, setLon] = useState<number>(119.4673);
  const [radius, setRadius] = useState<number>(15);
  const [rawLatInput, setRawLatInput] = useState<string>("-8.5420");
  const [rawLonInput, setRawLonInput] = useState<string>("119.4673");

  // Geocoding states
  const [searchQuery, setSearchQuery] = useState<string>("Taman Nasional Komodo, Indonesia");
  const [geocodeResults, setGeocodeResults] = useState<any[]>([]);
  const [isSearchingGeocode, setIsSearchingGeocode] = useState<boolean>(false);
  const [showDropdown, setShowDropdown] = useState<boolean>(false);

  // API State
  const [analysisData, setAnalysisData] = useState<AnalysisResponse | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [apiError, setApiError] = useState<string | null>(null);

  // Synchronize raw strings on preset select or click
  const syncCoordInputs = (newLat: number, newLon: number) => {
    setLat(newLat);
    setLon(newLon);
    setRawLatInput(newLat.toFixed(5));
    setRawLonInput(newLon.toFixed(5));
  };

  // Perform API retrieval and analysis call
  const handleAnalyze = async (searchLat: number, searchLon: number, searchRad: number) => {
    setIsLoading(true);
    setApiError(null);
    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          lat: searchLat,
          lon: searchLon,
          radius: searchRad,
          lang, // pass selected language
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || (lang === "en" ? "An error occurred from the database service" : "Terjadi kesalahan dari layanan database"));
      }

      const data: AnalysisResponse = await response.json();
      setAnalysisData(data);
    } catch (err: any) {
      console.error("Analysis trigger failed:", err);
      setApiError(err.message || (lang === "en" ? "Failed to communicate with GBIF API. Please verify configuration." : "Gagal berkomunikasi dengan API GBIF. Harap verifikasi konfigurasi."));
    } finally {
      setIsLoading(false);
    }
  };

  // Run on mount or program lang change to populate the visual state immediately!
  useEffect(() => {
    handleAnalyze(lat, lon, radius);
  }, [lang]);

  // Geocoding Search: Text to Coordinates via Nominatim
  const handleSearchLocation = async (query: string) => {
    if (!query || query.trim().length === 0) return;
    setIsSearchingGeocode(true);
    setApiError(null);
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=5`,
        {
          headers: {
            "Accept-Language": lang === "en" ? "en" : "id"
          }
        }
      );
      if (response.ok) {
        const data = await response.json();
        setGeocodeResults(data);
        setShowDropdown(true);
        if (data.length === 0) {
          setApiError(lang === "en" ? "Location not found. Please try searching another keyword." : "Lokasi tidak ditemukan. Harap coba ketik kata kunci wilayah lain.");
        }
      } else {
        throw new Error(lang === "en" ? "Failed to retrieve coordinates." : "Gagal mengambil koordinat lokasi.");
      }
    } catch (e: any) {
      console.error("Geocoding failed", e);
      setApiError(e.message || (lang === "en" ? "Nominatim geocoding service is unresponsive." : "Sistem geocoding Nominatim tidak merespon."));
    } finally {
      setIsSearchingGeocode(false);
    }
  };

  // Reverse Geocoding: Coordinates to Name via Nominatim
  const handleReverseGeocode = async (newLat: number, newLon: number) => {
    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${newLat}&lon=${newLon}&zoom=12`, {
        headers: {
          "Accept-Language": lang === "en" ? "en" : "id"
        }
      });
      if (res.ok) {
        const data = await res.json();
        if (data && data.display_name) {
          setSearchQuery(data.display_name);
        } else {
          setSearchQuery(`${lang === "en" ? "Coordinates:" : "Koordinat:"} ${newLat.toFixed(4)}, ${newLon.toFixed(4)}`);
        }
      } else {
        setSearchQuery(`${lang === "en" ? "Coordinates:" : "Koordinat:"} ${newLat.toFixed(4)}, ${newLon.toFixed(4)}`);
      }
    } catch (e) {
      setSearchQuery(`${lang === "en" ? "Coordinates:" : "Koordinat:"} ${newLat.toFixed(4)}, ${newLon.toFixed(4)}`);
    }
  };

  // On coordinate maps click trigger
  const handleMapSelect = (newLat: number, newLon: number) => {
    syncCoordInputs(newLat, newLon);
    setSearchQuery(lang === "en" ? "Loading Location..." : "Memuat Lokasi...");
    setShowDropdown(false);
    handleAnalyze(newLat, newLon, radius);
    handleReverseGeocode(newLat, newLon);
  };

  // Left untouched for form event, but fully bound to Nominatim query
  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSearchLocation(searchQuery);
  };

  // Presets load shortcut
  const handlePresetSelect = (preset: typeof CORE_PRESETS[0]) => {
    syncCoordInputs(preset.lat, preset.lon);
    setRadius(preset.radius);
    const pName = lang === "en" ? preset.nameEn : preset.nameId;
    const pDesc = lang === "en" ? preset.descEn : preset.descId;
    setSearchQuery(`${pName}, ${pDesc}`);
    setShowDropdown(false);
    handleAnalyze(preset.lat, preset.lon, preset.radius);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans flex flex-col selection:bg-blue-100 selection:text-blue-900 h-screen overflow-hidden">
      
      {/* Interactive Unified Header */}
      <header className="bg-white border-b border-slate-200 px-6 py-3 flex items-center justify-between flex-shrink-0 z-10 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="bg-blue-600 text-white p-2 rounded-lg flex items-center justify-center shadow-sm">
            <Compass className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-display font-extrabold text-slate-900 text-base md:text-lg leading-tight tracking-tight">
                {t.title}
              </h1>
              <span className="hidden sm:inline-block px-2 py-0.5 bg-blue-50 text-blue-700 text-[10px] font-bold uppercase tracking-wider rounded-md border border-blue-100">
                Decision Support
              </span>
            </div>
            <p className="text-[11px] text-slate-500 font-sans">
              {t.subtitle}
            </p>
          </div>
        </div>

        {/* Global info, language togglers, and stats overlay */}
        <div className="flex items-center gap-4 text-xs font-mono text-slate-500">
          
          {/* Pristine English / Indonesian selector badging */}
          <div className="flex items-center bg-slate-100 p-0.5 rounded-lg border border-slate-200">
            <button
              onClick={() => setLang("en")}
              type="button"
              className={`px-2.5 py-1 rounded-md text-[10px] font-bold uppercase transition-all tracking-wider cursor-pointer ${
                lang === "en"
                  ? "bg-white text-blue-600 shadow-sm border border-slate-200/50"
                  : "text-slate-400 hover:text-slate-600"
              }`}
            >
              EN
            </button>
            <button
              onClick={() => setLang("id")}
              type="button"
              className={`px-2.5 py-1 rounded-md text-[10px] font-bold uppercase transition-all tracking-wider cursor-pointer ${
                lang === "id"
                  ? "bg-white text-blue-600 shadow-sm border border-slate-200/50"
                  : "text-slate-400 hover:text-slate-600"
              }`}
            >
              ID
            </button>
          </div>

          <div className="hidden md:flex items-center gap-1.5 bg-slate-50 border border-slate-100 px-3 py-1.5 rounded-lg">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span>{t.connected}</span>
          </div>
        </div>
      </header>

      {/* Main interactive screen workspace divided 70% Map & 30% Panel */}
      <div className="flex-1 flex flex-col md:flex-row overflow-hidden relative">
        
        {/* LEFT COMPONENT: 70% Map view (Front, clear, clickable) */}
        <main className="flex-1 h-[45vh] md:h-full relative bg-slate-100 order-1 md:order-1">
          <Map
            lat={lat}
            lon={lon}
            radius={radius}
            onSelectLocation={handleMapSelect}
            occurrences={analysisData?.occurrences || []}
          />
        </main>

        {/* RIGHT COMPONENT: 30% Sidebar analyzer panel */}
        <aside className="w-full md:w-[380px] lg:w-[460px] md:border-r border-t md:border-t-0 border-slate-200 bg-slate-50 flex flex-col overflow-y-auto px-4 py-6 gap-6 flex-shrink-0 h-[55vh] md:h-full relative order-2 md:order-1 shadow-inner">
          
          {/* Quick presets row selector for non-technical users */}
          <div className="bg-white rounded-lg p-3 border border-slate-100 shadow-xs flex flex-col gap-2">
            <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-slate-400 flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-blue-500" />
              {t.presetTitle}
            </span>
            <div className="grid grid-cols-2 gap-2">
              {CORE_PRESETS.map((preset) => {
                const isSelected = Math.abs(preset.lat - lat) < 0.05 && Math.abs(preset.lon - lon) < 0.05;
                const presetName = lang === "en" ? preset.nameEn : preset.nameId;
                const presetDesc = lang === "en" ? preset.descEn : preset.descId;
                return (
                  <button
                    key={preset.nameEn}
                    onClick={() => handlePresetSelect(preset)}
                    className={`text-left p-2 rounded-lg border text-xs transition-all pointer-events-auto cursor-pointer ${
                      isSelected
                        ? "bg-blue-50/65 border-blue-400 text-blue-900 font-medium"
                        : "bg-slate-50/50 hover:bg-slate-50 border-slate-200/60 text-slate-700"
                    }`}
                  >
                    <div className="font-semibold truncate text-[11px]">{presetName}</div>
                    <div className="text-[10px] text-slate-400 truncate mt-0.5">{presetDesc}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Configuration form widget */}
          <div className="bg-white rounded-xl border border-slate-200/80 p-4 shadow-sm flex flex-col gap-3">
            <h3 className="font-display font-semibold text-xs uppercase tracking-wider text-slate-800 flex items-center gap-1.5">
              <Sliders className="w-3.5 h-3.5 text-slate-500" />
              {t.customAreaTitle}
            </h3>
            
            <form onSubmit={handleManualSubmit} className="flex flex-col gap-3.5 relative">
              {/* Main Geocoding input bar */}
              <div className="flex flex-col gap-1 relative">
                <span className="text-[9px] font-mono font-bold uppercase tracking-wider text-slate-400">
                  {lang === "en" ? "Location Name / Region" : "Nama Lokasi / Wilayah"}
                </span>
                <div className="relative flex items-center">
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setShowDropdown(false);
                    }}
                    placeholder={t.locationPlaceholder}
                    className="w-full bg-slate-50 border border-slate-200/80 rounded-md pl-2.5 pr-10 py-1.5 text-xs text-slate-800 focus:border-blue-500 focus:bg-white focus:outline-none transition-colors"
                  />
                  <button
                    type="submit"
                    className="absolute right-1 text-slate-400 hover:text-blue-600 p-1 cursor-pointer"
                    title={t.searchBtnTitle}
                  >
                    {isSearchingGeocode ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-500" />
                    ) : (
                      <Search className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>

                {/* Autocomplete interactive Nominatim Dropdown */}
                {showDropdown && geocodeResults.length > 0 && (
                  <div className="absolute top-[100%] left-0 right-0 mt-1 bg-white border border-slate-200 rounded-lg shadow-lg z-50 max-h-52 overflow-y-auto">
                    {geocodeResults.map((result) => (
                      <button
                        key={result.place_id}
                        type="button"
                        className="w-full text-left px-3 py-2 text-[11px] text-slate-700 hover:bg-blue-50/70 hover:text-blue-900 border-b border-secondary-100 last:border-b-0 transition-colors line-clamp-2 cursor-pointer"
                        onClick={() => {
                          const parsedLat = parseFloat(result.lat);
                          const parsedLon = parseFloat(result.lon);
                          setSearchQuery(result.display_name);
                          syncCoordInputs(parsedLat, parsedLon);
                          handleAnalyze(parsedLat, parsedLon, radius);
                          setShowDropdown(false);
                        }}
                      >
                        {result.display_name}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Readonly current coordinates status overlay */}
              <div className="flex justify-between items-center bg-slate-50/80 rounded-md px-2.5 py-1 text-[10px] font-mono text-slate-500 border border-slate-100">
                <span>{t.latLabel}: {lat.toFixed(5)}°</span>
                <span>{t.lonLabel}: {lon.toFixed(5)}°</span>
              </div>

              {/* Radius custom Slider */}
              <div className="flex flex-col gap-1">
                <div className="flex justify-between text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400">
                  <span>{t.radiusLabel}</span>
                  <span className="text-blue-700 bg-blue-50 px-2 py-0.5 rounded text-[10px]">
                    {radius} km
                  </span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="50"
                  value={radius}
                  onChange={(e) => setRadius(parseInt(e.target.value))}
                  onMouseUp={() => handleAnalyze(lat, lon, radius)}
                  onTouchEnd={() => handleAnalyze(lat, lon, radius)}
                  className="w-full accent-blue-600 h-1 bg-slate-100 rounded-lg cursor-pointer mt-1"
                />
              </div>

            </form>
          </div>

          {/* Results dashboard viewport */}
          <div className="flex flex-col gap-5 relative min-h-[300px]">
            
            {/* Loading Cover */}
            {isLoading && (
              <div className="absolute inset-0 bg-slate-50/90 backdrop-blur-xs z-50 flex flex-col items-center justify-center p-6 text-center gap-3">
                <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
                <div className="flex flex-col gap-1">
                  <h4 className="font-display font-bold text-slate-800 text-sm">{t.loadingTitle}</h4>
                  <p className="text-[11px] text-slate-400 max-w-xs font-sans">
                    {t.loadingDesc(radius)}
                  </p>
                </div>
              </div>
            )}

            {/* Error Indicator */}
            {apiError && (
              <div className="bg-red-50 text-red-800 rounded-xl p-4 border border-red-100 font-sans flex flex-col gap-2">
                <span className="font-bold text-xs uppercase tracking-wide text-red-700 flex items-center gap-1.5">
                  {t.apiErrorTitle}
                </span>
                <p className="text-[11px] leading-relaxed text-red-600">
                  {apiError}
                </p>
                <button
                  type="button"
                  onClick={() => handleAnalyze(lat, lon, radius)}
                  className="mt-1 text-[11px] text-red-800 font-semibold underline hover:text-red-950 text-left cursor-pointer"
                >
                  {t.apiErrorRetry}
                </button>
              </div>
            )}

            {/* Structured Results Panel output */}
            {analysisData ? (
              <div className="flex flex-col gap-6">
                
                {/* Active statistics header */}
                <div className="bg-blue-50/30 border border-blue-100/50 rounded-lg p-3 text-xs flex justify-between items-center font-mono text-slate-700">
                  <div className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-blue-600" />
                    <span>{t.selectedStatus(lat, lon, analysisData.filteredCount)}</span>
                  </div>
                  <span className="bg-white px-2 py-0.5 rounded border border-slate-200/50 font-bold">
                    {analysisData.filteredCount} {t.dataCountSuffix}
                  </span>
                </div>

                {/* Score gauge card */}
                <CoverageCard
                  score={analysisData.coverageScore}
                  diversityScore={analysisData.diversityScore}
                  densityScore={analysisData.densityScore}
                  lang={lang}
                />

                {/* Taxonomic metrics distribution chart */}
                <TaxonomyChart
                  taxonomy={analysisData.taxonomy}
                  totalFiltered={analysisData.filteredCount}
                  lang={lang}
                />

                {/* Data vacuum / Gaps List finder */}
                <GapList gaps={analysisData.gaps} lang={lang} />

                {/* Recommendations and survey instructions */}
                <RecommendationBox recommendations={analysisData.recommendations} lang={lang} />

                {/* Download and report generation panel */}
                <DownloadPanel
                  analysisData={analysisData}
                  lat={lat}
                  lon={lon}
                  radius={radius}
                  lang={lang}
                />

                {/* Footnote */}
                <div className="text-[10px] text-slate-400 text-center font-mono leading-relaxed mt-2">
                  {t.footnote}
                </div>
              </div>
            ) : (
              !isLoading && (
                <div className="flex flex-col items-center justify-center p-8 text-center gap-3">
                  <Compass className="w-8 h-8 text-slate-300 animate-pulse" />
                  <div>
                    <h4 className="font-display font-semibold text-slate-700 text-xs uppercase tracking-wide">
                      {t.clickMapPromptTitle}
                    </h4>
                    <p className="text-[11px] text-slate-400 leading-relaxed font-sans max-w-xs mt-1">
                      {t.clickMapPromptDesc}
                    </p>
                  </div>
                </div>
              )
            )}
          </div>
        </aside>

      </div>
    </div>
  );
}
