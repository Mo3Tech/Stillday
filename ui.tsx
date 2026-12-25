import { type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { ArrowUpRight, ChevronRight, Wind, type LucideIcon } from 'lucide-react-native';
import { moods } from './journey';

export const colors = {
  ink: '#173e38', green: '#236656', muted: '#596d65', line: '#e4e4d9',
  paper: '#fcfaf4', white: '#fffefa', mint: '#dfefe5', accent: '#bc572f',
};
export const font = { body: 'DM', bold: 'DMBold', title: 'Fraunces' };
export const s = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  between: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  page: { padding: 22, gap: 18 },
  card: { padding: 18, gap: 12, backgroundColor: colors.white, borderRadius: 22, borderWidth: 1, borderColor: colors.line },
  title: { color: colors.ink, fontFamily: font.title, fontSize: 32, letterSpacing: -1.2 },
  heading: { color: colors.ink, fontFamily: font.title, fontSize: 23, letterSpacing: -0.65 },
  label: { color: colors.green, fontFamily: font.bold, fontSize: 12, letterSpacing: 1.6, textTransform: 'uppercase' },
  body: { color: colors.ink, fontFamily: font.body, fontSize: 16, lineHeight: 23 },
  strong: { color: colors.ink, fontFamily: font.bold, fontSize: 16 },
  small: { color: colors.muted, fontFamily: font.body, fontSize: 14, lineHeight: 21 },
  input: { padding: 14, borderRadius: 16, borderWidth: 1, borderColor: '#c4cec4', backgroundColor: colors.white, fontFamily: font.body, color: colors.ink, fontSize: 16 },
  icon: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.mint },
  rule: { height: 1, backgroundColor: colors.line },
  pressed: { opacity: 0.64 },
});

export function Action({ children, onPress, secondary, disabled, danger }: {
  children: ReactNode; onPress: () => void; secondary?: boolean; disabled?: boolean; danger?: boolean;
}) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} disabled={disabled}
      style={({ pressed }) => [{
        backgroundColor: secondary ? colors.mint : danger ? '#a3372c' : colors.ink,
        borderRadius: 28, minHeight: 54, padding: 14, alignItems: 'center', justifyContent: 'center',
      }, pressed && s.pressed, disabled && { opacity: 0.45 }]}>
      <Text style={[s.strong, { color: secondary ? colors.ink : colors.white }]}>{children}</Text>
    </Pressable>
  );
}

export function Row({ icon: Icon, title, detail, onPress }: {
  icon: LucideIcon; title: string; detail?: string; onPress?: () => void;
}) {
  return (
    <Pressable accessibilityRole={onPress ? 'button' : undefined} disabled={!onPress} onPress={onPress}
      style={({ pressed }) => [s.row, { minHeight: 54 }, pressed && s.pressed]}>
      <View style={s.icon}><Icon size={22} color={colors.green} strokeWidth={1.7} /></View>
      <View style={{ flex: 1 }}>
        <Text style={s.strong}>{title}</Text>
        {detail ? <Text style={s.small}>{detail}</Text> : null}
      </View>
      {onPress && <ChevronRight size={19} color={colors.muted} />}
    </Pressable>
  );
}

const faces = [
  ['#f3af94', '#7b392c', 'M15 31 Q24 20 33 31', 'M13 18 L19 20 M29 20 L35 18'],
  ['#f7c59a', '#81492c', 'M17 30 Q24 25 31 30', ''],
  ['#f8dd90', '#755120', 'M17 29 H31', ''],
  ['#c6dda8', '#355c3e', 'M16 27 Q24 36 32 27', ''],
  ['#94d1b5', '#1b5547', 'M14 26 Q24 40 34 26', 'M13 20 Q16 14 19 20 M29 20 Q32 14 35 20'],
];

export function Face({ mood, size = 46 }: { mood: number; size?: number }) {
  const [fill, ink, mouth, brows] = faces[mood];
  return (
    <Svg width={size} height={size} viewBox="0 0 48 48">
      <Circle cx="24" cy="24" r="23" fill={fill} />
      {mood !== 4 && [16, 32].map(x => <Circle key={x} cx={x} cy={mood ? 19 : 22} r="1.8" fill={ink} />)}
      <Path d={`${mouth} ${brows}`} stroke={ink} strokeWidth="2.3" strokeLinecap="round" fill="none" />
    </Svg>
  );
}

export function MoodPicker({ selected, onSelect }: { selected?: number; onSelect: (mood: number) => void }) {
  return (
    <View style={[s.between, { gap: 1, marginHorizontal: -6 }]}>
      {moods.map((label, i) => (
        <Pressable key={label} accessibilityRole="button" accessibilityLabel={label}
          accessibilityState={{ selected: i === selected }} onPress={() => onSelect(i)}
          style={({ pressed }) => [{ flex: 1, alignItems: 'center', gap: 5 }, pressed && s.pressed]}>
          <View style={{ borderWidth: 2, padding: 1, borderRadius: 30, borderColor: i === selected ? colors.green : 'transparent' }}>
            <Face mood={i} />
          </View>
          <Text style={[s.small, i === selected && { fontFamily: font.bold, color: colors.green }]}>{label}</Text>
        </Pressable>
      ))}
    </View>
  );
}

export function BreathingCard({ onPress }: { onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress}
      style={({ pressed }) => [s.row, { backgroundColor: colors.ink, padding: 17, minHeight: 92, borderRadius: 22, overflow: 'hidden' }, pressed && s.pressed]}>
      <View pointerEvents="none" style={{ position: 'absolute', right: 0, bottom: 0 }}>
        <Svg width="195" height="94" viewBox="0 0 195 94">
          {Array.from({ length: 15 }, (_, i) => (
            <Path key={i} d={`M${i * 6} 106 C 143 ${77+i*5}, 103 ${-58+i*7}, 223 ${12+i*5}`}
              stroke="#528879" strokeWidth=".9" opacity=".55" fill="none" />
          ))}
        </Svg>
      </View>
      <Wind size={30} color="#bbe5ce" strokeWidth={1.75} />
      <View style={{ flex: 1, gap: 3 }}>
        <Text style={[s.heading, { fontSize: 19, color: colors.white }]}>Ride out a craving</Text>
        <Text style={[s.small, { color: '#d3e6dc' }]}>1-minute breathing exercise</Text>
      </View>
      <View style={[s.icon, { width: 36, height: 36, backgroundColor: colors.paper }]}>
        <ArrowUpRight color={colors.ink} size={20} />
      </View>
    </Pressable>
  );
}
