# react-native-india-location-picker

A location picker for India, for React Native and Expo. Search for a place, use the current location, or type the address in. No API key and no billing account.

![The picker showing search results for Lal Chowk, the chosen place, and the manual form](docs/screenshot.png)

- Search limited to India, from Lakshadweep to Ladakh
- Returns place, area, city, district, state, PIN code and coordinates
- Suggests all 28 states and 8 union territories, and corrects old names ("Orissa", "Pondicherry", "J&K")
- Light and dark themes, and every piece of text can be changed or translated
- No dependencies besides React and React Native

## Install

```bash
npm install github:faimfarms/react-native-india-location-picker
```

## Use

```tsx
import { useState } from 'react';
import { IndiaLocationPicker, type IndiaLocation } from 'react-native-india-location-picker';

export function AddressField() {
  const [location, setLocation] = useState<IndiaLocation | null>(null);
  return <IndiaLocationPicker value={location} onChange={setLocation} />;
}
```

`onChange` gives you:

```ts
{
  place: 'Lal Chowk',
  area: 'Maisuma',
  city: 'Srinagar',
  district: 'Srinagar (South)',
  state: 'Jammu and Kashmir',
  pincode: '190001',
  lat: 34.0712565,
  lng: 74.8104927,
}
```

### Current location

The picker doesn't choose a location library for you. Pass a function that returns the position, and the "Use my current location" button appears. With `expo-location`:

```tsx
import * as Location from 'expo-location';

async function getCurrentPosition() {
  const { status } = await Location.requestForegroundPermissionsAsync();
  if (status !== 'granted') throw new Error('Location permission was not given.');
  const { coords } = await Location.getCurrentPositionAsync();
  return { lat: coords.latitude, lng: coords.longitude };
}

<IndiaLocationPicker value={location} onChange={setLocation} getCurrentPosition={getCurrentPosition} />;
```

The message of any error you throw is shown to the person.

## Props

| Prop | Type | |
| --- | --- | --- |
| `value` | `IndiaLocation \| null` | The current location |
| `onChange` | `(location: IndiaLocation) => void` | Called on every change, including while typing the address by hand |
| `getCurrentPosition` | `() => Promise<{ lat, lng }>` | Turns on "Use my current location" |
| `baseUrl` | `string` | Your own Photon server |
| `theme` | `Partial<PickerTheme>` | `text`, `mutedText`, `accent`, `surface`, `inputBackground`, `border` |
| `strings` | `Partial<PickerStrings>` | Any text in the picker. See `DEFAULT_STRINGS` |

## Build your own interface

Everything the picker uses is exported too:

```ts
import { usePlaceSearch, searchPlaces, reversePlace, normalizeState, IndianStateField } from 'react-native-india-location-picker';

const { results, status } = usePlaceSearch(text); // debounced, cancels old requests
await searchPlaces('Connaught Place', { near: { lat: 28.63, lng: 77.22 } });
await reversePlace({ lat: 12.9763, lng: 77.5929 });
normalizeState('orissa'); // 'Odisha'
```

## Before you ship

- **Search server.** By default, searches go to [komoot's public Photon server](https://photon.komoot.io). It is free for reasonable use, heavy use is throttled or banned, and there is no uptime promise. For a busy app, [run your own Photon](https://github.com/komoot/photon) and pass `baseUrl`.
- **Privacy.** What people type, and their coordinates when they use the current location, are sent to that server. Mention it in your privacy policy.
- **Credit.** The data comes from OpenStreetMap, whose licence requires credit. The picker shows it. If you build your own interface, show "© OpenStreetMap contributors" yourself.
- **Accuracy.** OpenStreetMap is thin in some rural areas, and `district` is sometimes the tehsil or taluk. Let people correct the address, and don't use it for anything official without checking.

## Status

Early release. The tests run through `react-native-web`; it has not yet been tested widely on iOS and Android devices. Bug reports with a place name that gives a wrong result are especially useful.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).

## Licence

MIT. Map data © OpenStreetMap contributors, [ODbL](https://www.openstreetmap.org/copyright).
