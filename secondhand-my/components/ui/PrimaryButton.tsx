import type { LucideIcon } from 'lucide-react-native';
import { Pressable, StyleSheet, Text } from 'react-native';

import { colors, radii } from '../../constants/theme';

type PrimaryButtonProps = {
  disabled?: boolean;
  icon?: LucideIcon;
  label: string;
  onPress?: () => void;
  variant?: 'primary' | 'outline';
};

export function PrimaryButton({ disabled, icon: Icon, label, onPress, variant = 'primary' }: PrimaryButtonProps) {
  const isOutline = variant === 'outline';

  return (
    <Pressable
      disabled={disabled}
      onPress={onPress}
      style={[styles.button, isOutline && styles.outline, disabled && styles.disabled]}
    >
      {Icon ? <Icon color={isOutline ? colors.ink : colors.card} size={18} strokeWidth={2.5} /> : null}
      <Text style={[styles.label, isOutline && styles.outlineLabel]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: radii.sm,
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'center',
    minHeight: 48,
    paddingHorizontal: 24,
  },
  disabled: {
    backgroundColor: colors.primaryDisabled,
    borderColor: colors.primaryDisabled,
  },
  label: {
    color: colors.card,
    fontSize: 16,
    fontWeight: '500',
  },
  outline: {
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderWidth: 1,
  },
  outlineLabel: {
    color: colors.ink,
  },
});
