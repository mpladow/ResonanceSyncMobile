import { StyleSheet, Text, View } from 'react-native';

import { colors } from '../theme/colors';
import type { BoardCounter } from '../types/game';

type CounterChipProps = {
  counter: BoardCounter;
  compact?: boolean;
};

export function CounterChip({ counter, compact = false }: CounterChipProps) {
  return (
    <View style={[styles.chip, compact && styles.compact, { backgroundColor: counter.color }]}>
      <Text style={[styles.label, compact && styles.compactLabel]} numberOfLines={1}>
        {counter.label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: {
    minWidth: 42,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: colors.text
  },
  compact: {
    minWidth: 24,
    height: 22,
    borderRadius: 11,
    paddingHorizontal: 6
  },
  label: {
    color: colors.text,
    fontSize: 13,
    fontWeight: '800'
  },
  compactLabel: {
    fontSize: 10
  }
});
