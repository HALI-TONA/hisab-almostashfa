import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../theme';
import Icon, { IconName } from './Icon';

export type TabKey =
  | 'home'
  | 'treasury'
  | 'income'
  | 'expenses'
  | 'inventory'
  | 'workers'
  | 'report';

const TABS: { key: TabKey; label: string; icon: IconName }[] = [
  { key: 'home', label: 'الرئيسية', icon: 'home' },
  { key: 'treasury', label: 'الخزينة', icon: 'wallet' },
  { key: 'income', label: 'الإيرادات', icon: 'arrowDownLeft' },
  { key: 'expenses', label: 'المصاريف', icon: 'receipt' },
  { key: 'inventory', label: 'المخزون', icon: 'cube' },
  { key: 'workers', label: 'العمال', icon: 'users' },
  { key: 'report', label: 'التقرير', icon: 'chart' },
];

export default function TabBar({
  active,
  onChange,
}: {
  active: TabKey;
  onChange: (tab: TabKey) => void;
}) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.wrap, { paddingBottom: Math.max(insets.bottom, 10) }]}>
      <View style={styles.bar}>
        {TABS.map((t) => {
          const selected = t.key === active;
          return (
            <Pressable
              key={t.key}
              accessibilityRole="tab"
              accessibilityState={{ selected }}
              accessibilityLabel={t.label}
              onPress={() => onChange(t.key)}
              style={({ pressed }) => [styles.tab, pressed && { opacity: 0.75 }]}
            >
              {selected ? (
                <View style={styles.bubble}>
                  <Icon name={t.icon} size={21} color={colors.primary} strokeWidth={2.3} />
                </View>
              ) : (
                <View style={styles.iconPlain}>
                  <Icon name={t.icon} size={21} color="#D5C5B8" strokeWidth={1.9} />
                </View>
              )}
              <Text
                numberOfLines={1}
                style={[styles.label, selected && styles.labelActive]}
              >
                {t.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    paddingHorizontal: 14,
    paddingTop: 8,
    backgroundColor: 'transparent',
  },
  bar: {
    flexDirection: 'row-reverse',
    backgroundColor: '#3A2A22',
    borderRadius: 32,
    paddingHorizontal: 6,
    paddingVertical: 8,
    alignItems: 'center',
    ...({
      boxShadow: '0 12px 28px rgba(43,28,21,0.28)',
      elevation: 8,
    } as object),
  },
  tab: {
    flex: 1,
    minHeight: 56,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    paddingHorizontal: 2,
  },
  bubble: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconPlain: {
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontSize: 9.5,
    fontWeight: '500',
    color: '#C9B8AA',
  },
  labelActive: {
    color: colors.surface,
    fontWeight: '700',
  },
});
