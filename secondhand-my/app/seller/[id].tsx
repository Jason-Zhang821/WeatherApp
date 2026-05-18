import { router, useLocalSearchParams } from 'expo-router';
import { MessageCircle, PackageCheck, ShieldCheck, Star, UserRound } from 'lucide-react-native';
import { useMemo } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { ListingCard } from '../../components/listing/ListingCard';
import { EmptyState } from '../../components/ui/EmptyState';
import { PrimaryButton } from '../../components/ui/PrimaryButton';
import { colors, radii, shadow } from '../../constants/theme';
import { useAuthStore } from '../../stores/authStore';
import { useChatStore } from '../../stores/chatStore';
import { useListingStore } from '../../stores/listingStore';
import { useRecommendationStore } from '../../stores/recommendationStore';

export default function SellerProfileScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const sellerId = String(id);
  const user = useAuthStore((state) => state.user);
  const createThreadForSeller = useChatStore((state) => state.createThreadForSeller);
  const listings = useListingStore((state) => state.listings);
  const favoriteIds = useListingStore((state) => state.favoriteIds);
  const recordMessage = useRecommendationStore((state) => state.recordMessage);

  const sellerListings = useMemo(
    () =>
      listings
        .filter((listing) => listing.sellerId === sellerId)
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
    [listings, sellerId],
  );

  const sellerName = sellerListings[0]?.sellerName ?? 'Seller';
  const activeCount = sellerListings.filter((listing) => listing.status === 'active').length;
  const soldCount = sellerListings.filter((listing) => listing.status === 'sold').length;
  const savedCount = sellerListings.reduce((sum, listing) => sum + listing.favoriteCount, 0);
  const featuredListing = sellerListings.find((listing) => listing.status === 'active') ?? sellerListings[0];

  const handleMessageSeller = () => {
    if (!user) {
      router.push('/(auth)/login');
      return;
    }

    if (featuredListing) {
      recordMessage(featuredListing);
    }

    const thread = createThreadForSeller(sellerId, sellerName, user.name, user.id, featuredListing);
    router.push(`/chat/${thread.id}`);
  };

  if (sellerListings.length === 0) {
    return (
      <View style={styles.emptyScreen}>
        <EmptyState
          icon={UserRound}
          message="This seller profile is not available right now."
          title="Seller not found"
        />
        <PrimaryButton label="Go back" onPress={() => router.back()} variant="outline" />
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            <UserRound color={colors.primary} size={34} strokeWidth={2.5} />
          </View>
          <View style={styles.profileCopy}>
            <Text style={styles.eyebrow}>Seller profile</Text>
            <Text style={styles.name}>{sellerName}</Text>
            <Text style={styles.meta}>Usually replies within a few hours</Text>
          </View>
        </View>

        <View style={styles.statsRow}>
          <View style={styles.statBox}>
            <PackageCheck color={colors.primary} size={20} strokeWidth={2.5} />
            <Text style={styles.statValue}>{activeCount}</Text>
            <Text style={styles.statLabel}>Active</Text>
          </View>
          <View style={styles.statBox}>
            <ShieldCheck color={colors.primary} size={20} strokeWidth={2.5} />
            <Text style={styles.statValue}>{soldCount}</Text>
            <Text style={styles.statLabel}>Sold</Text>
          </View>
          <View style={styles.statBox}>
            <Star color={colors.primary} size={20} strokeWidth={2.5} />
            <Text style={styles.statValue}>{savedCount}</Text>
            <Text style={styles.statLabel}>Saved</Text>
          </View>
        </View>

        <View style={styles.panel}>
          <Text style={styles.panelTitle}>Selling history</Text>
          <Text style={styles.panelText}>
            Browse all items this seller has listed, including active, reserved, and sold items.
          </Text>
        </View>

        <View style={styles.listings}>
          {sellerListings.map((listing) => (
            <ListingCard
              key={listing.id}
              listing={listing}
              saved={favoriteIds.includes(listing.id)}
            />
          ))}
        </View>
      </ScrollView>

      <View style={styles.bottomBar}>
        <PrimaryButton
          disabled={sellerId === user?.id}
          icon={MessageCircle}
          label={sellerId === user?.id ? 'This is your profile' : 'Private chat'}
          onPress={handleMessageSeller}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  avatar: {
    alignItems: 'center',
    backgroundColor: colors.primarySoft,
    borderRadius: radii.full,
    height: 72,
    justifyContent: 'center',
    width: 72,
  },
  bottomBar: {
    backgroundColor: colors.card,
    borderTopColor: colors.borderSoft,
    borderTopWidth: 1,
    bottom: 0,
    left: 0,
    padding: 14,
    position: 'absolute',
    right: 0,
  },
  container: {
    gap: 20,
    padding: 20,
    paddingBottom: 98,
  },
  emptyScreen: {
    alignItems: 'center',
    backgroundColor: colors.background,
    flex: 1,
    gap: 12,
    justifyContent: 'center',
    padding: 20,
  },
  eyebrow: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  listings: {
    gap: 2,
  },
  meta: {
    color: colors.muted,
    fontSize: 14,
    fontWeight: '400',
  },
  name: {
    color: colors.ink,
    fontSize: 28,
    fontWeight: '600',
  },
  panel: {
    backgroundColor: colors.card,
    borderTopColor: colors.borderSoft,
    borderTopWidth: 1,
    gap: 5,
    paddingTop: 20,
  },
  panelText: {
    color: colors.muted,
    fontSize: 14,
    lineHeight: 21,
  },
  panelTitle: {
    color: colors.ink,
    fontSize: 20,
    fontWeight: '600',
  },
  profileCard: {
    alignItems: 'center',
    backgroundColor: colors.card,
    flexDirection: 'row',
    gap: 14,
    padding: 15,
    ...shadow,
  },
  profileCopy: {
    flex: 1,
    gap: 3,
  },
  screen: {
    backgroundColor: colors.background,
    flex: 1,
  },
  statBox: {
    alignItems: 'center',
    backgroundColor: colors.card,
    borderColor: colors.borderSoft,
    borderRadius: radii.lg,
    borderWidth: 1,
    flex: 1,
    gap: 4,
    padding: 12,
  },
  statLabel: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: '500',
  },
  statsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  statValue: {
    color: colors.ink,
    fontSize: 20,
    fontWeight: '600',
  },
});
