export interface GBIFOccurrence {
  key: number;
  scientificName: string;
  kingdom?: string;
  phylum?: string;
  class?: string;
  order?: string;
  family?: string;
  genus?: string;
  species?: string;
  decimalLatitude?: number;
  decimalLongitude?: number;
  eventDate?: string;
  basisOfRecord?: string;
  media?: Array<{ type: string; format: string; identifier: string }>;
}

export interface GBIFSearchResponse {
  offset: number;
  limit: number;
  endOfRecords: boolean;
  count: number;
  results: GBIFOccurrence[];
}

export interface AnalysisPayload {
  lat: number;
  lon: number;
  radius: number; // in km
}

export interface TaxonomyGroupCount {
  [groupName: string]: number;
}

export interface AnalysisResponse {
  lat: number;
  lon: number;
  radius: number;
  totalOccurrences: number;
  filteredCount: number;
  taxonomy: TaxonomyGroupCount;
  coverageScore: number; // 0 to 1
  diversityScore: number; // 0 to 1
  densityScore: number; // 0 to 1
  gaps: string[];
  recommendations: string[];
  occurrences: GBIFOccurrence[];
}
