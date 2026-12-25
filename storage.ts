import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { emptyProfile, type Entry, type Journey, type Profile } from './journey';

const prefix = 'stillday.v1.';
const options = { keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY };

async function read<T>(key: string, fallback: T): Promise<T> {
  const raw = Platform.OS === 'web'
    ? localStorage.getItem(prefix + key)
    : await SecureStore.getItemAsync(prefix + key, options);
  return raw === null ? fallback : JSON.parse(raw);
}

async function write(key: string, value: unknown) {
  if (Platform.OS === 'web') {
    if (value === null) localStorage.removeItem(prefix + key);
    else localStorage.setItem(prefix + key, JSON.stringify(value));
  } else if (value === null) {
    await SecureStore.deleteItemAsync(prefix + key, options);
  } else {
    await SecureStore.setItemAsync(prefix + key, JSON.stringify(value), options);
  }
}

// Keep each Keychain value small: separate notes and at most 366 MMDD codes per year.
async function indexedDates() {
  const years = await read<string[]>('years', []);
  const dates: string[] = [];
  for (const year of years) {
    const codes = await read(year, '');
    for (let i = 0; i < codes.length; i += 4) {
      dates.push(`${year}-${codes.slice(i, i + 2)}-${codes.slice(i + 2, i + 4)}`);
    }
  }
  return { dates, years };
}

export async function loadJourney(): Promise<Journey> {
  const profile = await read('profile', emptyProfile);
  const { dates } = await indexedDates();
  const entries: Journey['entries'] = {};
  for (const date of dates) {
    const entry = await read<Entry | null>(date, null);
    if (entry) entries[date] = entry;
  }
  return { profile, entries };
}

export const saveProfile = (profile: Profile) => write('profile', profile);

export async function saveEntry(date: string, entry: Entry | null) {
  const [year, month, dom] = date.split('-');
  if (entry) {
    const years = await read<string[]>('years', []);
    if (!years.includes(year)) await write('years', [...years, year]);
    const codes = await read(year, '');
    if (!codes.match(/.{4}/g)?.includes(month + dom)) await write(year, codes + month + dom);
  }
  // Index first so even an interrupted save cannot leave an unreachable note.
  await write(date, entry);
}

export async function eraseJourney() {
  const { dates, years } = await indexedDates();
  for (const key of [...dates, ...years, 'years', 'profile']) await write(key, null);
}
