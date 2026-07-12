import { Pressable, StyleSheet, Text } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';

import { colors } from '../theme/colors';

type IconName = ComponentProps<typeof MaterialCommunityIcons>['name'];

type IconButtonProps = {
  icon: IconName;
  label: string;
  onPress: () => void;
  tone?: 'default' | 'accent' | 'quiet';
  disabled?: boolean;
};

export function IconButton({ icon, label, onPress, tone = 'default', disabled = false }: IconButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        tone === 'accent' && styles.accent,
        tone === 'quiet' && styles.quiet,
        disabled && styles.disabled,
        pressed && !disabled && styles.pressed
      ]}
    >
      <MaterialCommunityIcons name={icon} color={disabled ? colors.dim : colors.text} size={20} />
      <Text style={[styles.label, disabled && styles.disabledLabel]} numberOfLines={1}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 46,
    borderRadius: 8,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: colors.panelRaised,
    borderWidth: 1,
    borderColor: colors.line
  },
  accent: {
    backgroundColor: colors.ember,
    borderColor: colors.ember
  },
  quiet: {
    backgroundColor: 'transparent'
  },
  disabled: {
    opacity: 0.5
  },
  pressed: {
    opacity: 0.78
  },
  label: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '800'
  },
  disabledLabel: {
    color: colors.dim
  }
});
