/** The 28 states and 8 union territories of India. */
export const INDIAN_STATES = [
  'Andaman and Nicobar Islands',
  'Andhra Pradesh',
  'Arunachal Pradesh',
  'Assam',
  'Bihar',
  'Chandigarh',
  'Chhattisgarh',
  'Dadra and Nagar Haveli and Daman and Diu',
  'Delhi',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jammu and Kashmir',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Ladakh',
  'Lakshadweep',
  'Madhya Pradesh',
  'Maharashtra',
  'Manipur',
  'Meghalaya',
  'Mizoram',
  'Nagaland',
  'Odisha',
  'Puducherry',
  'Punjab',
  'Rajasthan',
  'Sikkim',
  'Tamil Nadu',
  'Telangana',
  'Tripura',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
] as const;

export type IndianState = (typeof INDIAN_STATES)[number];

/** Old names, short forms and common spellings. Keys are the output of `simplify`. */
const ALIASES: Record<string, IndianState> = {
  'andaman and nicobar': 'Andaman and Nicobar Islands',
  chattisgarh: 'Chhattisgarh',
  'dadra and nagar haveli': 'Dadra and Nagar Haveli and Daman and Diu',
  'daman and diu': 'Dadra and Nagar Haveli and Daman and Diu',
  'national capital territory of delhi': 'Delhi',
  'nct of delhi': 'Delhi',
  'new delhi': 'Delhi',
  'j and k': 'Jammu and Kashmir',
  jk: 'Jammu and Kashmir',
  orissa: 'Odisha',
  pondicherry: 'Puducherry',
  tamilnadu: 'Tamil Nadu',
  up: 'Uttar Pradesh',
  uttaranchal: 'Uttarakhand',
};

const simplify = (v: string) => v.trim().toLowerCase().replace(/&/g, ' and ').replace(/\s+/g, ' ').trim();

/** Turns "orissa", "J&K" or "tamil nadu" into the official name. Returns null if it isn't an Indian state. */
export function normalizeState(value: string): IndianState | null {
  const key = simplify(value);
  return INDIAN_STATES.find((s) => s.toLowerCase() === key) ?? ALIASES[key] ?? null;
}

/** States to suggest for what has been typed so far. Names that start with it come first. */
export function suggestStates(value: string, limit = 6): IndianState[] {
  const key = simplify(value);
  if (!key) return INDIAN_STATES.slice(0, limit);
  const starts = INDIAN_STATES.filter((s) => s.toLowerCase().startsWith(key));
  const contains = INDIAN_STATES.filter((s) => !starts.includes(s) && s.toLowerCase().includes(key));
  const alias = ALIASES[key];
  return [...new Set([...(alias ? [alias] : []), ...starts, ...contains])].slice(0, limit);
}
