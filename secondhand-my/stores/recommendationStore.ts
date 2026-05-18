import { create } from 'zustand';

import type {
  Listing,
  ListingCategory,
  RecommendationEvent,
  RecommendationResult,
} from '../types';

type RecommendationState = {
  events: RecommendationEvent[];
  recordFavorite: (listing: Listing) => void;
  recordMessage: (listing: Listing) => void;
  recordSearch: (query: string) => void;
  recordView: (listing: Listing) => void;
  recommendListings: (listings: Listing[], favoriteIds: string[]) => RecommendationResult[];
};

const EVENT_LIMIT = 80;

const categoryLabels: Record<ListingCategory, string> = {
  Books: 'books',
  Dorm: 'dorm items',
  Electronics: 'electronics',
  Fashion: 'fashion',
  Furniture: 'furniture',
  Other: 'similar items',
  Sports: 'sports gear',
};

function addEvent(events: RecommendationEvent[], event: Omit<RecommendationEvent, 'createdAt' | 'id'>) {
  return [
    {
      ...event,
      createdAt: new Date().toISOString(),
      id: `${event.type}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    },
    ...events,
  ].slice(0, EVENT_LIMIT);
}

function normalize(value: string) {
  return value.trim().toLowerCase();
}

function scoreListing(
  listing: Listing,
  events: RecommendationEvent[],
  favoriteIds: string[],
): RecommendationResult {
  const recentEvents = events.slice(0, 30);
  const categoryInterest = recentEvents
    .filter((event) => event.category === listing.category)
    .reduce((score, event) => {
      if (event.type === 'favorite') {
        return score + 42;
      }
      if (event.type === 'message') {
        return score + 34;
      }
      if (event.type === 'view') {
        return score + 24;
      }
      return score + 12;
    }, 0);

  const locationInterest = recentEvents.some(
    (event) => event.location && normalize(event.location) === normalize(listing.location),
  )
    ? 18
    : 0;

  const queryInterest = recentEvents
    .filter((event) => event.type === 'search' && event.query)
    .reduce((score, event) => {
      const query = normalize(event.query ?? '');
      if (!query) {
        return score;
      }

      const haystack = normalize(`${listing.title} ${listing.description} ${listing.category} ${listing.location}`);
      return haystack.includes(query) ? score + 28 : score;
    }, 0);

  const priceInterest = recentEvents.some(
    (event) => typeof event.price === 'number' && Math.abs((event.price ?? 0) - listing.price) <= 30,
  )
    ? 10
    : 0;

  const popularity = Math.min(listing.favoriteCount * 3, 24);
  const recency = Math.max(0, 18 - (Date.now() - new Date(listing.createdAt).getTime()) / (1000 * 60 * 60 * 6));
  const statusBoost = listing.status === 'active' ? 16 : listing.status === 'reserved' ? 3 : -40;
  const savedPenalty = favoriteIds.includes(listing.id) ? -12 : 0;

  const score =
    categoryInterest +
    locationInterest +
    queryInterest +
    priceInterest +
    popularity +
    recency +
    statusBoost +
    savedPenalty;

  let reason = 'Popular with students right now';
  const strongestCategoryEvent = recentEvents.find((event) => event.category === listing.category);
  const searchEvent = recentEvents.find((event) => {
    if (!event.query) {
      return false;
    }
    return normalize(`${listing.title} ${listing.description}`).includes(normalize(event.query));
  });

  if (searchEvent?.query) {
    reason = `Matches your search for "${searchEvent.query}"`;
  } else if (strongestCategoryEvent?.type === 'favorite') {
    reason = `Because you saved ${categoryLabels[listing.category]}`;
  } else if (strongestCategoryEvent?.type === 'message') {
    reason = `Similar to sellers you messaged`;
  } else if (strongestCategoryEvent) {
    reason = `Because you viewed ${categoryLabels[listing.category]}`;
  } else if (locationInterest) {
    reason = `Near ${listing.location}`;
  } else if (listing.favoriteCount >= 5) {
    reason = 'Often saved by other buyers';
  }

  return { listing, reason, score };
}

export const useRecommendationStore = create<RecommendationState>((set, get) => ({
  events: [],
  recordFavorite: (listing) => {
    set((state) => ({
      events: addEvent(state.events, {
        category: listing.category,
        listingId: listing.id,
        location: listing.location,
        price: listing.price,
        type: 'favorite',
      }),
    }));
  },
  recordMessage: (listing) => {
    set((state) => ({
      events: addEvent(state.events, {
        category: listing.category,
        listingId: listing.id,
        location: listing.location,
        price: listing.price,
        type: 'message',
      }),
    }));
  },
  recordSearch: (query) => {
    const normalizedQuery = query.trim();
    if (normalizedQuery.length < 3) {
      return;
    }

    set((state) => ({
      events: addEvent(state.events, {
        query: normalizedQuery,
        type: 'search',
      }),
    }));
  },
  recordView: (listing) => {
    set((state) => ({
      events: addEvent(state.events, {
        category: listing.category,
        listingId: listing.id,
        location: listing.location,
        price: listing.price,
        type: 'view',
      }),
    }));
  },
  recommendListings: (listings, favoriteIds) =>
    listings
      .map((listing) => scoreListing(listing, get().events, favoriteIds))
      .filter((result) => result.listing.status !== 'sold')
      .sort((a, b) => b.score - a.score),
}));
