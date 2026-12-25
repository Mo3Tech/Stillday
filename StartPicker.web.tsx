import { localDay, pad } from './journey';
import { colors } from './ui';
import type { PickerProps } from './StartPicker';

function dateTime(date: Date) {
  return `${localDay(date)}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export default function StartPicker({ value, onChange }: PickerProps) {
  return (
    <input type="datetime-local" aria-label="Sober date and time" value={dateTime(value)}
      max={dateTime(new Date())} min="1900-01-01T00:00"
      onChange={event => {
        if (event.target.value) onChange(new Date(event.target.value));
      }}
      style={{ fontSize: 17, padding: 14, color: colors.ink, backgroundColor: colors.white,
        border: `1px solid ${colors.line}`, borderRadius: 14, minWidth: 0 }} />
  );
}
