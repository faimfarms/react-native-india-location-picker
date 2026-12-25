import { afterEach, describe, expect, it, vi } from 'vitest';

import { INDIAN_STATES, normalizeState, reversePlace, searchPlaces, suggestStates } from '../src';
import { CUBBON_PARK_REVERSE, INDIRANAGAR, LAHORE, LAL_CHOWK, LEH, ODISHA, reply } from './fixtures';

const mockFetch = (features: unknown[], ok = true, status = 200) => {
  const fn = vi.fn(async (_url: string, _init?: RequestInit) => reply(features, ok, status));
  vi.stubGlobal('fetch', fn);
  return fn;
};
const urlOf = (fn: ReturnType<typeof mockFetch>) => new URL(fn.mock.calls[0]![0]);

afterEach(() => vi.unstubAllGlobals());

describe('searchPlaces', () => {
  it('merges duplicates and keeps the one with a PIN code', async () => {
    mockFetch(LAL_CHOWK);
    const places = await searchPlaces('Lal Chowk');
    expect(places.map((p) => p.title)).toEqual(['Lal Chowk', 'Lal Chowk Station']);
    expect(places[0]).toMatchObject({ area: 'Maisuma', city: 'Srinagar', state: 'Jammu and Kashmir', pincode: '190001', lat: 34.0712565, lng: 74.8104927 });
  });

  it('fills in a town, cleans the district and drops results with no state', async () => {
    mockFetch(LEH);
    const places = await searchPlaces('Leh');
    expect(places).toHaveLength(1);
    expect(places[0]).toMatchObject({ place: 'Leh', city: 'Leh', district: 'Leh', state: 'Ladakh', pincode: '194101' });
  });

  it('uses a neighbourhood as its own area', async () => {
    mockFetch(INDIRANAGAR);
    expect((await searchPlaces('Indiranagar'))[0]).toMatchObject({ place: 'Indiranagar', area: 'Indiranagar', city: 'Bengaluru', subtitle: 'Bengaluru, Karnataka' });
  });

  it('leaves the city empty for a whole state, and shortens municipal names', async () => {
    mockFetch(ODISHA);
    const [state, museum] = await searchPlaces('Odisha');
    expect(state).toMatchObject({ place: 'Odisha', city: '', state: 'Odisha' });
    expect(museum).toMatchObject({ city: 'Bhubaneswar', district: 'Bhubaneswar' });
  });

  it('drops places outside India', async () => {
    mockFetch(LAHORE);
    expect(await searchPlaces('Lahore')).toEqual([]);
  });

  it('sends the text, the India box, the nearby point and a custom server', async () => {
    const fn = mockFetch([]);
    await searchPlaces(' chai & co ', { near: { lat: 34.1, lng: 74.8 }, baseUrl: 'https://photon.example.com/' });
    const url = urlOf(fn);
    expect(url.origin + url.pathname).toBe('https://photon.example.com/api/');
    expect(Object.fromEntries(url.searchParams)).toMatchObject({ q: 'chai & co', lat: '34.1', lon: '74.8', bbox: '68.1,6.4,97.5,37.1' });
  });

  it('skips empty text, respects the limit and reports server errors', async () => {
    const fn = mockFetch(LAL_CHOWK);
    expect(await searchPlaces('  ')).toEqual([]);
    expect(fn).not.toHaveBeenCalled();
    expect(await searchPlaces('Lal', { limit: 1 })).toHaveLength(1);
    mockFetch([], false, 429);
    await expect(searchPlaces('Lal')).rejects.toThrow('429');
  });
});

describe('reversePlace', () => {
  it('names the street instead of the nearest thing on the map, and keeps the exact point', async () => {
    mockFetch(CUBBON_PARK_REVERSE);
    const place = await reversePlace({ lat: 12.9763, lng: 77.5929 });
    expect(place).toMatchObject({ place: 'Doctor B R Ambedkar Veedhi', city: 'Bengaluru', pincode: '560001', lat: 12.9763, lng: 77.5929 });
  });

  it('returns null outside India and where there is nothing', async () => {
    mockFetch(LAHORE);
    expect(await reversePlace({ lat: 31.56, lng: 74.31 })).toBeNull();
    mockFetch([]);
    expect(await reversePlace({ lat: 10, lng: 70 })).toBeNull();
  });
});

describe('states', () => {
  it('has all 28 states and 8 union territories', () => {
    expect(new Set(INDIAN_STATES).size).toBe(36);
  });

  it('corrects old names and short forms', () => {
    expect(normalizeState('orissa')).toBe('Odisha');
    expect(normalizeState('J&K')).toBe('Jammu and Kashmir');
    expect(normalizeState(' tamil  nadu ')).toBe('Tamil Nadu');
    expect(normalizeState('Texas')).toBeNull();
  });

  it('suggests names that start with the text first', () => {
    expect(suggestStates('m')[0]).toBe('Madhya Pradesh');
    expect(suggestStates('kash')).toEqual(['Jammu and Kashmir']);
    expect(suggestStates('pondicherry')).toEqual(['Puducherry']);
  });
});
