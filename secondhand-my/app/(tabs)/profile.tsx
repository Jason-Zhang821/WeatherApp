import { Link, router } from 'expo-router';
import { Languages, MapPin } from 'lucide-react-native';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { AddressCard } from '../../components/address/AddressCard';
import { AuthRequired } from '../../components/ui/AuthRequired';
import { PrimaryButton } from '../../components/ui/PrimaryButton';
import { colors } from '../../constants/theme';
import { initials } from '../../lib/helpers';
import { LANGUAGES } from '../../lib/translation';
import { useAddressStore } from '../../stores/addressStore';
import { useAuthStore } from '../../stores/authStore';
import { useListingStore } from '../../stores/listingStore';
import type { ListingStatus } from '../../types';

const STATUS_ACTIONS: Array<{ label: string; value: ListingStatus }> = [
  { label: 'Active', value: 'active' },
  { label: 'Reserved', value: 'reserved' },
  { label: 'Sold', value: 'sold' },
];

export default function ProfileScreen() {
  const { setPreferredLanguage, signOut, user } = useAuthStore();
  const listings = useListingStore((state) => state.listings);
  const updateListingStatus = useListingStore((state) => state.updateListingStatus);
  const defaultAddress = useAddressStore((state) => state.getDefaultAddress());
  const myListings = listings.filter((listing) => listing.sellerId === user?.id);
  const activeListings = myListings.filter((listing) => listing.status === 'active').length;

  const handleSignOut = async () => {
    await signOut();
    router.replace('/(auth)/login');
  };

  if (!user) {
    return (
      <AuthRequired
        message="Log in to manage your listings, profile, and seller status."
        title="Profile needs an account"
      />
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.profileHeader}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{initials(user.name) || 'S'}</Text>
        </View>
        <View>
          <Text style={styles.name}>{user.name}</Text>
          <Text style={styles.email}>{user.email}</Text>
        </View>
      </View>

      <View style={styles.statsRow}>
        <View style={styles.statBox}>
          <Text style={styles.statValue}>{activeListings}</Text>
          <Text style={styles.statLabel}>Active listings</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={styles.statValue}>4.8</Text>
          <Text style={styles.statLabel}>Seller rating</Text>
        </View>
      </View>

      <View style={styles.panel}>
        <Text style={styles.panelTitle}>Seller checklist</Text>
        <Text style={styles.panelText}>Keep pickup spots public, confirm item condition, and archive sold items.</Text>
      </View>

      <View style={styles.panel}>
        <View style={styles.languageHeader}>
          <View style={styles.languageIcon}>
            <Languages color={colors.primary} size={20} strokeWidth={2.5} />
          </View>
          <View>
            <Text style={styles.panelTitle}>My language</Text>
            <Text style={styles.panelText}>Shown in chat so others can translate before replying.</Text>
          </View>
        </View>
        <View style={styles.languageOptions}>
          {LANGUAGES.map((language) => {
            const selected = user.preferredLanguage === language.code;
            return (
              <Pressable
                key={language.code}
                onPress={() => setPreferredLanguage(language.code)}
                style={selected ? styles.languageChipActive : styles.languageChip}
              >
                <Text style={selected ? styles.languageChipTextActive : styles.languageChipText}>
                  {language.nativeLabel}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={styles.panel}>
        <View style={styles.panelHeader}>
          <View>
            <Text style={styles.panelTitle}>Default address</Text>
            <Text style={styles.panelText}>Used for delivery and meetup selection.</Text>
          </View>
          <Link href="/address" style={styles.panelLink}>
            Manage
          </Link>
        </View>

        {defaultAddress ? (
          <AddressCard address={defaultAddress} />
        ) : (
          <View style={styles.addressEmpty}>
            <MapPin color={colors.primary} size={22} strokeWidth={2.5} />
            <Text style={styles.panelText}>No address selected yet.</Text>
            <PrimaryButton label="Add address" onPress={() => router.push('/address/edit')} />
          </View>
        )}
      </View>

      <View style={styles.panel}>
        <View style={styles.panelHeader}>
          <Text style={styles.panelTitle}>My listings</Text>
          <Link href="/(tabs)/sell" style={styles.panelLink}>
            Add
          </Link>
        </View>

        {myListings.length === 0 ? (
          <Text style={styles.panelText}>You have not published anything yet.</Text>
        ) : (
          myListings.map((listing) => (
            <View key={listing.id} style={styles.listingRow}>
              <View style={styles.listingInfo}>
                <Text numberOfLines={1} style={styles.listingTitle}>
                  {listing.title}
                </Text>
                <Text style={styles.listingMeta}>{listing.status}</Text>
              </View>
              <View style={styles.statusActions}>
                {STATUS_ACTIONS.map((action) => (
                  <Pressable
                    key={action.value}
                    onPress={() => updateListingStatus(listing.id, action.value)}
                    style={[styles.statusButton, listing.status === action.value && styles.statusButtonActive]}
                  >
                    <Text
                      style={[
                        styles.statusButtonText,
                        listing.status === action.value && styles.statusButtonTextActive,
                      ]}
                    >
                      {action.label}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>
          ))
        )}
      </View>

      <Pressable onPress={handleSignOut} style={styles.secondaryButton}>
        <Text style={styles.secondaryText}>Log out</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 16,
    padding: 16,
    paddingBottom: 28,
  },
  profileHeader: {
    alignItems: 'center',
    backgroundColor: colors.card,
    borderColor: colors.borderSoft,
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 14,
    padding: 16,
  },
  avatar: {
    alignItems: 'center',
    backgroundColor: colors.primarySoft,
    borderRadius: 32,
    height: 64,
    justifyContent: 'center',
    width: 64,
  },
  avatarText: {
    color: colors.primary,
    fontSize: 22,
    fontWeight: '600',
  },
  addressEmpty: {
    alignItems: 'center',
    gap: 10,
    paddingVertical: 10,
  },
  name: {
    color: colors.ink,
    fontSize: 22,
    fontWeight: '600',
  },
  email: {
    color: colors.muted,
    fontSize: 14,
    marginTop: 2,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  statBox: {
    backgroundColor: colors.card,
    borderColor: colors.borderSoft,
    borderRadius: 8,
    borderWidth: 1,
    flex: 1,
    padding: 14,
  },
  statValue: {
    color: colors.primary,
    fontSize: 26,
    fontWeight: '600',
  },
  statLabel: {
    color: colors.muted,
    fontSize: 13,
    fontWeight: '700',
    marginTop: 2,
  },
  panel: {
    backgroundColor: colors.card,
    borderColor: colors.borderSoft,
    borderRadius: 8,
    borderWidth: 1,
    gap: 6,
    padding: 16,
  },
  panelTitle: {
    color: colors.ink,
    fontSize: 17,
    fontWeight: '600',
  },
  panelHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  panelLink: {
    color: colors.primary,
    fontSize: 15,
    fontWeight: '600',
  },
  panelText: {
    color: colors.muted,
    fontSize: 14,
    lineHeight: 21,
  },
  languageChip: {
    alignItems: 'center',
    borderColor: colors.border,
    borderRadius: 999,
    borderWidth: 1,
    flex: 1,
    paddingHorizontal: 10,
    paddingVertical: 10,
  },
  languageChipActive: {
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderColor: colors.primary,
    borderRadius: 999,
    borderWidth: 1,
    flex: 1,
    paddingHorizontal: 10,
    paddingVertical: 10,
  },
  languageChipText: {
    color: colors.ink,
    fontSize: 13,
    fontWeight: '600',
  },
  languageChipTextActive: {
    color: colors.card,
    fontSize: 13,
    fontWeight: '600',
  },
  languageHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 12,
  },
  languageIcon: {
    alignItems: 'center',
    backgroundColor: colors.primarySoft,
    borderRadius: 18,
    height: 36,
    justifyContent: 'center',
    width: 36,
  },
  languageOptions: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 8,
  },
  listingRow: {
    borderTopColor: colors.borderSoft,
    borderTopWidth: 1,
    gap: 10,
    paddingTop: 12,
  },
  listingInfo: {
    gap: 2,
  },
  listingTitle: {
    color: colors.ink,
    fontSize: 15,
    fontWeight: '600',
  },
  listingMeta: {
    color: colors.muted,
    fontSize: 13,
    fontWeight: '500',
    textTransform: 'capitalize',
  },
  statusActions: {
    flexDirection: 'row',
    gap: 8,
  },
  statusButton: {
    alignItems: 'center',
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: 1,
    flex: 1,
    paddingVertical: 9,
  },
  statusButtonActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  statusButtonText: {
    color: colors.ink,
    fontSize: 12,
    fontWeight: '600',
  },
  statusButtonTextActive: {
    color: colors.card,
  },
  secondaryButton: {
    alignItems: 'center',
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: 1,
    justifyContent: 'center',
    minHeight: 50,
  },
  secondaryText: {
    color: colors.ink,
    fontSize: 16,
    fontWeight: '600',
  },
});
