export interface Station {
  stationuuid: string;
  name: string;
  url: string;
  url_resolved: string;
  homepage: string;
  favicon: string;
  tags: string;
  country: string;
  countrycode: string;
  state: string;
  language: string;
  votes: number;
  codec: string;
  bitrate: number;
  geo_lat: number | null;
  geo_long: number | null;
}

const BASE_URL = "https://de1.api.radio-browser.info/json";

function normalizeStations(data: Station[]): Station[] {
  return data
    .filter((station) => station.geo_lat !== null && station.geo_long !== null)
    .filter((station) => station.url_resolved && station.name)
    .sort((a, b) => (b.votes ?? 0) - (a.votes ?? 0));
}

export async function getTopStations(limit = 500): Promise<Station[]> {
  try {
    const response = await fetch(`${BASE_URL}/stations/topclick/${limit}`);
    if (!response.ok) throw new Error("Failed to fetch stations");
    const data = await response.json();
    return normalizeStations(data);
  } catch (error) {
    console.error("Error fetching top stations:", error);
    return [];
  }
}

export async function searchStations(query: string, limit = 100): Promise<Station[]> {
  const trimmedQuery = query.trim();
  if (!trimmedQuery) {
    return getTopStations(limit);
  }

  try {
    const params = new URLSearchParams({
      name: trimmedQuery,
      country: trimmedQuery,
      tag: trimmedQuery,
      language: trimmedQuery,
      hidebroken: "true",
      order: "votes",
      reverse: "true",
      limit: limit.toString(),
    });

    const response = await fetch(`${BASE_URL}/stations/search?${params.toString()}`);
    if (!response.ok) throw new Error("Failed to search stations");
    const data = await response.json();
    return normalizeStations(data);
  } catch (error) {
    console.error("Error searching stations:", error);
    return [];
  }
}

export async function getStationsByBox(
  minLat: number,
  minLng: number,
  maxLat: number,
  maxLng: number,
  limit = 500
): Promise<Station[]> {
  try {
    const params = new URLSearchParams({
      latMin: minLat.toString(),
      latMax: maxLat.toString(),
      longMin: minLng.toString(),
      longMax: maxLng.toString(),
      limit: limit.toString(),
      hidebroken: "true",
      order: "votes",
      reverse: "true",
    });

    const response = await fetch(`${BASE_URL}/stations/search?${params.toString()}`);
    if (!response.ok) throw new Error("Failed to fetch stations by box");
    const data = await response.json();
    return normalizeStations(data);
  } catch (error) {
    console.error("Error fetching stations by box:", error);
    return [];
  }
}
