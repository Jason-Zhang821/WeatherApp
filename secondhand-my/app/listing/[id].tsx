import { router, useLocalSearchParams } from 'expo-router';
import { Heart, MapPin, MessageCircle, ShieldCheck, UserRound } from 'lucide-react-native';
import { useEffect } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { StatusBadge } from '../../components/listing/StatusBadge';
import { SoldWatermark } from '../../components/listing/SoldWatermark';
import { EmptyState } from '../../components/ui/EmptyState';
import { PrimaryButton } from '../../components/ui/PrimaryButton';
import { colors, radii } from '../../constants/theme';
import { formatCurrency, timeAgo } from '../../lib/helpers';
import { useAuthStore } from '../../stores/authStore';
import { useChatStore } from '../../stores/chatStore';
import { useListingStore } from '../../stores/listingStore';
import { useRecommendationStore } from '../../stores/recommendationStore';

export default function ListingDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const user = useAuthStore((state) => state.user);
  const createThreadForListing = useChatStore((state) => state.createThreadForListing);
  const listing = useListingStore((state) => state.getListingById(String(id)));
  const favoriteIds = useListingStore((state) => state.favoriteIds);
  const toggleFavorite = useListingStore((state) => state.toggleFavorite);
  const recordFavorite = useRecommendationStore((state) => state.recordFavorite);
  const recordMessage = useRecommendationStore((state) => state.recordMessage);
  const recordView = useRecommendationStore((state) => state.recordView);
  const isFavorite = listing ? favoriteIds.includes(listing.id) : false;

  useEffect(() => {
    if (listing) {
      recordView(listing);
    }
  }, [listing?.id, recordView]);

  if (!listing) {
    return (
      <View style={styles.emptyState}>
        <EmptyState message="This item may have been removed or sold." title="Listing not found" />
        <PrimaryButton label="Go back" onPress={() => router.back()} variant="outline" />
      </View>
    );
  }

  const handleMessageSeller = () => {
    if (!user) {
      router.push('/(auth)/login');
      return;
    }

    recordMessage(listing);
    const thread = createThreadForListing(listing, user.name, user.id);
    router.push(`/chat/${thread.id}`);
  };

  const handleToggleFavorite = () => {
    if (!isFavorite) {
      recordFavorite(listing);
    }
    toggleFavorite(listing.id);
  };

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <View style={styles.heroFrame}>
          {listing.imageUrl ? (
            <Image source={{ uri: listing.imageUrl }} style={styles.heroImage} />
          ) : (
            <View style={styles.hero}>
              <Text style={styles.heroText}>{listing.category[0]}</Text>
            </View>
          )}
          {listing.status === 'sold' ? <SoldWatermark /> : null}
        </View>

        <View style={styles.summaryCard}>
          <View style={styles.headerRow}>
            <View style={styles.titleBlock}>
              <Text style={styles.category}>{listing.category}</Text>
              <Text style={styles.title}>{listing.title}</Text>
            </View>
            <Text style={styles.price}>{formatCurrency(listing.price)}</Text>
          </View>

          <View style={styles.infoRow}>
            <StatusBadge status={listing.status} />
            <Text style={styles.condition}>{listing.condition}</Text>
            <Text style={styles.dot}>·</Text>
            <Text style={styles.condition}>{timeAgo(listing.createdAt)}</Text>
          </View>

          <View style={styles.locationRow}>
            <MapPin color={colors.muted2} size={16} strokeWidth={2.5} />
            <Text style={styles.locationText}>{listing.location}</Text>
          </View>
        </View>

        <View style={styles.actionRow}>
          <Pressable onPress={handleToggleFavorite} style={styles.secondaryAction}>
            <Heart
              color={isFavorite ? colors.danger : colors.ink}
              fill={isFavorite ? colors.danger : 'transparent'}
              size={18}
              strokeWidth={2.4}
            />
            <Text style={styles.secondaryActionText}>
              {isFavorite ? 'Saved' : 'Save'} · {listing.favoriteCount}
            </Text>
          </Pressable>
          <View style={styles.safetyPill}>
            <ShieldCheck color={colors.primary} size={17} strokeWidth={2.4} />
            <Text style={styles.safetyText}>Public meetup</Text>
          </View>
        </View>

        <View style={styles.panel}>
          <Text style={styles.panelTitle}>Description</Text>
          <Text style={styles.description}>{listing.description}</Text>
        </View>

        <Pressable onPress={() => router.push(`/seller/${listing.sellerId}`)} style={styles.panel}>
          <Text style={styles.panelTitle}>Seller</Text>
          <View style={styles.sellerRow}>
            <View style={styles.sellerAvatar}>
              <UserRound color={colors.primary} size={21} strokeWidth={2.5} />
            </View>
            <View style={styles.sellerCopy}>
              <Text style={styles.sellerName}>{listing.sellerName}</Text>
              <Text style={styles.sellerMeta}>View profile, history, and private chat</Text>
            </View>
            <Text style={styles.sellerArrow}>›</Text>
          </View>
        </Pressable>
      </ScrollView>

      <View style={styles.bottomBar}>
        <PrimaryButton
          disabled={listing.status === 'sold' || listing.sellerId === user?.id}
          icon={MessageCircle}
          label={listing.sellerId === user?.id ? 'This is your listing' : 'Message seller'}
          onPress={handleMessageSeller}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: colors.background,
    flex: 1,
  },
  container: {
    gap: 20,
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 98,
  },
  hero: {
    alignItems: 'center',
    backgroundColor: colors.primarySoft,
    flex: 1,
    justifyContent: 'center',
  },
  heroFrame: {
    aspectRatio: 1.45,
    borderRadius: radii.md,
    overflow: 'hidden',
    position: 'relative',
    width: '100%',
  },
  heroImage: {
    height: '100%',
    width: '100%',
  },
  heroText: {
    color: colors.primary,
    fontSize: 64,
    fontWeight: '900',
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
  category: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  condition: {
    color: colors.muted,
    fontSize: 13,
    fontWeight: '400',
    textTransform: 'capitalize',
  },
  dot: {
    color: colors.muted2,
    fontSize: 14,
    fontWeight: '900',
  },
  headerRow: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    gap: 12,
    justifyContent: 'space-between',
  },
  titleBlock: {
    flex: 1,
    gap: 5,
  },
  title: {
    color: colors.ink,
    fontSize: 26,
    fontWeight: '600',
    lineHeight: 32,
  },
  price: {
    color: colors.ink,
    fontSize: 22,
    fontWeight: '600',
    textDecorationLine: 'underline',
  },
  infoRow: {
    alignItems: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  locationRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 6,
  },
  locationText: {
    color: colors.muted,
    flex: 1,
    fontSize: 14,
    fontWeight: '400',
  },
  summaryCard: {
    backgroundColor: colors.card,
    gap: 12,
    paddingBottom: 4,
  },
  actionRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 10,
  },
  secondaryAction: {
    alignItems: 'center',
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderRadius: radii.full,
    borderWidth: 1,
    flexDirection: 'row',
    flex: 1,
    gap: 8,
    justifyContent: 'center',
    minHeight: 46,
  },
  secondaryActionText: {
    color: colors.ink,
    fontSize: 15,
    fontWeight: '500',
  },
  safetyPill: {
    alignItems: 'center',
    backgroundColor: colors.primarySoft,
    borderRadius: radii.full,
    flexDirection: 'row',
    gap: 6,
    justifyContent: 'center',
    minHeight: 46,
    paddingHorizontal: 12,
  },
  safetyText: {
    color: colors.primary,
    fontSize: 13,
    fontWeight: '500',
  },
  panel: {
    backgroundColor: colors.card,
    borderTopColor: colors.borderSoft,
    borderTopWidth: 1,
    gap: 10,
    paddingVertical: 20,
  },
  panelTitle: {
    color: colors.ink,
    fontSize: 20,
    fontWeight: '600',
  },
  description: {
    color: colors.muted,
    fontSize: 15,
    lineHeight: 23,
  },
  sellerAvatar: {
    alignItems: 'center',
    backgroundColor: colors.primarySoft,
    borderRadius: radii.full,
    height: 46,
    justifyContent: 'center',
    width: 46,
  },
  sellerCopy: {
    flex: 1,
    gap: 2,
  },
  sellerMeta: {
    color: colors.muted,
    fontSize: 13,
    fontWeight: '700',
  },
  sellerName: {
    color: colors.ink,
    fontSize: 16,
    fontWeight: '600',
  },
  sellerRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 12,
  },
  sellerArrow: {
    color: colors.muted2,
    fontSize: 26,
    fontWeight: '400',
  },
  emptyState: {
    alignItems: 'center',
    flex: 1,
    gap: 12,
    justifyContent: 'center',
    padding: 20,
  },
});
