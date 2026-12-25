import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { IndiaLocationPicker, type IndiaLocation, type IndiaLocationPickerProps } from '../src';
import { CUBBON_PARK_REVERSE, LAL_CHOWK, ODISHA, reply } from './fixtures';

let latest: IndiaLocation | null = null;

function Form(props: Partial<IndiaLocationPickerProps>) {
  const [value, setValue] = useState<IndiaLocation | null>(props.value ?? null);
  latest = value;
  return <IndiaLocationPicker {...props} value={value} onChange={setValue} />;
}

const type = (label: string, text: string) => fireEvent.change(screen.getByLabelText(label), { target: { value: text } });
const SEARCH = 'Search a place, area or town';

beforeEach(() => {
  latest = null;
  vi.stubGlobal('fetch', vi.fn(async () => reply(LAL_CHOWK)));
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

it('searches, picks a place and shows a summary', async () => {
  render(<Form />);
  type(SEARCH, 'Lal Chowk');
  fireEvent.click(await screen.findByText('Lal Chowk'));
  expect(latest).toEqual({ place: 'Lal Chowk', area: 'Maisuma', city: 'Srinagar', district: 'Srinagar (South)', state: 'Jammu and Kashmir', pincode: '190001', lat: 34.0712565, lng: 74.8104927 });
  expect(screen.getByText('Change')).toBeTruthy();
  expect(screen.queryByLabelText(SEARCH)).toBeNull();
});

it('sends one request for fast typing, and none for very short text', async () => {
  render(<Form />);
  type(SEARCH, 'La');
  type(SEARCH, 'Lal');
  type(SEARCH, 'Lal C');
  await screen.findByText('Lal Chowk');
  expect(fetch).toHaveBeenCalledTimes(1);
});

it('asks for the missing details when a result has no city', async () => {
  vi.stubGlobal('fetch', vi.fn(async () => reply(ODISHA)));
  render(<Form />);
  type(SEARCH, 'Odisha');
  fireEvent.click(await screen.findByText('Odisha'));
  expect(screen.getByText('Add the missing details below.')).toBeTruthy();
  type('Town or city', 'Puri');
  fireEvent.click(screen.getByText('Done'));
  expect(latest).toMatchObject({ city: 'Puri', state: 'Odisha' });
});

it('uses the current location', async () => {
  vi.stubGlobal('fetch', vi.fn(async () => reply(CUBBON_PARK_REVERSE)));
  render(<Form getCurrentPosition={async () => ({ lat: 12.9763, lng: 77.5929 })} />);
  fireEvent.click(screen.getByText('Use my current location'));
  await screen.findByText('Change');
  expect(latest).toMatchObject({ place: 'Doctor B R Ambedkar Veedhi', lat: 12.9763, lng: 77.5929 });
});

it('clears an old address when the new spot has none', async () => {
  vi.stubGlobal('fetch', vi.fn(async () => reply([])));
  const old = { place: 'Old', area: '', city: 'Pune', district: '', state: 'Maharashtra', pincode: '411001', lat: 1, lng: 2 };
  render(<Form value={old} getCurrentPosition={async () => ({ lat: 20, lng: 80 })} />);
  fireEvent.click(screen.getByText('Change'));
  fireEvent.click(screen.getByText('Use my current location'));
  await screen.findByText('Your spot is pinned. Add the address below.');
  expect(latest).toMatchObject({ place: '', city: '', pincode: '', lat: 20, lng: 80 });
});

it('shows why the location failed, and hides the button without a position function', async () => {
  const { unmount } = render(<Form getCurrentPosition={async () => { throw new Error('Permission was not given.'); }} />);
  fireEvent.click(screen.getByText('Use my current location'));
  await screen.findByText('Permission was not given.');
  unmount();
  render(<Form />);
  expect(screen.queryByText('Use my current location')).toBeNull();
});

it('says so when search is down, and still lets you type the address', async () => {
  vi.stubGlobal('fetch', vi.fn(async () => reply([], false, 503)));
  render(<Form />);
  type(SEARCH, 'Handwara');
  await screen.findByText(/Search isn’t working right now/);
  fireEvent.click(screen.getByText('Enter it yourself'));
  type('Place or landmark', 'Main market');
  type('Town or city', 'Handwara');
  type('PIN code', '193221');
  const state = screen.getByLabelText('State');
  fireEvent.focus(state);
  fireEvent.change(state, { target: { value: 'j&k' } });
  fireEvent.blur(state);
  await waitFor(() => expect(latest?.state).toBe('Jammu and Kashmir'));
  expect(latest).toMatchObject({ place: 'Main market', city: 'Handwara', pincode: '193221' });
});

it('credits OpenStreetMap', () => {
  render(<Form />);
  expect(screen.getByText('© OpenStreetMap contributors')).toBeTruthy();
});

it('doesn’t treat a half-typed state as a finished address', () => {
  render(<Form value={{ place: 'Main market', area: '', city: 'Handwara', district: '', state: 'Jam', pincode: '', lat: null, lng: null }} />);
  expect(screen.queryByText('Change')).toBeNull();
  fireEvent.click(screen.getByText('Enter it yourself'));
  expect(screen.queryByText('Done')).toBeNull();
  type('State', 'Jammu and Kashmir');
  expect(screen.getByText('Done')).toBeTruthy();
});
