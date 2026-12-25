import { Image, Linking, Pressable, Text, useWindowDimensions, View } from 'react-native';
import {
  BookOpen, CalendarDays, Check, ChevronRight, Flag, Heart, LifeBuoy,
  Pencil, Phone, Settings2, Sunrise, Trophy,
} from 'lucide-react-native';
import { colors, font, s, Action, BreathingCard, Face, MoodPicker, Row } from './ui';
import { displayDay, elapsed, milestones, moods, type Entry, type Journey } from './journey';

export type Sheet =
  | { kind: 'date' | 'settings' | 'reason' | 'phone' | 'breathe' | 'erase' }
  | { kind: 'entry'; date: string; mood?: number };

export type ScreenProps = {
  data: Journey;
  now: number;
  today: string;
  open: (sheet: Sheet) => void;
};

export function Today({ data, now, today, open, top }: ScreenProps & { top: number }) {
  const compact = useWindowDimensions().height < 700;
  const { start, reason } = data.profile;
  const entry = data.entries[today];
  const time = elapsed(start, now);
  const { next } = milestones(time.days);
  return (
    <>
      <View style={{ paddingTop: top + 10, paddingBottom: compact ? 140 : 166, backgroundColor: '#d4e8e3' }}>
        <Image accessible={false} source={require('./assets/morning.jpg')} resizeMode="stretch"
          style={{ position: 'absolute', bottom: 0, maxHeight: compact ? 350 : 426, height: '100%', width: '100%' }} />
        <View style={[s.between, { paddingHorizontal: 22 }]}>
          <View style={[s.row, { gap: 8 }]}>
            <Sunrise size={30} color={colors.accent} strokeWidth={2} />
            <Text style={[s.heading, { letterSpacing: -1, fontSize: 25 }]}>Stillday</Text>
          </View>
          <Pressable accessibilityRole="button" accessibilityLabel="Settings" onPress={() => open({ kind: 'settings' })}
            style={({ pressed }) => [s.icon, { backgroundColor: '#fffff980' }, pressed && s.pressed]}>
            <Settings2 color={colors.ink} size={21} strokeWidth={1.8} />
          </Pressable>
        </View>
        <View style={{ alignItems: 'center', paddingTop: compact ? 5 : 15 }}>
          <Text style={[s.label, { letterSpacing: 2.45, color: colors.ink }]}>Sober for</Text>
          <Text adjustsFontSizeToFit numberOfLines={1}
            style={[s.title, { fontSize: compact ? 66 : 86, lineHeight: compact ? 74 : 96, letterSpacing: -4, paddingHorizontal: 18 }]}>
            {time.days}<Text style={{ fontSize: compact ? 33 : 40, lineHeight: 48, letterSpacing: -1.6 }}>{'\u2002'}{time.days === 1 ? 'day' : 'days'}</Text>
          </Text>
          <View style={[s.row, { gap: 10 }]} accessible accessibilityLabel={`${time.hours} hours ${time.minutes} minutes ${time.seconds} seconds`}>
            {[time.hours, time.minutes, time.seconds].map((value, i) => (
              <View key={i} style={[s.row, { gap: 10 }]}>
                {i > 0 && <Text style={[s.strong, { opacity: 0.55 }]}>:</Text>}
                <Text style={[s.strong, { fontSize: 19, fontVariant: ['tabular-nums'] }]}>
                  {value}<Text style={{ fontFamily: font.body, fontSize: 16 }}>{['h', 'm', 's'][i]}</Text>
                </Text>
              </View>
            ))}
          </View>
          <Pressable accessibilityRole="button" onPress={() => open({ kind: 'date' })} hitSlop={4}
            style={({ pressed }) => [s.row, {
              backgroundColor: '#fffdf4cd', borderRadius: 23, marginTop: 15,
              paddingHorizontal: 16, paddingVertical: 10, gap: 7,
            }, pressed && s.pressed]}>
            <CalendarDays size={16} color={colors.ink} />
            <Text style={[s.strong, { fontSize: 14 }]}>
              {start === null ? 'Set my sober date' : `Since ${displayDay(new Date(start))}`}
            </Text>
            {start === null ? <ChevronRight size={15} color={colors.ink} /> : <Pencil size={13} color={colors.ink} />}
          </Pressable>
        </View>
      </View>
      <View style={[s.page, { backgroundColor: colors.paper, borderTopLeftRadius: 28, borderTopRightRadius: 28, marginTop: -20, gap: 23 }]}>
        <View style={{ gap: 15 }}>
          <View style={s.between}>
            <Text style={[s.heading, { flexShrink: 1 }]}>{entry ? 'Today’s check-in' : 'How are you feeling?'}</Text>
            {entry && (
              <Pressable accessibilityRole="button" hitSlop={10} onPress={() => open({ kind: 'entry', date: today })}>
                <Text style={[s.strong, { color: colors.green }]}>Edit</Text>
              </Pressable>
            )}
          </View>
          <MoodPicker selected={entry?.mood} onSelect={mood => open({ kind: 'entry', date: today, mood })} />
        </View>
        <BreathingCard onPress={() => open({ kind: 'breathe' })} />
        <View style={{ gap: 12 }}>
          <View style={s.between}>
            <View style={[s.row, { gap: 8 }]}>
              <Flag size={19} color={colors.accent} />
              <Text style={s.strong}>Next milestone</Text>
            </View>
            <Text style={s.strong}>{next === 1 ? '24 hours' : `${next} days`}</Text>
          </View>
          <View style={{ height: 9, backgroundColor: '#e8e7dd', borderRadius: 6 }}>
            <View style={{ width: `${100 * time.fraction / next}%`, height: 9, backgroundColor: '#de8351', borderRadius: 6 }} />
          </View>
        </View>
        <View style={s.rule} />
        <Row icon={Heart} title="My reason" detail={reason || 'Add a reminder of why this matters to you.'}
          onPress={() => open({ kind: 'reason' })} />
      </View>
    </>
  );
}

function JournalItem({ date, entry, edit }: { date: string; entry: Entry; edit: () => void }) {
  return (
    <Pressable accessibilityRole="button" onPress={edit} style={({ pressed }) => [s.card, pressed && s.pressed]}>
      <View style={s.row}>
        <Face mood={entry.mood} size={40} />
        <View style={{ flex: 1 }}>
          <Text style={s.strong}>{moods[entry.mood]}</Text>
          <Text style={s.small}>{displayDay(new Date(`${date}T12:00:00`))}</Text>
        </View>
        <Pencil color={colors.green} size={17} />
      </View>
      {entry.note ? <Text style={s.body}>{entry.note}</Text> : null}
    </Pressable>
  );
}

export function Journal({ data, today, open }: ScreenProps) {
  const dates = Object.keys(data.entries).sort().reverse();
  return (
    <View style={s.page}>
      <Text style={s.title}>Journal</Text>
      {!dates.length && (
        <View style={[s.card, { paddingVertical: 32 }]}>
          <BookOpen color={colors.green} size={30} />
          <Text style={s.heading}>A place to reflect</Text>
          <Text style={s.body}>Choose a mood and jot down anything you want to remember. Your daily check-ins will appear here.</Text>
        </View>
      )}
      {!data.entries[today] && <Action onPress={() => open({ kind: 'entry', date: today })}>Check in today</Action>}
      {dates.map(date => (
        <JournalItem key={date} date={date} entry={data.entries[date]} edit={() => open({ kind: 'entry', date })} />
      ))}
    </View>
  );
}

export function Progress({ data, now, open }: ScreenProps) {
  const { start } = data.profile;
  const { days } = elapsed(start, now);
  const { goals, next } = milestones(days);
  const count = Object.keys(data.entries).length;
  return (
    <View style={s.page}>
      <Text style={s.title}>Progress</Text>
      <View style={[s.card, { backgroundColor: colors.mint, borderWidth: 0 }]}>
        <View style={s.between}>
          <Text style={s.heading}>{days} {days === 1 ? 'day' : 'days'} sober</Text>
          <Trophy color={colors.green} size={28} />
        </View>
        <Text style={s.body}>{start === null ? 'Set your start date to track your milestones.' :
          `Since ${displayDay(new Date(start))} • ${count} ${count === 1 ? 'check-in' : 'check-ins'}`}</Text>
        <Action onPress={() => open({ kind: 'date' })}>{start === null ? 'Set my sober date' : 'Edit sober date'}</Action>
      </View>
      <Text style={s.heading}>Milestones</Text>
      {goals.map(goal => (
        <View key={goal} style={s.row}>
          <View style={[s.icon, { backgroundColor: goal <= days ? colors.green : goal === next ? '#ffe1be' : '#eeeee6' }]}>
            {goal <= days ? <Check color={colors.white} size={22} /> :
              <Flag color={goal === next ? colors.accent : colors.muted} size={19} />}
          </View>
          <Text style={[s.strong, { flex: 1 }]}>{goal === 1 ? 'First 24 hours' : `${goal} days`}</Text>
          <Text style={s.small}>{goal <= days ? 'Reached' : goal === next ? 'Up next' : ''}</Text>
        </View>
      ))}
    </View>
  );
}

export function Support({ data: { profile }, open }: ScreenProps) {
  return (
    <View style={s.page}>
      <Text style={s.title}>Support</Text>
      <Text style={s.heading}>Just this moment.</Text>
      <Text style={s.body}>If you can, step away from what triggered the urge. Take a sip of water, feel your feet on the floor, and give yourself a minute.</Text>
      <BreathingCard onPress={() => open({ kind: 'breathe' })} />
      <View style={s.card}>
        <Row icon={Heart} title="My reason" detail={profile.reason || 'What are you choosing sobriety for?'} onPress={() => open({ kind: 'reason' })} />
        <View style={s.rule} />
        <Row icon={Phone} title={profile.phone ? 'My support person' : 'Add a support number'}
          detail={profile.phone || 'Choose someone you trust.'} onPress={() => open({ kind: 'phone' })} />
        {profile.phone ? <Action onPress={() => Linking.openURL(`tel:${profile.phone}`).catch(() => {
          alert(`Call ${profile.phone} from your phone.`);
        })}>Call my support person</Action> : null}
      </View>
      <View style={s.row}>
        <LifeBuoy color={colors.green} size={23} />
        <Text style={s.strong}>When to get medical help</Text>
      </View>
      <Text style={s.body}>Stopping alcohol or benzodiazepines suddenly can be dangerous if you’re physically dependent. Ask a clinician about stopping safely. For a seizure, hallucinations, severe confusion, or immediate danger, call local emergency services now.</Text>
    </View>
  );
}
