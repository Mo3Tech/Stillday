import { useEffect, useState } from 'react';
import { ActivityIndicator, AppState, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useFonts } from 'expo-font';
import { BookOpen, ChartNoAxesColumn, LifeBuoy, Sunrise } from 'lucide-react-native';
import { localDay, type Journey } from './journey';
import { Journal, Progress, Support, Today, type Sheet } from './screens';
import { Sheets } from './Sheets';
import { loadJourney } from './storage';
import { Action, colors, font, s } from './ui';

const tabs = [
  { name: 'Today', Icon: Sunrise, Screen: Today },
  { name: 'Journal', Icon: BookOpen, Screen: Journal },
  { name: 'Progress', Icon: ChartNoAxesColumn, Screen: Progress },
  { name: 'Support', Icon: LifeBuoy, Screen: Support },
];

function Stillday() {
  const { top, bottom } = useSafeAreaInsets();
  const [fonts, fontError] = useFonts({
    DM: require('@expo-google-fonts/dm-sans/400Regular/DMSans_400Regular.ttf'),
    DMBold: require('@expo-google-fonts/dm-sans/600SemiBold/DMSans_600SemiBold.ttf'),
    Fraunces: require('@expo-google-fonts/fraunces/500Medium/Fraunces_500Medium.ttf'),
  });
  const [tab, setTab] = useState(0);
  const [sheet, setSheet] = useState<Sheet | null>(null);
  const [now, setNow] = useState(Date.now);
  const [data, setData] = useState<Journey>();
  const [loadError, setLoadError] = useState(false);

  async function load() {
    setLoadError(false);
    try {
      setData(await loadJourney());
    } catch {
      setLoadError(true);
    }
  }
  useEffect(() => { void load(); }, []);
  const showingTimer = tab === 0 && data?.profile.start != null && !sheet;
  useEffect(() => {
    const refresh = () => setNow(Date.now());
    refresh();
    const timer = setInterval(refresh, showingTimer ? 1000 : 30_000);
    const sub = AppState.addEventListener('change', state => {
      if (state === 'active') refresh();
    });
    return () => { clearInterval(timer); sub.remove(); };
  }, [showingTimer, tab]);

  if (loadError) {
    return (
      <View style={[s.page, { flex: 1, justifyContent: 'center' }]}>
        <Text style={s.heading}>Couldn’t open your data.</Text>
        <Text style={s.body}>Check that local storage is available. Your entries haven’t been overwritten.</Text>
        <Action onPress={load}>Try again</Action>
      </View>
    );
  }
  if (!data || (!fonts && !fontError)) return <ActivityIndicator style={{ flex: 1 }} color={colors.green} />;

  const { Screen } = tabs[tab];
  return (
    <>
      <ScrollView key={tab} style={{ flex: 1 }} contentContainerStyle={{ paddingTop: tab === 0 ? 0 : top }}
        showsVerticalScrollIndicator={false} contentInsetAdjustmentBehavior="never">
        <Screen top={top} data={data} today={localDay(new Date(now))} now={now} open={setSheet} />
      </ScrollView>
      <View style={{ flexDirection: 'row', backgroundColor: colors.white, paddingTop: 6,
        borderTopWidth: 1, borderColor: colors.line, paddingBottom: Math.max(10, bottom) }}>
        {tabs.map(({ name, Icon }, i) => {
          const active = i === tab;
          const color = active ? colors.green : '#66756f';
          return (
            <Pressable key={name} accessibilityRole="tab" accessibilityState={{ selected: active }}
              onPress={() => setTab(i)}
              style={({ pressed }) => [{ flex: 1, paddingVertical: 5, alignItems: 'center', gap: 4 }, pressed && s.pressed]}>
              <Icon size={24} color={color} strokeWidth={active ? 2.35 : 1.7} />
              <Text style={{ color, fontSize: 13, fontFamily: active ? font.bold : font.body }}>{name}</Text>
            </Pressable>
          );
        })}
      </View>
      {sheet && <Sheets key={sheet.kind} sheet={sheet} data={data} update={setData} open={setSheet} />}
    </>
  );
}

export default function App() {
  return (
    <SafeAreaProvider style={{ backgroundColor: '#e0e9e4', alignItems: 'center' }}>
      <StatusBar style="dark" />
      <View style={{ flex: 1, width: '100%', maxWidth: 480, backgroundColor: colors.paper }}>
        <Stillday />
      </View>
    </SafeAreaProvider>
  );
}
