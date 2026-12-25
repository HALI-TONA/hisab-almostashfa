import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, Field } from '../components/ui';
import { colors, radius } from '../theme';

export default function PinLockScreen({
  onUnlock,
  pin,
}: {
  onUnlock: () => void;
  pin: string;
}) {
  const insets = useSafeAreaInsets();
  const [value, setValue] = useState('');
  const [error, setError] = useState<string | null>(null);

  function submit() {
    if (value === pin) {
      setError(null);
      onUnlock();
    } else {
      setError('الرمز غير صحيح');
      setValue('');
    }
  }

  return (
    <View style={[styles.root, { paddingTop: insets.top + 24 }]}>
      <View style={styles.card}>
        <Text style={styles.title}>قفل التطبيق</Text>
        <Text style={styles.hint}>أدخل رمز PIN لفتح التطبيق</Text>
        <Field
          label="رمز PIN"
          value={value}
          onChangeText={(v) => {
            setValue(v.replace(/[^0-9]/g, ''));
            setError(null);
          }}
          placeholder="••••"
          keyboardType="number-pad"
          secureTextEntry
          maxLength={8}
        />
        {error ? <Text style={styles.error}>{error}</Text> : null}
        <Button label="فتح" onPress={submit} variant="primary" />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    backgroundColor: colors.bg,
  },
  card: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 20,
    gap: 12,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: colors.ink,
    textAlign: 'center',
  },
  hint: {
    fontSize: 14,
    color: colors.muted,
    textAlign: 'center',
  },
  error: {
    fontSize: 13,
    color: colors.danger,
    textAlign: 'center',
  },
});
