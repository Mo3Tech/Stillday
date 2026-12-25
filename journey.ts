export const moods = ['Rough', 'Low', 'Okay', 'Good', 'Great'] as const;
export type Entry = { mood: number; note: string };
export type Profile = { start: number | null; reason: string; phone: string };
export type Journey = { profile: Profile; entries: Record<string, Entry> };
export const emptyProfile: Profile = { start: null, reason: '', phone: '' };
export const day = 86_400_000;
export const pad = (n: number) => String(n).padStart(2, '0');

// Check-ins follow local calendar days. The timer counts complete 24-hour periods.
export function localDay(date: Date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function displayDay(date: Date) {
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function elapsed(start: number | null, now: number) {
  const ms = start === null ? 0 : Math.max(0, now - start);
  return {
    days: Math.floor(ms / day),
    hours: pad(Math.floor(ms / 3_600_000) % 24),
    minutes: pad(Math.floor(ms / 60_000) % 60),
    seconds: pad(Math.floor(ms / 1000) % 60),
    fraction: ms / day,
  };
}

export function milestones(days: number) {
  const goals = [1, 3, 7, 14, 30, 60, 90, 180, 365];
  while (goals[goals.length - 1] <= days) goals.push(goals[goals.length - 1] + 365);
  const next = goals.find(goal => goal > days)!;
  return { goals, next };
}
