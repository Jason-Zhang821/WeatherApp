import { StyleSheet, Text, View } from 'react-native';

import { colors } from '../../constants/theme';
import type { ListingStatus } from '../../types';

type StatusBadgeProps = {
  status: ListingStatus;
};

export function StatusBadge({ status }: StatusBadgeProps) {
  const label = status === 'active' ? 'Available' : status === 'reserved' ? 'Reserved' : 'Sold';
  const isReserved = status === 'reserved';
  const isSold = status === 'sold';

  return (
    <View style={[styles.badge, isReserved && styles.reserved, isSold && styles.sold]}>
      <Text style={[styles.text, isReserved && styles.reservedText, isSold && styles.soldText]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignItems: 'center',
    backgroundColor: colors.surfaceStrong,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  reserved: {
    backgroundColor: colors.warningSoft,
  },
  reservedText: {
    color: colors.warning,
  },
  sold: {
    backgroundColor: '#eef1f3',
  },
  soldText: {
    color: colors.muted,
  },
  text: {
    color: colors.ink,
    fontSize: 11,
    fontWeight: '600',
  },
});
