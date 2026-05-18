import { router } from 'expo-router';
import { MapPin, Plus } from 'lucide-react-native';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { AddressCard } from '../../components/address/AddressCard';
import { AuthRequired } from '../../components/ui/AuthRequired';
import { EmptyState } from '../../components/ui/EmptyState';
import { PrimaryButton } from '../../components/ui/PrimaryButton';
import { colors } from '../../constants/theme';
import { useAddressStore } from '../../stores/addressStore';
import { useAuthStore } from '../../stores/authStore';

export default function AddressListScreen() {
  const user = useAuthStore((state) => state.user);
  const addresses = useAddressStore((state) => state.addresses);
  const setDefaultAddress = useAddressStore((state) => state.setDefaultAddress);

  if (!user) {
    return (
      <AuthRequired
        message="Log in to save delivery and meetup addresses to your profile."
        title="Addresses need an account"
      />
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.header}>
        <Text style={styles.eyebrow}>Delivery and meetup</Text>
        <Text style={styles.title}>Manage addresses</Text>
        <Text style={styles.subtitle}>Choose where sellers should deliver or where you prefer to meet.</Text>
      </View>

      <PrimaryButton icon={Plus} label="Add new address" onPress={() => router.push('/address/edit')} />

      {addresses.length === 0 ? (
        <EmptyState
          icon={MapPin}
          message="Add your first address so checkout and meetup flows can use it."
          title="No addresses yet"
        />
      ) : (
        <View style={styles.list}>
          {addresses.map((address) => (
            <AddressCard
              address={address}
              key={address.id}
              onSelect={() => setDefaultAddress(address.id)}
            />
          ))}
        </View>
      )}

      {addresses.length > 0 ? <Text style={styles.hint}>Tap an address to make it your default.</Text> : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.background,
    gap: 14,
    padding: 16,
    paddingBottom: 28,
  },
  eyebrow: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  header: {
    gap: 5,
  },
  hint: {
    color: colors.muted,
    fontSize: 13,
    fontWeight: '700',
    lineHeight: 19,
    textAlign: 'center',
  },
  list: {
    gap: 10,
  },
  subtitle: {
    color: colors.muted,
    fontSize: 14,
    lineHeight: 21,
  },
  title: {
    color: colors.ink,
    fontSize: 28,
    fontWeight: '600',
  },
});
