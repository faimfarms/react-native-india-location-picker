export type PickerTheme = {
  text: string;
  mutedText: string;
  accent: string;
  surface: string;
  inputBackground: string;
  border: string;
};

export const LIGHT_THEME: PickerTheme = {
  text: '#16201B',
  mutedText: '#5B6660',
  accent: '#0B6B4F',
  surface: '#FFFFFF',
  inputBackground: '#F1F4F2',
  border: '#D5DCD8',
};

export const DARK_THEME: PickerTheme = {
  text: '#F0F4F1',
  mutedText: '#A3AFA8',
  accent: '#63CFA6',
  surface: '#161C19',
  inputBackground: '#222A26',
  border: '#36413B',
};

export const DEFAULT_STRINGS = {
  searchPlaceholder: 'Search a place, area or town',
  useCurrentLocation: 'Use my current location',
  findingYou: 'Finding you…',
  noResults: 'No matches. Try another spelling, or enter it yourself.',
  searchFailed: 'Search isn’t working right now. You can enter the address yourself.',
  locationFailed: 'Couldn’t get your location.',
  addressNotFound: 'Your spot is pinned. Add the address below.',
  addMissing: 'Add the missing details below.',
  enterManually: 'Enter it yourself',
  searchInstead: 'Search instead',
  change: 'Change',
  cancel: 'Cancel',
  done: 'Done',
  place: 'Place or landmark',
  area: 'Area or locality',
  city: 'Town or city',
  district: 'District',
  state: 'State',
  pincode: 'PIN code',
};

export type PickerStrings = typeof DEFAULT_STRINGS;
