import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, radii } from '../../styles/tokens';

interface ScopeChipProps {
  scope: 'user' | 'couple';
  label?: string;
}

export default function ScopeChip({ scope, label }: ScopeChipProps) {
  const isCouple = scope === 'couple';
  const displayLabel = label ?? (isCouple ? 'Together' : 'Personal');

  return (
    <View style={[styles.chip, isCouple ? styles.coupleChip : styles.personalChip]}>
      <Text style={[styles.label, isCouple ? styles.coupleLabel : styles.personalLabel]}>
        {displayLabel}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radii.sm,
    alignSelf: 'flex-start',
  },
  coupleChip: {
    backgroundColor: colors.coupleSoft,
  },
  personalChip: {
    backgroundColor: colors.personalSoft,
  },
  label: {
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 0.4,
    textTransform: 'uppercase',
  },
  coupleLabel: {
    color: colors.couple,
  },
  personalLabel: {
    color: colors.personal,
  },
});
