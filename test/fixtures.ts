// Real answers from photon.komoot.io (December 2026), trimmed. Data © OpenStreetMap contributors, ODbL.
const f = (properties: Record<string, unknown>, coordinates: [number, number]) => ({ properties, geometry: { coordinates } });

export const LAL_CHOWK = [
  f({ osm_type: 'W', osm_id: 679193876, type: 'locality', name: 'Lal Chowk', district: 'Maisuma', city: 'Srinagar', county: 'Srinagar (South)', state: 'Jammu and Kashmir', countrycode: 'IN' }, [74.8106095, 34.071268]),
  f({ osm_type: 'N', osm_id: 1794589157, type: 'locality', name: 'Lal Chowk', district: 'Maisuma', city: 'Srinagar', county: 'Srinagar (South)', state: 'Jammu and Kashmir', postcode: '190001', countrycode: 'IN' }, [74.8104927, 34.0712565]),
  f({ osm_type: 'N', osm_id: 7944686298, type: 'house', name: 'Lal Chowk Station', street: 'Maulana Azad (MA) Road', locality: 'Kothi Bagh', district: 'Maisuma', city: 'Srinagar', county: 'Srinagar (South)', state: 'Jammu and Kashmir', postcode: '190001', countrycode: 'IN' }, [74.809328, 34.0718442]),
];

export const LEH = [
  f({ osm_type: 'N', osm_id: 245774579, type: 'city', name: 'Leh', county: 'Leh district', state: 'Ladakh', postcode: '194101', countrycode: 'IN' }, [77.5848133, 34.1642029]),
  f({ osm_type: 'R', osm_id: 1768896, type: 'other', name: 'Leh', countrycode: 'IN' }, [77.6573483, 34.0041112]),
];

export const INDIRANAGAR = [
  f({ osm_type: 'R', osm_id: 19883335, type: 'district', name: 'Indiranagar', city: 'Bengaluru', county: 'Bangalore North', state: 'Karnataka', postcode: '560038', countrycode: 'IN' }, [77.6443636, 12.9810684]),
];

export const ODISHA = [
  f({ osm_type: 'R', osm_id: 1984022, type: 'state', name: 'Odisha', countrycode: 'IN' }, [84.6897321, 20.5431241]),
  f({ osm_type: 'W', osm_id: 746487545, type: 'house', name: 'Odisha State Museum', street: 'Lewis Road', district: 'Ward 56', city: 'Bhubaneswar Municipal Corporation', county: 'Bhubaneswar (M.Corp.)', state: 'Odisha', postcode: '751014', countrycode: 'IN' }, [85.8411761, 20.2558788]),
];

export const LAHORE = [
  f({ osm_type: 'N', osm_id: 1886594378, type: 'city', name: 'Lahore', county: 'Lahore District', state: 'Punjab', postcode: '54100', countrycode: 'PK' }, [74.3141829, 31.5656822]),
];

export const CUBBON_PARK_REVERSE = [
  f({ osm_type: 'N', osm_id: 661987296, type: 'house', name: 'Public Toilets', street: 'Doctor B R Ambedkar Veedhi', locality: 'High Grounds', district: 'Sampangirama Nagar', city: 'Bengaluru', county: 'Bangalore North', state: 'Karnataka', postcode: '560001', countrycode: 'IN' }, [77.592847, 12.9767675]),
];

export const reply = (features: unknown[], ok = true, status = 200) => ({ ok, status, json: async () => ({ features }) }) as Response;
