import { create } from 'zustand';

import type { Listing, ListingCategory, ListingCondition, ListingStatus } from '../types';

type NewListingInput = {
  title: string;
  description: string;
  price: number;
  category: ListingCategory;
  condition: ListingCondition;
  location: string;
  sellerId: string;
  sellerName: string;
  imageUrl?: string;
};

type ListingState = {
  favoriteIds: string[];
  listings: Listing[];
  addListing: (listing: NewListingInput) => Listing;
  getListingById: (id: string) => Listing | undefined;
  toggleFavorite: (id: string) => void;
  updateListingStatus: (id: string, status: ListingStatus) => void;
};

const seededListings: Listing[] = [
  {
    category: 'Books',
    condition: 'Good',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 3).toISOString(),
    description: 'Clean copy with light highlighting in the first two chapters.',
    id: '1',
    imageUrl: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?q=80&w=1200&auto=format&fit=crop',
    location: 'Sunway Library',
    price: 45,
    sellerId: 'seller-1',
    sellerName: 'Aina',
    favoriteCount: 8,
    status: 'active',
    title: 'Calculus Early Transcendentals',
  },
  {
    category: 'Electronics',
    condition: 'Like new',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
    description: 'Compact keyboard, barely used, includes USB-C cable.',
    id: '2',
    imageUrl: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?q=80&w=1200&auto=format&fit=crop',
    location: 'Taylor Lakeside',
    price: 90,
    sellerId: 'seller-2',
    sellerName: 'Wei Ming',
    favoriteCount: 5,
    status: 'reserved',
    title: 'Logitech Bluetooth Keyboard',
  },
  {
    category: 'Dorm',
    condition: 'Good',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 36).toISOString(),
    description: 'Warm desk lamp with three brightness modes.',
    id: '3',
    imageUrl: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?q=80&w=1200&auto=format&fit=crop',
    location: 'Subang Jaya',
    price: 35,
    sellerId: 'seller-3',
    sellerName: 'Nadia',
    favoriteCount: 3,
    status: 'active',
    title: 'Adjustable Study Lamp',
  },
  {
    category: 'Books',
    condition: 'Fair',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 8).toISOString(),
    description: 'Older edition, good for reference and practice questions.',
    id: '4',
    imageUrl: 'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?q=80&w=1200&auto=format&fit=crop',
    location: 'Sunway Library',
    price: 20,
    sellerId: 'seller-1',
    sellerName: 'Aina',
    favoriteCount: 11,
    status: 'sold',
    title: 'Business Statistics Notes Bundle',
  },
  {
    category: 'Furniture',
    condition: 'Good',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5).toISOString(),
    description: 'Foldable laptop stand, light scratches, very sturdy.',
    id: '5',
    imageUrl: 'https://images.unsplash.com/photo-1616627451515-cbc80e4ece35?q=80&w=1200&auto=format&fit=crop',
    location: 'Taylor Lakeside',
    price: 50,
    sellerId: 'seller-2',
    sellerName: 'Wei Ming',
    favoriteCount: 6,
    status: 'sold',
    title: 'Foldable Laptop Stand',
  },
];

export const useListingStore = create<ListingState>((set, get) => ({
  favoriteIds: [],
  listings: seededListings,
  addListing: (input) => {
    const listing: Listing = {
      ...input,
      createdAt: new Date().toISOString(),
      favoriteCount: 0,
      id: Date.now().toString(),
      status: 'active',
    };

    set((state) => ({ listings: [listing, ...state.listings] }));
    return listing;
  },
  getListingById: (id) => get().listings.find((listing) => listing.id === id),
  toggleFavorite: (id) => {
    set((state) => {
      const isFavorite = state.favoriteIds.includes(id);
      return {
        favoriteIds: isFavorite
          ? state.favoriteIds.filter((favoriteId) => favoriteId !== id)
          : [...state.favoriteIds, id],
        listings: state.listings.map((listing) =>
          listing.id === id
            ? {
                ...listing,
                favoriteCount: Math.max(0, listing.favoriteCount + (isFavorite ? -1 : 1)),
              }
            : listing,
        ),
      };
    });
  },
  updateListingStatus: (id, status) => {
    set((state) => ({
      listings: state.listings.map((listing) => (listing.id === id ? { ...listing, status } : listing)),
    }));
  },
}));
