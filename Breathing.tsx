import { useEffect, useState } from 'react';
import { AccessibilityInfo, Text, View } from 'react-native';
import { Action, colors, s } from './ui';
import { pad } from './journey';

export function Breathing({ close }: { close: () => void }) {
  const [reduced, setReduced] = useState(true);
  const [since, setSince] = useState<number | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const [started, setStarted] = useState(false);
  const done = elapsed >= 60_000;
  const phase = (elapsed % 10_000) / 1000;
  const progress = phase < 4 ? phase / 4 : (10 - phase) / 6;
  const remaining = Math.ceil((60_000 - elapsed) / 1000);

  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setReduced);
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduced);
    return () => sub.remove();
  }, []);

  useEffect(() => {
    if (since === null || done) return;
    const timer = setInterval(() => {
      setElapsed(Math.min(60_000, Math.max(0, Date.now() - since)));
    }, reduced ? 200 : 40);
    return () => clearInterval(timer);
  }, [since, done, reduced]);

  function toggle() {
    if (since === null) {
      setStarted(true);
      setSince(Date.now() - elapsed);
    } else {
      setElapsed(Math.min(60_000, Math.max(0, Date.now() - since)));
      setSince(null);
    }
  }

  return (
    <>
      <Text style={s.title}>Take a minute</Text>
      <Text style={s.body}>{done ? 'You made space for yourself. What would help you through the next minute?' :
        'Breathe in gently for 4 seconds and out for 6. Go at your own pace. Stop if you feel uncomfortable.'}</Text>
      <View style={{ height: 246, justifyContent: 'center', alignItems: 'center' }}>
        <View style={{ position: 'absolute', width: 230, height: 230, borderRadius: 115, backgroundColor: colors.mint,
          transform: [{ scale: reduced ? 1 : 0.71 + progress * 0.29 }] }} />
        <View style={{ position: 'absolute', width: 156, height: 156, borderRadius: 78, backgroundColor: '#b7dfc8' }} />
        <Text accessibilityLiveRegion="polite" style={s.heading}>
          {done ? 'Well done' : since === null ? started ? 'Paused' : 'Ready?' : phase < 4 ? 'Breathe in' : 'Breathe out'}
        </Text>
        <Text style={s.body}>{Math.floor(remaining / 60)}:{pad(remaining % 60)}</Text>
      </View>
      {done ? <Action onPress={close}>Done</Action> :
        <Action onPress={toggle}>
          {since === null ? started ? 'Resume' : 'Start breathing' : 'Pause'}
        </Action>}
      {done && <Action secondary onPress={() => { setElapsed(0); setSince(Date.now()); }}>Another minute</Action>}
    </>
  );
}
