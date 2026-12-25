import { useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { CalendarDays, Heart, Phone, Trash2, X } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Breathing } from './Breathing';
import { displayDay, emptyProfile, type Entry, type Journey, type Profile } from './journey';
import type { Sheet } from './screens';
import StartPicker from './StartPicker';
import { eraseJourney, saveEntry, saveProfile } from './storage';
import { Action, colors, MoodPicker, Row, s } from './ui';

type Props = {
  sheet: Sheet;
  data: Journey;
  open: (sheet: Sheet | null) => void;
  update: (data: Journey) => void;
};

export function Sheets({ sheet, data, open, update }: Props) {
  const { top, bottom } = useSafeAreaInsets();
  const { profile, entries } = data;
  const [date, setDate] = useState(() => new Date(profile.start ?? Date.now()));
  const [reason, setReason] = useState(profile.reason);
  const [phone, setPhone] = useState(profile.phone);
  const existing = sheet.kind === 'entry' ? entries[sheet.date] : undefined;
  const [mood, setMood] = useState(sheet.kind === 'entry' ? sheet.mood ?? existing?.mood : undefined);
  const [note, setNote] = useState(existing?.note ?? '');
  const [deleting, setDeleting] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const cleanPhone = phone.replace(/[\s().-]/g, '');
  const validPhone = !phone.trim() || /^\+?\d{3,15}$/.test(cleanPhone);
  const validDate = date.getTime() <= Date.now() && date.getFullYear() >= 1900;

  function close() {
    if (!busy) open(null);
  }

  async function commit(operation: () => Promise<void>, result: Journey) {
    if (busy) return;
    setBusy(true);
    try {
      await operation();
      update(result);
      open(null);
    } catch {
      setError(true);
      setBusy(false);
    }
  }

  function change(patch: Partial<Profile>) {
    const next = { ...profile, ...patch };
    return commit(() => saveProfile(next), { ...data, profile: next });
  }

  function checkIn(key: string, value: Entry | null) {
    const next = { ...entries };
    if (value) next[key] = value;
    else delete next[key];
    return commit(() => saveEntry(key, value), { ...data, entries: next });
  }

  function content() {
    switch (sheet.kind) {
      case 'breathe':
        return <Breathing close={close} />;
      case 'date':
        return (
          <>
            <Text style={s.title}>Your sober date</Text>
            <Text style={s.body}>Choose when you started, or start right now. Changing this date keeps your journal intact.</Text>
            <StartPicker value={date} onChange={setDate} />
            {!validDate && <Text style={s.small}>Choose a date from 1900 to the present.</Text>}
            <Action disabled={!validDate || busy} onPress={() => change({ start: date.getTime() })}>Save date</Action>
            <Action secondary disabled={busy} onPress={() => setDate(new Date())}>Use current time</Action>
          </>
        );
      case 'entry':
        return deleting ? (
          <>
            <Text style={s.title}>Delete this check-in?</Text>
            <Text style={s.body}>This mood and note will be permanently deleted.</Text>
            <Action danger disabled={busy} onPress={() => checkIn(sheet.date, null)}>Delete check-in</Action>
            <Action secondary onPress={() => setDeleting(false)}>Cancel</Action>
          </>
        ) : (
          <>
            <Text style={s.label}>{displayDay(new Date(`${sheet.date}T12:00:00`))}</Text>
            <Text style={s.heading}>How are you feeling?</Text>
            <MoodPicker selected={mood} onSelect={setMood} />
            <Text style={s.strong}>A note to yourself (optional)</Text>
            <TextInput style={[s.input, { minHeight: 110 }]} value={note} onChangeText={setNote}
              multiline textAlignVertical="top" maxLength={400} accessibilityLabel="Journal note"
              placeholderTextColor={colors.muted} placeholder="What’s on your mind?" />
            <Action disabled={busy || mood === undefined} onPress={() => {
              if (mood !== undefined) checkIn(sheet.date, { mood, note: note.trim() });
            }}>Save check-in</Action>
            {existing && (
              <Pressable accessibilityRole="button" onPress={() => setDeleting(true)} style={{ padding: 10 }}>
                <Text style={[s.strong, { textAlign: 'center', color: '#a3372c' }]}>Delete check-in</Text>
              </Pressable>
            )}
          </>
        );
      case 'reason':
        return (
          <>
            <Text style={s.title}>My reason</Text>
            <Text style={s.body}>What do you want to be present for? Your words will appear on Today and Support.</Text>
            <TextInput style={[s.input, { minHeight: 120 }]} value={reason} onChangeText={setReason}
              multiline textAlignVertical="top" maxLength={200} accessibilityLabel="My reason"
              placeholderTextColor={colors.muted} placeholder="I’m choosing this because…" />
            <Action disabled={busy} onPress={() => change({ reason: reason.trim() })}>Save reason</Action>
          </>
        );
      case 'phone':
        return (
          <>
            <Text style={s.title}>Support number</Text>
            <Text style={s.body}>Add someone you can call when things get hard. You decide when to call. Clear the number to remove it.</Text>
            <TextInput style={s.input} value={phone} onChangeText={setPhone} keyboardType="phone-pad"
              maxLength={28} placeholder="Phone number" accessibilityLabel="Phone number" placeholderTextColor={colors.muted} />
            {!validPhone && <Text style={s.small}>Enter a phone number with 3 to 15 digits.</Text>}
            <Action disabled={busy || !validPhone} onPress={() => change({ phone: cleanPhone })}>Save number</Action>
          </>
        );
      case 'settings':
        return (
          <>
            <Text style={s.title}>Settings</Text>
            <Row icon={CalendarDays} title="Sober date" detail={profile.start === null ? 'Not set' : displayDay(new Date(profile.start))}
              onPress={() => open({ kind: 'date' })} />
            <Row icon={Heart} title="My reason" onPress={() => open({ kind: 'reason' })} />
            <Row icon={Phone} title="Support number" onPress={() => open({ kind: 'phone' })} />
            <View style={s.rule} />
            <Text style={s.strong}>Privacy</Text>
            <Text style={s.small}>{Platform.OS === 'web'
              ? 'This preview stores entries in this browser, without encryption. Use the iPhone app for sensitive notes.'
              : 'Stillday stores your data in the device Keychain, without an account or cloud sync. It may remain after uninstalling. Erase it here before removing the app.'}</Text>
            <Row icon={Trash2} title="Erase all data" onPress={() => open({ kind: 'erase' })} />
          </>
        );
      case 'erase':
        return (
          <>
            <Text style={s.title}>Erase all data?</Text>
            <Text style={s.body}>This permanently deletes your sober date, journal, reason, and support number on this device. It can’t be undone.</Text>
            <Action danger disabled={busy} onPress={() => commit(eraseJourney, { profile: emptyProfile, entries: {} })}>
              Erase everything
            </Action>
            <Action secondary disabled={busy} onPress={close}>Cancel</Action>
          </>
        );
    }
  }

  return (
    <Modal transparent visible animationType="fade" onRequestClose={close}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1, justifyContent: 'flex-end', alignItems: 'center', paddingTop: top + 12, backgroundColor: '#0b2d2966' }}>
        <View style={{ width: '100%', maxWidth: 480, maxHeight: '100%', backgroundColor: colors.paper, borderTopLeftRadius: 28, borderTopRightRadius: 28 }}>
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={[s.page, { paddingTop: 12, paddingBottom: bottom + 24 }]}>
            <Pressable accessibilityLabel="Close" accessibilityRole="button" onPress={close} disabled={busy}
              style={({ pressed }) => [s.icon, { alignSelf: 'flex-end', marginBottom: -12 }, pressed && s.pressed]}>
              <X color={colors.ink} size={21} />
            </Pressable>
            {content()}
            {error && <Text accessibilityRole="alert" style={s.body}>Couldn’t finish saving changes. Check device storage and try again.</Text>}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
