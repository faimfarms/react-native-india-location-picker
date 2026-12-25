import { normalizeState } from './states';

export type Coords = { lat: number; lng: number };

export type IndiaLocation = {
  /** Venue, landmark, street or town name. */
  place: string;
  /** Neighbourhood or locality. */
  area: string;
  city: string;
  /** District. In parts of India the map data gives the sub-district (tehsil or taluk) here instead. */
  district: string;
  state: string;
  /** Six-digit PIN code, or '' when the map data doesn't have one. */
  pincode: string;
  lat: number | null;
  lng: number | null;
};

export type PlaceResult = IndiaLocation & { id: string; title: string; subtitle: string; street: string };

export type GeocodeOptions = {
  /** Your own Photon server. Defaults to komoot's public one, which is for light use only. */
  baseUrl?: string;
  signal?: AbortSignal;
};

export type SearchOptions = GeocodeOptions & {
  /** Rank results close to this point higher. */
  near?: Coords | null;
  /** Most results to return. Default 8. */
  limit?: number;
};

export const EMPTY_LOCATION: IndiaLocation = { place: '', area: '', city: '', district: '', state: '', pincode: '', lat: null, lng: null };

export const DEFAULT_BASE_URL = 'https://photon.komoot.io';

/** West, south, east, north. A rough box: results outside India are dropped by country code. */
const INDIA_BBOX = '68.1,6.4,97.5,37.1';

type PhotonFeature = {
  geometry?: { coordinates?: number[] };
  properties?: Record<string, unknown>;
};

const text = (v: unknown) => (typeof v === 'string' ? v.trim() : '');
/** "560 038" → "560038". Anything that isn't a valid PIN code becomes ''. */
const toPincode = (v: string) => {
  const digits = v.replace(/\s+/g, '');
  return /^[1-9]\d{5}$/.test(digits) ? digits : '';
};
/** "Leh district" → "Leh", "Puducherry Taluk" → "Puducherry". */
const cleanDistrict = (v: string) => v.replace(/\s+(district|taluk|taluka|tehsil|tahsil)$/i, '');
/** "Bhubaneswar Municipal Corporation" → "Bhubaneswar". */
const cleanCity = (v: string) => v.replace(/\s+(municipal corporation|\(m\.?\s?corp\.?\))$/i, '');
const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : null);

function toPlace(feature: PhotonFeature, index: number): PlaceResult | null {
  const p = feature.properties ?? {};
  if (text(p.countrycode).toUpperCase() !== 'IN') return null;

  const street = [text(p.housenumber), text(p.street)].filter(Boolean).join(' ');
  const title = text(p.name) || street;
  if (!title) return null;

  const type = text(p.type);
  const stateName = text(p.state) || (type === 'state' ? title : '');
  if (!stateName) return null; // Too vague to be an address.
  const state = normalizeState(stateName) ?? stateName;
  const district = cleanCity(cleanDistrict(text(p.county) || (type === 'county' ? title : '')));
  const city = cleanCity(text(p.city)) || (type === 'city' ? title : '') || (type === 'state' ? '' : district);
  const localArea = text(p.district) || text(p.locality) || (type === 'district' ? title : '');
  const area = localArea === city ? '' : localArea;

  const subtitle = [street, area, city, state].filter((v, i, all) => v && v !== title && all.indexOf(v) === i).join(', ');

  return {
    id: `${text(p.osm_type)}${p.osm_id ?? ''}-${index}`,
    title,
    subtitle,
    street,
    place: title,
    area,
    city,
    district,
    state,
    pincode: toPincode(text(p.postcode)),
    lat: num(feature.geometry?.coordinates?.[1]),
    lng: num(feature.geometry?.coordinates?.[0]),
  };
}

function toPlaces(json: unknown): PlaceResult[] {
  const features = (json as { features?: PhotonFeature[] } | null)?.features;
  if (!Array.isArray(features)) return [];
  // The map often has the same place twice. Keep its position in the list, but prefer the copy with a PIN code.
  const unique = new Map<string, PlaceResult>();
  for (const place of features.map(toPlace)) {
    if (!place) continue;
    const key = `${place.title}|${place.subtitle}`;
    const kept = unique.get(key);
    if (!kept || (!kept.pincode && place.pincode)) unique.set(key, place);
  }
  return [...unique.values()];
}

// Built by hand: React Native's own URLSearchParams has been incomplete in some versions.
const query = (params: Record<string, string | number>) =>
  Object.entries(params)
    .map(([k, v]) => `${k}=${encodeURIComponent(String(v))}`)
    .join('&');

async function request(path: string, params: Record<string, string | number>, options: GeocodeOptions): Promise<PlaceResult[]> {
  const base = (options.baseUrl ?? DEFAULT_BASE_URL).replace(/\/+$/, '');
  const res = await fetch(`${base}${path}?${query(params)}`, { signal: options.signal });
  if (!res.ok) throw new Error(`Place search failed (HTTP ${res.status}).`);
  return toPlaces(await res.json());
}

/** Finds places in India that match the text. */
export async function searchPlaces(q: string, options: SearchOptions = {}): Promise<PlaceResult[]> {
  const term = q.trim();
  if (!term) return [];
  const limit = options.limit ?? 8;
  const params: Record<string, string | number> = { q: term, limit: limit + 4, lang: 'en', bbox: INDIA_BBOX };
  if (options.near) {
    params.lat = options.near.lat;
    params.lon = options.near.lng;
  }
  return (await request('/api/', params, options)).slice(0, limit);
}

/**
 * Finds the address at a point. Returns null if nothing is there, or it's outside India.
 * `place` is the street or area, because the nearest named thing on the map is often just a shop or a bus stop.
 * The point you passed in is kept as it is.
 */
export async function reversePlace(at: Coords, options: GeocodeOptions = {}): Promise<PlaceResult | null> {
  const [first] = await request('/reverse', { lat: at.lat, lon: at.lng, lang: 'en', limit: 1 }, options);
  if (!first) return null;
  const place = first.street || first.area || first.place;
  return { ...first, title: place, place, lat: at.lat, lng: at.lng };
}
