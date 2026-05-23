import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, radii } from '../../styles/tokens';

type Status = 'active' | 'pending' | 'planned' | 'completed' | 'canceled' | 'archived' | 'ended';

interface StatusChipProps {
  status: Status;
}

const statusConfig: Record<Status, { bg: string; fg: string; label: string }> = {
  active:    { bg: colors.personalSoft, fg: colors.personal,  label: 'Active' },
  pending:   { bg: '#1e1e28',           fg: colors.ink3,      label: 'Pending' },
  planned:   { bg: colors.coupleSoft,   fg: colors.couple,    label: 'Planned' },
  completed: { bg: colors.personalSoft, fg: colors.personal,  label: 'Done' },
  canceled:  { bg: colors.coupleSoft,   fg: colors.ink4,      label: 'Canceled' },
  archived:  { bg: colors.surface,      fg: colors.ink4,      label: 'Archived' },
  ended:     { bg: colors.surface,      fg: colors.ink4,      label: 'Ended' },
};

export default function StatusChip({ status }: StatusChipProps) {
  const cfg = statusConfig[status] ?? statusConfig.pending;

  return (
    <View style={[styles.chip, { backgroundColor: cfg.bg }]}>
      <Text style={[styles.label, { color: cfg.fg }]}>{cfg.label}</Text>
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
  label: {
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 0.4,
    textTransform: 'uppercase',
  },
});
