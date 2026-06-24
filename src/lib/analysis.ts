import { GBIFOccurrence, AnalysisResponse, TaxonomyGroupCount } from "../types";

/**
 * Calculates the Haversine distance in kilometers between two sets of coordinates.
 */
export function calculateDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371; // Earth's radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

/**
 * Analyzes raw occurrence records from GBIF to calculate gaps and coverage scores.
 */
export function analyzeGBIFData(
  occurrences: GBIFOccurrence[],
  centerLat: number,
  centerLon: number,
  radius: number,
  lang: "id" | "en" = "id"
): AnalysisResponse {
  // 1. Filter occurrences inside the circular radius
  const filtered = occurrences.filter((occ) => {
    if (typeof occ.decimalLatitude !== "number" || typeof occ.decimalLongitude !== "number") {
      return false;
    }
    const distance = calculateDistance(
      centerLat,
      centerLon,
      occ.decimalLatitude,
      occ.decimalLongitude
    );
    return distance <= radius;
  });

  const totalCount = filtered.length;

  // 2. Classify / group in taxonomy
  // Group by: class (preferred), fallback: order or family, or kingdom, or 'Other'
  const taxonomy: TaxonomyGroupCount = {};

  filtered.forEach((occ) => {
    let group = "Unknown";
    if (occ.class) {
      group = occ.class;
    } else if (occ.order) {
      group = occ.order;
    } else if (occ.family) {
      group = occ.family;
    } else if (occ.kingdom) {
      group = occ.kingdom;
    }
    taxonomy[group] = (taxonomy[group] || 0) + 1;
  });

  // Calculate Scores
  const uniqueGroups = Object.keys(taxonomy).filter(g => g !== "Unknown").length;
  // diversityScore = uniqueTaxonomicGroups / 10
  const diversityScore = Math.min(uniqueGroups / 10, 1);
  // densityScore = log(totalOccurrences + 1) / 10
  const densityScore = Math.min(Math.log(totalCount + 1) / 10, 1);
  
  // Final coverage score
  const coverageScore = Math.min((diversityScore * 0.5 + densityScore * 0.5), 1);

  // Define major taxonomic lines to look for gaps
  // Even if a class is entirely missing (0 count), we want to flag it as a gap!
  const majorGroupMap: { [key: string]: { label: string; keywords: string[]; rec: string } } = {
    Insecta: {
      label: lang === "en" ? "Insects (Insecta)" : "Serangga (Insecta)",
      keywords: ["insecta"],
      rec: lang === "en"
        ? "Invertebrate representation is extremely low. We suggest entomological observations using sweep nets, pitfall traps, or night light sheets to document insect diversity."
        : "Representasi invertebrata sangat rendah. Kami menyarankan observasi entomologis menggunakan jaring sapu (sweep nets), perangkap sumuran (pitfall traps), atau lembaran lampu malam untuk mendokumentasikan keanekaragaman serangga."
    },
    Aves: {
      label: lang === "en" ? "Birds (Aves)" : "Burung (Aves)",
      keywords: ["aves"],
      rec: lang === "en"
        ? "Ornithological records are inadequate in this area. We suggest systematic point count surveys and dawn/dusk acoustic recording to document avifauna presence."
        : "Catatan ornitologi belum memadai di area ini. Kami menganjurkan survei titik hitung sistematis serta perekaman suara akustik fajar/senja untuk mencatat kehadiran avifauna."
    },
    Mammalia: {
      label: lang === "en" ? "Mammals (Mammalia)" : "Mamalia (Mammalia)",
      keywords: ["mammalia"],
      rec: lang === "en"
        ? "Mammalian records are extremely scarce. Consider deploying camera traps, tracks searching, or acoustic bat detectors."
        : "Bukti keberadaan mamalia sangat minim. Pertimbangkan pemasangan kamera jebak (camera traps), pencarian jejak fisik, atau pemasangan perekam ultrasonik kelelawar."
    },
    Amphibia: {
      label: lang === "en" ? "Amphibians (Amphibia)" : "Amfibi (Amphibia)",
      keywords: ["amphibia"],
      rec: lang === "en"
        ? "Amphibian herpetological records are almost non-existent. Conduct nocturnal stream transects and acoustic searches during or immediately after rainfall."
        : "Arsip herpetologi amfibi hampir tidak ada. Lakukan pencarian aliran sungai malam hari dan pengamatan akustik selama atau segera setelah turun hujan."
    },
    Reptilia: {
      label: lang === "en" ? "Reptiles (Reptilia)" : "Reptil (Reptilia)",
      keywords: ["reptilia"],
      rec: lang === "en"
        ? "Reptilian records are very scarce. Guided searches under rocks, logs, or basking spots during morning hours are highly recommended."
        : "Catatan reptil sangat jarang. Disarankan melakukan pencarian di balik tumpukan batu, kayu lapuk, atau titik terbuka pada pagi hari saat reptil aktif berjemur."
    },
    Fungi: {
      label: lang === "en" ? "Fungi" : "Jamur/Fungi",
      keywords: ["fungi", "agaricomycetes", "lecanoromycetes", "pezizomycetes"],
      rec: lang === "en"
        ? "Mycological/fungal records are extremely sparse. We recommend soil eDNA analysis or opportunistic macrofungi surveys during wet seasons."
        : "Catatan jamur/mikologi sangat minim. Kami merekomendasikan analisis eDNA tanah atau survei makrofungi oportunistik selama musim penghujan."
    },
    Plantae: {
      label: lang === "en" ? "Plants (Plantae)" : "Tumbuhan (Plantae)",
      keywords: ["plantae", "magnoliopsida", "liliopsida", "pinopsida", "polypodiopsida"],
      rec: lang === "en"
        ? "Botanical survey density is low. Designing visual vegetation plots across soil types is highly encouraged to identify herbaceous and woody flora."
        : "Kepadatan survei botani rendah. Dianjurkan pembuatan plot vegetasi visual pada berbagai tipe tanah untuk mengidentifikasi flora herba dan berkayu."
    }
  };

  // Find occurrences of major groups in our actual taxonomy
  const groupCounts: { [key: string]: number } = {};
  
  // Initialize counts
  Object.keys(majorGroupMap).forEach(key => {
    groupCounts[key] = 0;
  });

  // Accumulate counts based on group aliases or actual class occurrences
  filtered.forEach((occ) => {
    const kingdomUpper = (occ.kingdom || "").toLowerCase();
    const classUpper = (occ.class || "").toLowerCase();

    // Check Fungi
    if (kingdomUpper === "fungi" || majorGroupMap["Fungi"].keywords.includes(classUpper)) {
      groupCounts["Fungi"]++;
    }
    // Check Plants
    else if (kingdomUpper === "plantae" || majorGroupMap["Plantae"].keywords.includes(classUpper)) {
      groupCounts["Plantae"]++;
    }
    // Check others
    else {
      Object.keys(majorGroupMap).forEach((key) => {
        if (key !== "Fungi" && key !== "Plantae") {
          if (majorGroupMap[key].keywords.includes(classUpper)) {
            groupCounts[key]++;
          }
        }
      });
    }
  });

  const gaps: string[] = [];
  const recommendations: string[] = [];

  // Flag gaps and recommendations
  // 1. Check specified major groups
  Object.keys(majorGroupMap).forEach((key) => {
    const count = groupCounts[key];
    if (count < 5) {
      gaps.push(lang === "en" ? `${majorGroupMap[key].label} (${count} records)` : `${majorGroupMap[key].label} (${count} catatan)`);
      recommendations.push(majorGroupMap[key].rec);
    }
  });

  // 2. Check any other taxonomic group that has occurrences, but < 5
  Object.entries(taxonomy).forEach(([groupName, count]) => {
    // If it's already represented in majorGroupMap, we skip since we checked it above
    const isMajor = Object.entries(majorGroupMap).some(([key, config]) => {
      if (groupName.toLowerCase() === key.toLowerCase()) return true;
      return config.keywords.includes(groupName.toLowerCase());
    });

    if (!isMajor && count < 5 && groupName !== "Unknown") {
      gaps.push(lang === "en" ? `${groupName} (${count} records)` : `${groupName} (${count} catatan)`);
    }
  });

  // Fallback recommendation if everything is highly covered
  if (recommendations.length === 0) {
    recommendations.push(
      lang === "en"
        ? "This location shows outstanding biodiversity coverage across all major taxonomic groups! Continue regular monitoring."
        : "Lokasi ini menunjukkan cakupan keanekaragaman hayati yang luar biasa di semua tipe taksonomi utama! Teruskan monitoring berkala."
    );
  }

  return {
    lat: centerLat,
    lon: centerLon,
    radius,
    totalOccurrences: occurrences.length,
    filteredCount: totalCount,
    taxonomy,
    coverageScore,
    diversityScore,
    densityScore,
    gaps,
    recommendations,
    occurrences: filtered
  };
}
