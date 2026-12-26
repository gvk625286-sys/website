export type UserRole = 'buyer' | 'tenant' | 'seller' | 'landlord' | 'agent' | 'admin';

export type ListingType = 'buy' | 'rent';

export type PropertyType =
  | 'apartment'
  | 'villa'
  | 'house'
  | 'plot'
  | 'commercial'
  | 'office'
  | 'shop';

export type PropertyStatus = 'active' | 'pending' | 'sold' | 'rented' | 'rejected';

export type FurnishingStatus = 'furnished' | 'semi-furnished' | 'unfurnished';

export interface NearbyPlace {
  name: string;
  category: 'school' | 'hospital' | 'shopping' | 'transport' | 'park' | 'dining';
  distance_km: number;
}

export interface PropertyImage {
  id: string;
  property_id: string;
  url: string;
  caption: string;
  is_primary: number;
  sort_order: number;
}

export interface PropertyAmenity {
  id: string;
  property_id: string;
  name: string;
  category: string;
}

export interface AgentSummary {
  id: string;
  user_id: string;
  full_name: string;
  email: string;
  phone: string;
  whatsapp: string;
  avatar_url: string;
  bio: string;
  agency_name: string;
  license_number: string;
  specialization: string;
  experience_years: number;
  rating: number;
  reviews_count: number;
  total_sales: number;
  languages: string;
  verified: number;
  featured: number;
}

export interface PropertyItem {
  id: string;
  slug: string;
  owner_id: string;
  agent_id: string | null;
  title: string;
  description: string;
  listing_type: ListingType;
  property_type: PropertyType;
  status: PropertyStatus;
  verified: number;
  featured: number;
  price: number;
  price_unit: string;
  currency: string;
  address: string;
  locality: string;
  city: string;
  state: string;
  country: string;
  postal_code: string;
  latitude: number;
  longitude: number;
  bedrooms: number;
  bathrooms: number;
  area_sqft: number;
  lot_size_sqft: number;
  year_built: number;
  parking_spaces: number;
  floors: number;
  floor_number: number;
  furnishing: FurnishingStatus;
  facing: string;
  floor_plan_url: string;
  nearby_places_json: string;
  nearby_places?: NearbyPlace[];
  views_count: number;
  created_at: string;
  updated_at: string;
  images: PropertyImage[];
  amenities: PropertyAmenity[];
  agent?: AgentSummary | null;
  is_favorited?: boolean;
  match_score?: number;
}

export interface AuthUser {
  id: string;
  email: string;
  role: UserRole;
  email_verified: number;
  is_active: number;
  full_name: string;
  phone: string;
  whatsapp: string;
  avatar_url: string;
  bio: string;
  city: string;
  company: string;
  notification_email: number;
  notification_sms: number;
  theme: string;
  agent_id?: string | null;
}

export interface ReviewItem {
  id: string;
  property_id: string;
  agent_id: string | null;
  user_id: string;
  user_name: string;
  user_avatar: string;
  rating: number;
  title: string;
  comment: string;
  created_at: string;
}

export interface NotificationItem {
  id: string;
  user_id: string;
  title: string;
  message: string;
  type: string;
  link: string;
  is_read: number;
  created_at: string;
}
