export type ListingCategory =
  | 'Books'
  | 'Electronics'
  | 'Furniture'
  | 'Fashion'
  | 'Sports'
  | 'Dorm'
  | 'Other';

export type ListingCondition = 'New' | 'Like new' | 'Good' | 'Fair';

export type ListingStatus = 'active' | 'reserved' | 'sold';

export type LanguageCode = 'zh' | 'en' | 'ms';

export type Listing = {
  id: string;
  title: string;
  description: string;
  price: number;
  category: ListingCategory;
  condition: ListingCondition;
  location: string;
  sellerId: string;
  sellerName: string;
  imageUrl?: string;
  createdAt: string;
  status: ListingStatus;
  favoriteCount: number;
};

export type AppUser = {
  id: string;
  email: string;
  name: string;
  preferredLanguage: LanguageCode;
  avatarUrl?: string;
};

export type UserAddress = {
  id: string;
  label: string;
  receiverName: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  postalCode: string;
  notes?: string;
  isDefault: boolean;
};

export type ChatThread = {
  id: string;
  listingId: string;
  listingTitle: string;
  sellerName: string;
  buyerName: string;
  lastMessage: string;
  updatedAt: string;
  unreadCount: number;
};

export type ChatMessage = {
  id: string;
  threadId: string;
  senderId: string;
  senderName: string;
  body: string;
  createdAt: string;
};

export type RecommendationEventType = 'view' | 'favorite' | 'search' | 'message';

export type RecommendationEvent = {
  id: string;
  type: RecommendationEventType;
  listingId?: string;
  category?: ListingCategory;
  location?: string;
  query?: string;
  price?: number;
  createdAt: string;
};

export type RecommendationResult = {
  listing: Listing;
  reason: string;
  score: number;
};
