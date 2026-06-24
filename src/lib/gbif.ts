import { GBIFSearchResponse } from "../types";

/**
 * Calculates a bounding box boundary (min/max coordinates)
 * around a lat/lon center point and a given radius in kilometers.
 */
export function getBoundingBox(
  lat: number,
  lon: number,
  radiusKm: number
): { latMin: number; latMax: number; lonMin: number; lonMax: number } {
  const kmPerLatDegree = 111.1;
  const deltaLat = radiusKm / kmPerLatDegree;
  
  let latMin = lat - deltaLat;
  let latMax = lat + deltaLat;

  // Cap latitude to valid ranges
  latMin = Math.max(-90, latMin);
  latMax = Math.min(90, latMax);

  // Compute longitude delta based on latitude cos
  const cosLat = Math.cos((lat * Math.PI) / 180);
  let deltaLon = 360; // fallback for poles
  
  if (Math.abs(cosLat) > 0.001) {
    deltaLon = radiusKm / (kmPerLatDegree * cosLat);
  }

  let lonMin = lon - deltaLon;
  let lonMax = lon + deltaLon;

  // If longitude range transcends global bounds, wrap or cap
  if (Math.abs(deltaLon) >= 180) {
    lonMin = -180;
    lonMax = 180;
  } else {
    // Standard wrapping/adjustment for simple bounding boxes
    if (lonMin < -180) lonMin = -180;
    if (lonMax > 180) lonMax = 180;
  }

  return {
    latMin: Number(latMin.toFixed(6)),
    latMax: Number(latMax.toFixed(6)),
    lonMin: Number(lonMin.toFixed(6)),
    lonMax: Number(lonMax.toFixed(6)),
  };
}

/**
 * Fetches occurrence records from GBIF API.
 */
export async function fetchGBIFOccurrences(
  lat: number,
  lon: number,
  radiusKm: number
): Promise<GBIFSearchResponse> {
  const { latMin, latMax, lonMin, lonMax } = getBoundingBox(lat, lon, radiusKm);

  // Construct search query
  const queryParams = new URLSearchParams({
    decimalLatitude: `${latMin},${latMax}`,
    decimalLongitude: `${lonMin},${lonMax}`,
    hasCoordinate: "true",
    limit: "300",
  });

  const url = `https://api.gbif.org/v1/occurrence/search?${queryParams.toString()}`;

  console.log(`[GBIF FETCH] Loading from URL: ${url}`);

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 6500); // 6.5s timeout guard

  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: {
        Accept: "application/json",
        "User-Agent": "GBIF-Gap-Explorer-Client/1.0",
      },
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      throw new Error(`GBIF API Error: ${response.status} ${response.statusText}`);
    }

    const data: GBIFSearchResponse = await response.json();
    return data;
  } catch (error: any) {
    clearTimeout(timeoutId);
    if (error.name === "AbortError") {
      throw new Error("GBIF API request timed out (service is slow or unresponsive)");
    }
    throw error;
  }
}
