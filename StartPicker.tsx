import DateTimePicker from '@react-native-community/datetimepicker';
import { Platform } from 'react-native';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { displayDay } from './journey';
import { colors, s } from './ui';

export type PickerProps = { value: Date; onChange: (date: Date) => void };

export default function StartPicker({ value, onChange }: PickerProps) {
  const [mode, setMode] = useState<'date' | 'time'>('date');
  const [show, setShow] = useState(Platform.OS === 'ios');
  return (
    <View>
      <View style={s.row}>
        {(['date', 'time'] as const).map(field => (
          <Pressable key={field} accessibilityRole="button" accessibilityState={{ selected: field === mode }}
            style={{ flex: 1, alignItems: 'center', backgroundColor: field === mode ? colors.mint : colors.white,
              paddingVertical: 13, borderRadius: 14 }}
            onPress={() => { setMode(field); setShow(true); }}>
            <Text style={s.strong}>{field === 'date' ? displayDay(value) :
              value.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}</Text>
          </Pressable>
        ))}
      </View>
      {show && <DateTimePicker key={mode} value={value} mode={mode}
        themeVariant="light" display="spinner" maximumDate={mode === 'date' ? new Date() : undefined}
        minimumDate={mode === 'date' ? new Date(1900, 0, 1) : undefined}
        onDismiss={() => setShow(false)}
        onValueChange={(_, date) => {
          if (Platform.OS !== 'ios') setShow(false);
          onChange(date);
        }} />}
    </View>
  );
}
