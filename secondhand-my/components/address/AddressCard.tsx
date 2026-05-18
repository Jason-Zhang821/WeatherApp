import { Link } from 'expo-router';
import { CheckCircle2, MapPin, Pencil } from 'lucide-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, radii } from '../../constants/theme';
import type { UserAddress } from '../../types';

type AddressCardProps = {
  address: UserAddress;
  onSelect?: () => void;
  selectable?: boolean;
};

export function AddressCard({ address, onSelect, selectable = false }: AddressCardProps) {
  return (
    <Pressable onPress={onSelect} style={styles.card}>
      <View style={styles.iconBox}>
        <MapPin color={colors.primary} size={20} strokeWidth={2.5} />
      </View>

      <View style={styles.body}>
        <View style={styles.header}>
          <Text numberOfLines={1} style={styles.label}>
            {address.label}
          </Text>
          {address.isDefault ? (
            <View style={styles.defaultPill}>
              <CheckCircle2 color={colors.primary} size={12} strokeWidth={2.8} />
              <Text style={styles.defaultText}>Default</Text>
            </View>
          ) : null}
        </View>

        <Text style={styles.receiver}>
          {address.receiverName} · {address.phone}
        </Text>
        <Text style={styles.addressText}>
          {address.line1}
          {address.line2 ? `, ${address.line2}` : ''}
        </Text>
        <Text style={styles.addressText}>
          {address.postalCode} {address.city}, {address.state}
        </Text>
        {address.notes ? <Text style={styles.notes}>{address.notes}</Text> : null}
      </View>

      {!selectable ? (
        <Link asChild href={`/address/edit?id=${address.id}`}>
          <Pressable style={styles.editButton}>
            <Pencil color={colors.muted} size={17} strokeWidth={2.4} />
          </Pressable>
        </Link>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  addressText: {
    color: colors.muted,
    fontSize: 13,
    lineHeight: 19,
  },
  body: {
    flex: 1,
    gap: 3,
  },
  card: {
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderRadius: radii.md,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 12,
    padding: 13,
  },
  defaultPill: {
    alignItems: 'center',
    backgroundColor: colors.primarySoft,
    borderRadius: radii.sm,
    flexDirection: 'row',
    gap: 4,
    paddingHorizontal: 7,
    paddingVertical: 4,
  },
  defaultText: {
    color: colors.primary,
    fontSize: 11,
    fontWeight: '900',
  },
  editButton: {
    alignItems: 'center',
    height: 34,
    justifyContent: 'center',
    width: 34,
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  iconBox: {
    alignItems: 'center',
    backgroundColor: colors.primarySoft,
    borderRadius: radii.md,
    height: 42,
    justifyContent: 'center',
    width: 42,
  },
  label: {
    color: colors.ink,
    flex: 1,
    fontSize: 16,
    fontWeight: '900',
  },
  notes: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: '800',
    marginTop: 2,
  },
  receiver: {
    color: colors.ink,
    fontSize: 13,
    fontWeight: '800',
  },
});
