import { useEffect, useState } from 'react';

import { searchPlaces, type Coords, type PlaceResult } from './geocode';

export type PlaceSearchOptions = {
  near?: Coords | null;
  baseUrl?: string;
  /** Wait this long after the last key press. Default 350 ms. */
  debounceMs?: number;
  /** Don't search until this many characters are typed. Default 3. */
  minLength?: number;
};

export type PlaceSearchState = {
  results: PlaceResult[];
  status: 'idle' | 'loading' | 'done' | 'error';
};

const IDLE: PlaceSearchState = { results: [], status: 'idle' };

/** Search as you type, for building your own interface. Old requests are cancelled, so results never arrive out of order. */
export function usePlaceSearch(text: string, options: PlaceSearchOptions = {}): PlaceSearchState {
  const { near, baseUrl, debounceMs = 350, minLength = 3 } = options;
  const lat = near?.lat;
  const lng = near?.lng;
  const term = text.trim();
  const [state, setState] = useState<PlaceSearchState>(IDLE);

  useEffect(() => {
    if (term.length < minLength) {
      setState(IDLE);
      return;
    }
    const controller = new AbortController();
    const timer = setTimeout(() => {
      setState((prev) => ({ results: prev.results, status: 'loading' }));
      searchPlaces(term, {
        baseUrl,
        near: lat !== undefined && lng !== undefined ? { lat, lng } : null,
        signal: controller.signal,
      }).then(
        (results) => {
          if (!controller.signal.aborted) setState({ results, status: 'done' });
        },
        () => {
          if (!controller.signal.aborted) setState({ results: [], status: 'error' });
        },
      );
    }, debounceMs);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [term, lat, lng, baseUrl, debounceMs, minLength]);

  return state;
}
