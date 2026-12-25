import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, useColorScheme, View } from 'react-native';

import { INDIAN_STATES, normalizeState, suggestStates } from './states';
import { DARK_THEME, LIGHT_THEME, type PickerTheme } from './theme';

export type IndianStateFieldProps = {
  value: string;
  onChange: (state: string) => void;
  label?: string;
  theme?: Partial<PickerTheme>;
};

/** Text field that suggests Indian states and union territories. Old names like "Orissa" are corrected when you leave it. */
export function IndianStateField({ value, onChange, label = 'State', theme }: IndianStateFieldProps) {
  const c = { ...(useColorScheme() === 'dark' ? DARK_THEME : LIGHT_THEME), ...theme };
  const [open, setOpen] = useState(false);
  const exact = INDIAN_STATES.some((s) => s === value);
  const matches = open && !exact ? suggestStates(value) : [];

  const pick = (state: string) => {
    onChange(state);
    setOpen(false);
  };

  return (
    <View>
      <TextInput
        value={value}
        onChangeText={(v) => {
          onChange(v);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => {
          const official = normalizeState(value);
          if (official && official !== value) onChange(official);
          // Left open for a moment so that a tap on a suggestion still lands.
          setTimeout(() => setOpen(false), 150);
        }}
        accessibilityLabel={label}
        autoCorrect={false}
        style={[styles.input, { color: c.text, borderColor: c.border, backgroundColor: c.inputBackground }]}
      />
      {matches.length > 0 ? (
        <View style={[styles.list, { backgroundColor: c.surface, borderColor: c.border }]}>
          {matches.map((s) => (
            <Pressable key={s} accessibilityRole="button" onPress={() => pick(s)} style={styles.item}>
              <Text style={[styles.itemText, { color: c.text }]}>{s}</Text>
            </Pressable>
          ))}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  input: { borderWidth: 1, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 11, fontSize: 16 },
  list: { borderWidth: 1, borderRadius: 10, marginTop: 4, overflow: 'hidden' },
  item: { minHeight: 44, paddingHorizontal: 12, justifyContent: 'center' },
  itemText: { fontSize: 16 },
});
