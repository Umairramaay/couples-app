import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors } from '../../styles/tokens';

interface EmptyProps {
  icon?: string;
  title: string;
  subtitle?: string;
}

export default function Empty({ icon = '✦', title, subtitle }: EmptyProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.icon}>{icon}</Text>
      <Text style={styles.title}>{title}</Text>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 48,
    paddingHorizontal: 24,
  },
  icon: {
    fontSize: 32,
    marginBottom: 12,
    color: colors.ink4,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.ink2,
    textAlign: 'center',
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 14,
    color: colors.ink3,
    textAlign: 'center',
    lineHeight: 20,
  },
});
