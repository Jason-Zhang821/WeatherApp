import * as Location from 'expo-location';
import { ChevronLeft, MapPin, Menu, Sparkles, Search, SlidersHorizontal } from 'lucide-react-native';
import { useEffect, useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { EmptyState } from '../../components/ui/EmptyState';
import { ListingCard } from '../../components/listing/ListingCard';
import { CATEGORIES } from '../../constants/categories';
import { colors, radii, shadow } from '../../constants/theme';
import { useAddressStore } from '../../stores/addressStore';
import { useListingStore } from '../../stores/listingStore';
import { useRecommendationStore } from '../../stores/recommendationStore';
import type { ListingCategory, ListingStatus, RecommendationResult } from '../../types';

type SortMode = 'newest' | 'lowest' | 'highest';
type StatusFilter = 'all' | ListingStatus;
type BrowseMode = 'forYou' | 'nearby';

const STATUS_FILTERS: Array<{ label: string; value: StatusFilter }> = [
  { label: 'Available', value: 'active' },
  { label: 'Reserved', value: 'reserved' },
  { label: 'Sold', value: 'sold' },
  { label: 'All', value: 'all' },
];

const SORT_OPTIONS: Array<{ label: string; value: SortMode }> = [
  { label: 'Newest', value: 'newest' },
  { label: 'Lowest', value: 'lowest' },
  { label: 'Highest', value: 'highest' },
];

const normalizeSearchTerm = (value: string) => value.trim().toLowerCase();

const getSearchVariants = (value: string) => {
  const normalized = normalizeSearchTerm(value);

  if (!normalized) {
    return [];
  }

  const variants = new Set([normalized]);
  normalized
    .split(/\s+/)
    .filter(Boolean)
    .forEach((word) => {
      variants.add(word);
      if (word.length > 3 && word.endsWith('s')) {
        variants.add(word.slice(0, -1));
      }
    });

  return Array.from(variants);
};

const getNearbyTerms = (place: string) => {
  const normalizedPlace = normalizeSearchTerm(place);
  const terms = new Set(
    normalizedPlace
      .split(/[,\s]+/)
      .map((term) => term.trim())
      .filter((term) => term.length > 2),
  );

  if (normalizedPlace.includes('subang') || normalizedPlace.includes('selangor')) {
    ['subang', 'subang jaya', 'sunway', 'sunway library', 'taylor', 'taylor lakeside', 'selangor'].forEach((term) =>
      terms.add(term),
    );
  }

  return Array.from(terms);
};

const getNearbyScore = (listingLocation: string, nearbyTerms: string[]) => {
  const normalizedLocation = normalizeSearchTerm(listingLocation);

  return nearbyTerms.reduce((score, term) => {
    if (normalizedLocation === term) {
      return score + 60;
    }
    if (normalizedLocation.includes(term) || term.includes(normalizedLocation)) {
      return score + 35;
    }
    return score;
  }, 0);
};

export default function BrowseScreen() {
  const defaultAddress = useAddressStore((state) => state.addresses.find((address) => address.isDefault));
  const listings = useListingStore((state) => state.listings);
  const favoriteIds = useListingStore((state) => state.favoriteIds);
  const events = useRecommendationStore((state) => state.events);
  const recommendListings = useRecommendationStore((state) => state.recommendListings);
  const recordSearch = useRecommendationStore((state) => state.recordSearch);
  const [mode, setMode] = useState<BrowseMode>('forYou');
  const [query, setQuery] = useState('');
  const [searchText, setSearchText] = useState('');
  const [category, setCategory] = useState<ListingCategory | 'All'>('All');
  const [categoryDrawerOpen, setCategoryDrawerOpen] = useState(false);
  const [nearbyLocating, setNearbyLocating] = useState(false);
  const [nearbyPlace, setNearbyPlace] = useState(defaultAddress?.city ?? '');
  const [nearbyMessage, setNearbyMessage] = useState('');
  const [status, setStatus] = useState<StatusFilter>('active');
  const [sortMode, setSortMode] = useState<SortMode>('newest');

  const submitSearch = () => {
    setQuery(searchText.trim());
  };

  const openNearby = async () => {
    setMode('nearby');
    const fallbackPlace = [defaultAddress?.city, defaultAddress?.state].filter(Boolean).join(', ');

    setNearbyLocating(true);
    try {
      const permission = await Location.requestForegroundPermissionsAsync();
      if (permission.status !== 'granted') {
        setNearbyPlace(fallbackPlace);
        setNearbyMessage(
          fallbackPlace
            ? `Using your saved address near ${fallbackPlace}.`
            : 'Add a default address to improve nearby results.',
        );
        return;
      }

      const position = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      const [place] = await Location.reverseGeocodeAsync(position.coords);
      const currentPlace = [place.city ?? place.district ?? place.name, place.region]
        .filter(Boolean)
        .join(', ');

      setNearbyPlace(currentPlace || fallbackPlace);
      setNearbyMessage(
        currentPlace
          ? `Showing items around ${currentPlace}.`
          : fallbackPlace
            ? `Using your saved address near ${fallbackPlace}.`
            : 'Add a default address to improve nearby results.',
      );
    } catch {
      setNearbyPlace(fallbackPlace);
      setNearbyMessage(
        fallbackPlace
          ? `Using your saved address near ${fallbackPlace}.`
          : 'Location is unavailable. Add a default address to improve nearby results.',
      );
    } finally {
      setNearbyLocating(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      recordSearch(query);
    }, 450);

    return () => clearTimeout(timer);
  }, [query, recordSearch]);

  const listingResults = useMemo<RecommendationResult[]>(() => {
    const searchVariants = getSearchVariants(query);
    const fallbackPlace = [defaultAddress?.city, defaultAddress?.state].filter(Boolean).join(', ');
    const nearbyTerms = getNearbyTerms(nearbyPlace || fallbackPlace);

    const recommendationResults = recommendListings(listings, favoriteIds);
    const baseResults =
      mode === 'forYou'
        ? recommendationResults
        : listings.map((listing) => {
            const nearbyScore = getNearbyScore(listing.location, nearbyTerms);
            return {
              listing,
              reason: nearbyScore > 0 ? `Near ${nearbyPlace || fallbackPlace || 'you'}` : '',
              score: nearbyScore,
            };
          });

    return baseResults
      .filter((listing) => {
        const matchesCategory = category === 'All' || listing.listing.category === category;
        const matchesStatus = status === 'all' || listing.listing.status === status;
        const matchesNearby = mode !== 'nearby' || nearbyTerms.length === 0 || listing.score > 0;
        const searchableText = normalizeSearchTerm(
          [
            listing.listing.title,
            listing.listing.description,
            listing.listing.location,
            listing.listing.category,
            listing.listing.condition,
            listing.listing.sellerName,
          ].join(' '),
        );
        const matchesQuery =
          searchVariants.length === 0 ||
          searchVariants.some((searchVariant) => searchableText.includes(searchVariant));

        return matchesCategory && matchesStatus && matchesNearby && matchesQuery;
      })
      .sort((a, b) => {
        if (mode === 'forYou') {
          return b.score - a.score;
        }
        if (mode === 'nearby' && b.score !== a.score) {
          return b.score - a.score;
        }
        if (sortMode === 'lowest') {
          return a.listing.price - b.listing.price;
        }
        if (sortMode === 'highest') {
          return b.listing.price - a.listing.price;
        }
        return new Date(b.listing.createdAt).getTime() - new Date(a.listing.createdAt).getTime();
      });
  }, [category, defaultAddress, events, favoriteIds, listings, mode, nearbyPlace, query, recommendListings, sortMode, status]);

  const header = (
    <View style={styles.headerContent}>
      <View style={styles.hero}>
        <View>
          <Text style={styles.eyebrow}>Secondhand Malaysia</Text>
          <Text style={styles.heroTitle}>Find pieces you will love</Text>
        </View>
        <View style={styles.heroCount}>
          <Text style={styles.heroCountValue}>{listingResults.length}</Text>
          <Text style={styles.heroCountLabel}>items</Text>
        </View>
      </View>

      <View style={styles.searchWrap}>
        <Pressable
          onPress={() => setCategoryDrawerOpen(true)}
          style={styles.searchMenuButton}
        >
          <Menu color={colors.ink} size={22} strokeWidth={2.5} />
        </Pressable>
        <View style={styles.searchTextWrap}>
          <TextInput
            onChangeText={setSearchText}
            onSubmitEditing={submitSearch}
            placeholder="What are you looking for?"
            placeholderTextColor={colors.muted}
            returnKeyType="search"
            style={styles.search}
            value={searchText}
          />
        </View>
        <Pressable
          onPress={submitSearch}
          style={({ pressed }) => (pressed ? styles.searchOrbPressed : styles.searchOrb)}
        >
          <Search color={colors.card} size={18} strokeWidth={2.8} />
        </Pressable>
      </View>

      <View style={styles.modeRow}>
        <Pressable
          onPress={() => setMode('forYou')}
          style={[styles.modeButton, mode === 'forYou' && styles.modeButtonActive]}
        >
          <Sparkles
            color={mode === 'forYou' ? colors.ink : colors.muted}
            size={15}
            strokeWidth={2.6}
          />
          <Text style={[styles.modeText, mode === 'forYou' && styles.modeTextActive]}>For You</Text>
        </Pressable>
        <Pressable
          onPress={openNearby}
          style={[styles.modeButton, mode === 'nearby' && styles.modeButtonActive]}
        >
          <MapPin
            color={mode === 'nearby' ? colors.ink : colors.muted}
            size={15}
            strokeWidth={2.6}
          />
          <Text style={[styles.modeText, mode === 'nearby' && styles.modeTextActive]}>Nearby</Text>
        </Pressable>
      </View>

      {mode === 'forYou' ? (
        <Text style={styles.recommendationHint}>
          {events.length > 0
            ? 'Recommendations update as you view, save, search, and message.'
            : 'Start viewing or saving items to personalize this feed.'}
        </Text>
      ) : null}
      {mode === 'nearby' ? (
        <View style={styles.nearbyPanel}>
          <Text style={styles.nearbyText}>
            {nearbyMessage ||
              (nearbyPlace
                ? `Showing items around ${nearbyPlace}.`
                : 'Using your default address to show items near you.')}
          </Text>
          <Pressable
            disabled={nearbyLocating}
            onPress={openNearby}
            style={nearbyLocating ? styles.locateButtonDisabled : styles.locateButton}
          >
            <MapPin color={nearbyLocating ? colors.muted : colors.card} size={15} strokeWidth={2.6} />
            <Text style={nearbyLocating ? styles.locateButtonTextDisabled : styles.locateButtonText}>
              {nearbyLocating ? 'Locating...' : 'Use current location'}
            </Text>
          </Pressable>
        </View>
      ) : null}

      <View style={styles.controlRow}>
        {STATUS_FILTERS.map((item) => (
          <Pressable
            key={item.value}
            onPress={() => setStatus(item.value)}
            style={[styles.controlChip, item.value === status && styles.controlChipActive]}
          >
            <Text style={[styles.controlText, item.value === status && styles.controlTextActive]}>
              {item.label}
            </Text>
          </Pressable>
        ))}
      </View>

      <View style={styles.sortRow}>
        <View style={styles.sortIcon}>
          <SlidersHorizontal color={colors.primary} size={16} strokeWidth={2.5} />
        </View>
        {SORT_OPTIONS.map((item) => (
          <Pressable
            key={item.value}
            onPress={() => setSortMode(item.value)}
            style={[styles.sortButton, item.value === sortMode && styles.sortButtonActive]}
          >
            <Text style={[styles.sortText, item.value === sortMode && styles.sortTextActive]}>{item.label}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <FlatList
        contentContainerStyle={styles.listContent}
        data={listingResults}
        numColumns={2}
        ListHeaderComponent={header}
        ListEmptyComponent={
          <EmptyState
            icon={Search}
            message="Try another category, status, or search term."
            title="No listings found"
          />
        }
        keyExtractor={(item) => item.listing.id}
        renderItem={({ item }) => (
          <View style={styles.gridItem}>
            <ListingCard
              compact
              listing={item.listing}
              recommendationReason={mode === 'forYou' ? item.reason : undefined}
              saved={favoriteIds.includes(item.listing.id)}
            />
          </View>
        )}
        showsVerticalScrollIndicator={false}
      />

      {categoryDrawerOpen ? (
        <Pressable onPress={() => setCategoryDrawerOpen(false)} style={styles.drawerScrim} />
      ) : null}

      {categoryDrawerOpen ? (
        <View style={styles.categoryDrawerOpen}>
          <Pressable
            onPress={() => setCategoryDrawerOpen(false)}
            style={styles.drawerHandle}
          >
            <ChevronLeft color={colors.ink} size={20} strokeWidth={2.5} />
          </Pressable>

          <View style={styles.drawerPanel}>
            {(['All', ...CATEGORIES] as Array<ListingCategory | 'All'>).map((item) => {
              const isActive = item === category;
              return (
                <Pressable
                  key={item}
                  onPress={() => {
                    setCategory(item);
                    setCategoryDrawerOpen(false);
                  }}
                  style={isActive ? styles.drawerItemActive : styles.drawerItem}
                >
                  <Text style={isActive ? styles.drawerItemTextActive : styles.drawerItemText}>{item}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  headerContent: {
    paddingTop: 16,
  },
  eyebrow: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 4,
    textTransform: 'uppercase',
  },
  hero: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 18,
  },
  heroCount: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radii.full,
    minWidth: 62,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  heroCountLabel: {
    color: colors.muted,
    fontSize: 11,
    fontWeight: '500',
  },
  heroCountValue: {
    color: colors.ink,
    fontSize: 20,
    fontWeight: '600',
  },
  heroTitle: {
    color: colors.ink,
    fontSize: 26,
    fontWeight: '600',
    lineHeight: 32,
  },
  modeRow: {
    backgroundColor: colors.surface,
    borderRadius: radii.full,
    flexDirection: 'row',
    gap: 4,
    marginBottom: 12,
    padding: 4,
  },
  modeButton: {
    alignItems: 'center',
    borderRadius: radii.full,
    flex: 1,
    flexDirection: 'row',
    gap: 7,
    justifyContent: 'center',
    paddingVertical: 9,
  },
  modeButtonActive: {
    backgroundColor: colors.card,
    ...shadow,
  },
  modeText: {
    color: colors.muted,
    fontSize: 13,
    fontWeight: '500',
  },
  modeTextActive: {
    color: colors.ink,
  },
  recommendationHint: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: '400',
    lineHeight: 17,
    marginBottom: 10,
  },
  nearbyPanel: {
    backgroundColor: colors.primarySoft,
    borderColor: colors.borderSoft,
    borderRadius: radii.lg,
    borderWidth: 1,
    gap: 10,
    marginBottom: 12,
    padding: 12,
  },
  nearbyText: {
    color: colors.ink,
    fontSize: 13,
    fontWeight: '500',
    lineHeight: 18,
  },
  locateButton: {
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: colors.primary,
    borderRadius: radii.full,
    flexDirection: 'row',
    gap: 7,
    minHeight: 38,
    paddingHorizontal: 13,
  },
  locateButtonDisabled: {
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: colors.primaryDisabled,
    borderRadius: radii.full,
    flexDirection: 'row',
    gap: 7,
    minHeight: 38,
    paddingHorizontal: 13,
  },
  locateButtonText: {
    color: colors.card,
    fontSize: 13,
    fontWeight: '700',
  },
  locateButtonTextDisabled: {
    color: colors.muted,
    fontSize: 13,
    fontWeight: '700',
  },
  search: {
    color: colors.ink,
    fontSize: 15,
    fontWeight: '500',
    padding: 0,
  },
  searchMenuButton: {
    alignItems: 'center',
    borderColor: colors.borderSoft,
    borderRadius: radii.full,
    borderWidth: 1,
    height: 44,
    justifyContent: 'center',
    width: 44,
  },
  searchOrb: {
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: radii.full,
    height: 48,
    justifyContent: 'center',
    width: 48,
  },
  searchOrbPressed: {
    alignItems: 'center',
    backgroundColor: colors.primaryActive,
    borderRadius: radii.full,
    height: 48,
    justifyContent: 'center',
    transform: [{ scale: 0.96 }],
    width: 48,
  },
  searchTextWrap: {
    flex: 1,
    justifyContent: 'center',
  },
  searchWrap: {
    alignItems: 'center',
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderRadius: radii.full,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 10,
    marginBottom: 14,
    minHeight: 58,
    paddingLeft: 8,
    paddingRight: 8,
    ...shadow,
  },
  controlRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 10,
  },
  controlChip: {
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderRadius: radii.full,
    borderWidth: 1,
    paddingHorizontal: 11,
    paddingVertical: 7,
  },
  controlChipActive: {
    backgroundColor: colors.ink,
    borderColor: colors.ink,
  },
  controlText: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: '500',
    textTransform: 'capitalize',
  },
  controlTextActive: {
    color: '#ffffff',
  },
  sortRow: {
    alignItems: 'center',
    backgroundColor: colors.card,
    borderColor: colors.borderSoft,
    borderRadius: radii.full,
    borderWidth: 1,
    flexDirection: 'row',
    marginBottom: 12,
    padding: 4,
  },
  sortButton: {
    alignItems: 'center',
    borderRadius: radii.full,
    flex: 1,
    paddingVertical: 8,
  },
  sortButtonActive: {
    backgroundColor: colors.primarySoft,
  },
  sortIcon: {
    alignItems: 'center',
    height: 32,
    justifyContent: 'center',
    width: 34,
  },
  sortText: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: '500',
  },
  sortTextActive: {
    color: colors.primary,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 28,
  },
  gridItem: {
    flexBasis: '50%',
    flexGrow: 0,
    maxWidth: '50%',
    paddingHorizontal: 7,
  },
  drawerScrim: {
    backgroundColor: 'rgba(0,0,0,0.08)',
    bottom: 0,
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
    zIndex: 8,
  },
  categoryDrawerOpen: {
    backgroundColor: colors.card,
    borderBottomRightRadius: radii.lg,
    borderColor: colors.borderSoft,
    borderRightWidth: 1,
    borderTopRightRadius: radii.lg,
    left: 0,
    paddingBottom: 18,
    paddingLeft: 14,
    paddingRight: 14,
    paddingTop: 14,
    position: 'absolute',
    top: 16,
    width: 210,
    zIndex: 12,
    ...shadow,
  },
  drawerHandle: {
    alignItems: 'center',
    backgroundColor: colors.card,
    borderBottomRightRadius: radii.full,
    borderBottomLeftRadius: radii.full,
    borderColor: colors.borderSoft,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderTopLeftRadius: radii.full,
    borderTopRightRadius: radii.full,
    height: 44,
    justifyContent: 'center',
    width: 44,
    ...shadow,
  },
  drawerItem: {
    borderRadius: radii.full,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  drawerItemActive: {
    backgroundColor: colors.ink,
    borderRadius: radii.full,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  drawerItemText: {
    color: colors.muted,
    fontSize: 15,
    fontWeight: '500',
  },
  drawerItemTextActive: {
    color: colors.card,
    fontSize: 15,
    fontWeight: '600',
  },
  drawerPanel: {
    gap: 6,
    marginTop: 12,
  },
});
