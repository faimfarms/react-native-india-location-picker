import { useState } from 'react';
import { ActivityIndicator, Linking, Pressable, StyleSheet, Text, TextInput, useColorScheme, View } from 'react-native';

import { EMPTY_LOCATION, reversePlace, type Coords, type IndiaLocation, type PlaceResult } from './geocode';
import { IndianStateField } from './state-field';
import { normalizeState } from './states';
import { DARK_THEME, DEFAULT_STRINGS, LIGHT_THEME, type PickerStrings, type PickerTheme } from './theme';
import { usePlaceSearch } from './use-place-search';

export type IndiaLocationPickerProps = {
  value: IndiaLocation | null;
  onChange: (location: IndiaLocation) => void;
  /**
   * Returns where the person is, for example with expo-location. It should ask for permission itself.
   * Leave it out to hide "Use my current location".
   */
  getCurrentPosition?: () => Promise<Coords>;
  /** Your own Photon server. The public one is for light use only. */
  baseUrl?: string;
  theme?: Partial<PickerTheme>;
  /** Change or translate any text. */
  strings?: Partial<PickerStrings>;
};

type Mode = 'summary' | 'search' | 'manual';

const isComplete = (v: IndiaLocation | null) => Boolean(v && v.place.trim() && v.city.trim() && normalizeState(v.state));

/** Search a place in India, use the current location, or type the address in. */
export function IndiaLocationPicker({ value, onChange, getCurrentPosition, baseUrl, theme, strings }: IndiaLocationPickerProps) {
  const c = { ...(useColorScheme() === 'dark' ? DARK_THEME : LIGHT_THEME), ...theme };
  const t = { ...DEFAULT_STRINGS, ...strings };
  const current = value ?? EMPTY_LOCATION;
  const complete = isComplete(value);

  const [mode, setMode] = useState<Mode>(complete ? 'summary' : 'search');
  const [text, setText] = useState('');
  const [near, setNear] = useState<Coords | null>(null);
  const [locating, setLocating] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const { results, status } = usePlaceSearch(mode === 'search' ? text : '', { near, baseUrl });

  const go = (next: Mode, message: string | null = null) => {
    setNotice(message);
    setMode(next);
  };

  const choose = ({ place, area, city, district, state, pincode, lat, lng }: PlaceResult) => {
    const location: IndiaLocation = { place, area, city, district, state, pincode, lat, lng };
    onChange(location);
    setText('');
    if (isComplete(location)) go('summary');
    else go('manual', t.addMissing);
  };

  const locate = async () => {
    if (!getCurrentPosition || locating) return;
    setLocating(true);
    setNotice(t.findingYou);
    try {
      const at = await getCurrentPosition();
      setNear(at);
      const found = await reversePlace(at, { baseUrl }).catch(() => null);
      if (found) {
        choose(found);
      } else {
        // A new spot with no address: the old address would be wrong for it.
        onChange({ ...EMPTY_LOCATION, lat: at.lat, lng: at.lng });
        go('manual', t.addressNotFound);
      }
    } catch (e) {
      setNotice(e instanceof Error && e.message ? e.message : t.locationFailed);
    } finally {
      setLocating(false);
    }
  };

  const link = (label: string, onPress: () => void, color = c.accent) => (
    <Pressable accessibilityRole="button" onPress={onPress} style={styles.link}>
      <Text style={[styles.strong, { color }]}>{label}</Text>
    </Pressable>
  );

  const field = (key: 'place' | 'area' | 'city' | 'district' | 'pincode') => (
    <View style={styles.field}>
      <Text style={[styles.small, { color: c.mutedText }]}>{t[key]}</Text>
      <TextInput
        value={current[key]}
        onChangeText={(v) => onChange({ ...current, [key]: v })}
        accessibilityLabel={t[key]}
        {...(key === 'pincode' ? { inputMode: 'numeric' as const, maxLength: 6 } : null)}
        style={[styles.input, { color: c.text, borderColor: c.border, backgroundColor: c.inputBackground }]}
      />
    </View>
  );

  const panel = [styles.panel, { backgroundColor: c.surface, borderColor: c.border }];

  if (mode === 'summary' && complete) {
    return (
      <View style={[panel, styles.summary]}>
        <View style={styles.grow}>
          <Text numberOfLines={1} style={[styles.strong, { color: c.text }]}>
            {current.place}
          </Text>
          <Text numberOfLines={2} style={[styles.small, { color: c.mutedText }]}>
            {[current.area, current.city, current.state].filter((v, i, all) => v && v !== current.place && all.indexOf(v) === i).join(', ')}
            {current.pincode ? ` ${current.pincode}` : ''}
          </Text>
        </View>
        {link(t.change, () => go('search'))}
      </View>
    );
  }

  if (mode === 'manual') {
    return (
      <View style={panel}>
        {notice ? <Text style={[styles.small, { color: c.mutedText }]}>{notice}</Text> : null}
        <View style={styles.row}>{field('place')}</View>
        <View style={styles.row}>
          {field('area')}
          {field('city')}
        </View>
        <View style={styles.row}>
          {field('district')}
          {field('pincode')}
        </View>
        <View style={styles.row}>
          <View style={styles.field}>
            <Text style={[styles.small, { color: c.mutedText }]}>{t.state}</Text>
            <IndianStateField value={current.state} onChange={(state) => onChange({ ...current, state })} label={t.state} theme={c} />
          </View>
        </View>
        <View style={styles.footer}>
          {link(t.searchInstead, () => go('search'))}
          {complete ? link(t.done, () => go('summary'), c.text) : null}
        </View>
      </View>
    );
  }

  const message = notice ?? (status === 'error' ? t.searchFailed : status === 'done' && results.length === 0 ? t.noResults : null);

  return (
    <View style={panel}>
      <View style={[styles.search, { backgroundColor: c.inputBackground, borderColor: c.border }]}>
        <TextInput
          value={text}
          onChangeText={(v) => {
            setText(v);
            setNotice(null);
          }}
          placeholder={t.searchPlaceholder}
          placeholderTextColor={c.mutedText}
          accessibilityLabel={t.searchPlaceholder}
          autoCorrect={false}
          style={[styles.searchInput, { color: c.text }]}
        />
        {locating || status === 'loading' ? <ActivityIndicator size="small" color={c.accent} /> : null}
      </View>

      {getCurrentPosition ? link(t.useCurrentLocation, locate) : null}

      {results.map((r) => (
        <Pressable key={r.id} accessibilityRole="button" onPress={() => choose(r)} style={[styles.result, { borderTopColor: c.border }]}>
          <Text numberOfLines={1} style={[styles.strong, { color: c.text }]}>
            {r.title}
          </Text>
          {r.subtitle ? (
            <Text numberOfLines={1} style={[styles.small, { color: c.mutedText }]}>
              {r.subtitle}
            </Text>
          ) : null}
        </Pressable>
      ))}

      {message ? (
        <Text accessibilityLiveRegion="polite" style={[styles.small, { color: c.mutedText }]}>
          {message}
        </Text>
      ) : null}

      <View style={styles.footer}>
        {link(t.enterManually, () => go('manual'))}
        {complete ? link(t.cancel, () => go('summary'), c.text) : null}
      </View>

      {/* OpenStreetMap's licence requires this credit. */}
      <Text
        accessibilityRole="link"
        onPress={() => void Linking.openURL('https://www.openstreetmap.org/copyright')}
        style={[styles.credit, { color: c.mutedText }]}>
        © OpenStreetMap contributors
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  panel: { borderWidth: 1, borderRadius: 14, padding: 12, gap: 8 },
  summary: { flexDirection: 'row', alignItems: 'center' },
  grow: { flex: 1 },
  search: { flexDirection: 'row', alignItems: 'center', gap: 8, borderWidth: 1, borderRadius: 10, paddingHorizontal: 12 },
  searchInput: { flex: 1, minWidth: 0, height: 46, fontSize: 16 },
  result: { minHeight: 52, justifyContent: 'center', paddingVertical: 8, borderTopWidth: StyleSheet.hairlineWidth },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  field: { flexGrow: 1, flexBasis: 140, gap: 4 },
  input: { borderWidth: 1, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 11, fontSize: 16 },
  footer: { flexDirection: 'row', justifyContent: 'space-between' },
  link: { minHeight: 44, justifyContent: 'center' },
  strong: { fontSize: 15, fontWeight: '600' },
  small: { fontSize: 13, lineHeight: 18 },
  credit: { fontSize: 11 },
});
