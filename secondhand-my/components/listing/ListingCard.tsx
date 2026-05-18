import { Heart, MapPin } from 'lucide-react-native';
import { Link } from 'expo-router';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, radii, shadow } from '../../constants/theme';
import { formatCurrency, timeAgo } from '../../lib/helpers';
import type { Listing } from '../../types';
import { SoldWatermark } from './SoldWatermark';
import { StatusBadge } from './StatusBadge';

type ListingCardProps = {
  compact?: boolean;
  listing: Listing;
  recommendationReason?: string;
  saved?: boolean;
};

export function ListingCard({ compact = false, listing, recommendationReason, saved = false }: ListingCardProps) {
  return (
    <Link asChild href={`/listing/${listing.id}`}>
      <Pressable style={compact ? styles.cardCompact : styles.card}>
        <View style={compact ? styles.mediaWrapCompact : styles.mediaWrap}>
          {listing.imageUrl ? (
            <Image source={{ uri: listing.imageUrl }} style={styles.image} />
          ) : (
            <View style={styles.imagePlaceholder}>
              <Text style={styles.imageText}>{listing.category[0]}</Text>
            </View>
          )}
          <View style={styles.savePill}>
            <Heart
              color={saved ? colors.danger : colors.ink}
              fill={saved ? colors.danger : 'transparent'}
              size={15}
              strokeWidth={2.4}
            />
            <Text style={styles.saveText}>{listing.favoriteCount}</Text>
          </View>
          {listing.status === 'sold' ? <SoldWatermark compact /> : null}
        </View>

        <View style={compact ? styles.bodyCompact : styles.body}>
          {recommendationReason ? (
            <View style={styles.reasonPill}>
              <Text numberOfLines={1} style={styles.reasonText}>
                {recommendationReason}
              </Text>
            </View>
          ) : null}

          <View style={compact ? styles.headerCompact : styles.header}>
            <Text numberOfLines={2} style={compact ? styles.titleCompact : styles.title}>
              {listing.title}
            </Text>
            {!compact ? <View style={styles.ratingDot} /> : null}
          </View>

          <Text numberOfLines={compact ? 1 : 2} style={compact ? styles.descriptionCompact : styles.description}>
            {listing.description}
          </Text>

          <View style={compact ? styles.metaRowCompact : styles.metaRow}>
            <MapPin color={colors.muted2} size={13} strokeWidth={2.4} />
            <Text numberOfLines={1} style={compact ? styles.metaCompact : styles.meta}>
              {listing.location} · {timeAgo(listing.createdAt)}
            </Text>
          </View>

          <View style={compact ? styles.footerCompact : styles.footer}>
            <Text style={compact ? styles.priceCompact : styles.price}>
              {formatCurrency(listing.price)} <Text style={styles.priceSuffix}>total</Text>
            </Text>
            {!compact ? <StatusBadge status={listing.status} /> : null}
          </View>
        </View>
      </Pressable>
    </Link>
  );
}

const styles = StyleSheet.create({
  body: {
    gap: 7,
  },
  bodyCompact: {
    gap: 5,
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: radii.md,
    gap: 10,
    marginBottom: 24,
  },
  cardCompact: {
    backgroundColor: colors.card,
    borderRadius: radii.md,
    gap: 10,
    marginBottom: 22,
  },
  description: {
    color: colors.muted,
    fontSize: 14,
    fontWeight: '400',
    lineHeight: 20,
  },
  descriptionCompact: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: '400',
    lineHeight: 16,
  },
  footer: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  footerCompact: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  header: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    gap: 10,
    justifyContent: 'space-between',
  },
  headerCompact: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    gap: 4,
    justifyContent: 'space-between',
  },
  image: {
    height: '100%',
    width: '100%',
  },
  imagePlaceholder: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    flex: 1,
    justifyContent: 'center',
  },
  imageText: {
    color: colors.primary,
    fontSize: 30,
    fontWeight: '600',
  },
  mediaWrap: {
    aspectRatio: 1.12,
    borderRadius: radii.md,
    overflow: 'hidden',
    position: 'relative',
    width: '100%',
  },
  mediaWrapCompact: {
    aspectRatio: 1,
    borderRadius: radii.md,
    overflow: 'hidden',
    position: 'relative',
    width: '100%',
  },
  meta: {
    color: colors.muted,
    flex: 1,
    fontSize: 14,
    fontWeight: '400',
  },
  metaCompact: {
    color: colors.muted,
    flex: 1,
    fontSize: 12,
    fontWeight: '400',
  },
  metaRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 4,
  },
  metaRowCompact: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 3,
  },
  price: {
    color: colors.ink,
    fontSize: 15,
    fontWeight: '600',
    textDecorationLine: 'underline',
  },
  priceCompact: {
    color: colors.ink,
    fontSize: 13,
    fontWeight: '600',
    textDecorationLine: 'underline',
  },
  priceSuffix: {
    fontWeight: '400',
    textDecorationLine: 'none',
  },
  ratingDot: {
    backgroundColor: colors.ink,
    borderRadius: 3,
    height: 6,
    marginTop: 7,
    width: 6,
  },
  reasonPill: {
    alignSelf: 'flex-start',
    backgroundColor: colors.surface,
    borderRadius: radii.full,
    maxWidth: '100%',
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  reasonText: {
    color: colors.ink,
    fontSize: 12,
    fontWeight: '500',
  },
  savePill: {
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.9)',
    borderRadius: radii.full,
    flexDirection: 'row',
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 7,
    position: 'absolute',
    right: 7,
    top: 7,
  },
  saveText: {
    color: colors.ink,
    fontSize: 11,
    fontWeight: '600',
  },
  title: {
    color: colors.ink,
    fontSize: 16,
    fontWeight: '600',
    lineHeight: 20,
    flex: 1,
  },
  titleCompact: {
    color: colors.ink,
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    lineHeight: 18,
  },
});
