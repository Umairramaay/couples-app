import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, radii } from '../../styles/tokens';

interface AvatarProps {
  name: string;
  size?: number;
  color?: string;
}

export default function Avatar({ name, size = 40, color = colors.couple }: AvatarProps) {
  const initial = name ? name.charAt(0).toUpperCase() : '?';
  const fontSize = size * 0.42;

  return (
    <View
      style={[
        styles.container,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: color + '33',
          borderColor: color + '66',
        },
      ]}
    >
      <Text style={[styles.initial, { fontSize, color }]}>{initial}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  initial: {
    fontWeight: '700',
  },
});
