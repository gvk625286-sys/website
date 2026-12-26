import { z } from 'zod';

export const registerSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name is required').max(100),
  email: z.string().trim().email('Valid email is required').max(160),
  password: z.string().min(8, 'Password must be at least 8 characters').max(128),
  role: z.enum(['buyer', 'tenant', 'seller', 'landlord', 'agent']).default('buyer'),
  phone: z.string().trim().max(30).optional().default(''),
  agencyName: z.string().trim().max(120).optional().default(''),
});

export const loginSchema = z.object({
  email: z.string().trim().email('Valid email is required'),
  password: z.string().min(1, 'Password is required'),
});

export const propertySchema = z.object({
  title: z.string().trim().min(5, 'Title must be at least 5 characters').max(160),
  description: z.string().trim().min(20, 'Description must be at least 20 characters').max(5000),
  listing_type: z.enum(['buy', 'rent']),
  property_type: z.enum(['apartment', 'villa', 'house', 'plot', 'commercial', 'office', 'shop']),
  price: z.coerce.number().positive('Price must be positive').max(1_000_000_000),
  price_unit: z.enum(['total', 'month', 'year']).optional().default('total'),
  currency: z.string().trim().min(3).max(5).optional().default('USD'),
  address: z.string().trim().min(5, 'Address is required').max(250),
  locality: z.string().trim().max(120).optional().default(''),
  city: z.string().trim().min(2, 'City is required').max(100),
  state: z.string().trim().max(100).optional().default(''),
  country: z.string().trim().max(100).optional().default('United States'),
  postal_code: z.string().trim().max(20).optional().default(''),
  latitude: z.coerce.number().min(-90).max(90).optional().default(34.0522),
  longitude: z.coerce.number().min(-180).max(180).optional().default(-118.2437),
  bedrooms: z.coerce.number().int().min(0).max(50).optional().default(0),
  bathrooms: z.coerce.number().min(0).max(50).optional().default(0),
  area_sqft: z.coerce.number().min(50).max(5_000_000),
  lot_size_sqft: z.coerce.number().min(0).max(50_000_000).optional().default(0),
  year_built: z.coerce.number().int().min(1800).max(2035).optional().default(2024),
  parking_spaces: z.coerce.number().int().min(0).max(500).optional().default(1),
  floors: z.coerce.number().int().min(1).max(200).optional().default(1),
  floor_number: z.coerce.number().int().min(0).max(200).optional().default(0),
  furnishing: z.enum(['furnished', 'semi-furnished', 'unfurnished']).optional().default('semi-furnished'),
  facing: z.string().trim().max(40).optional().default('South-East'),
  floor_plan_url: z.string().trim().max(500).optional().default(''),
  images: z.array(z.string().trim().min(1).max(500)).optional().default([]),
  amenities: z.array(z.string().trim().min(1).max(80)).optional().default([]),
  nearby_places: z
    .array(
      z.object({
        name: z.string().trim().min(1).max(120),
        category: z.enum(['school', 'hospital', 'shopping', 'transport', 'park', 'dining']),
        distance_km: z.coerce.number().min(0).max(100),
      })
    )
    .optional()
    .default([]),
});

export const inquirySchema = z.object({
  property_id: z.string().min(1),
  name: z.string().trim().min(2, 'Name is required').max(120),
  email: z.string().trim().email('Valid email is required'),
  phone: z.string().trim().max(30).optional().default(''),
  message: z.string().trim().min(5, 'Please enter a short message').max(2000),
  inquiry_type: z.enum(['info', 'whatsapp', 'call', 'offer']).optional().default('info'),
});

export const appointmentSchema = z.object({
  property_id: z.string().min(1),
  visitor_name: z.string().trim().min(2, 'Name is required').max(120),
  visitor_email: z.string().trim().email('Valid email is required'),
  visitor_phone: z.string().trim().max(30).optional().default(''),
  visit_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Choose a valid date'),
  visit_time: z.string().trim().min(3, 'Choose a time slot').max(20),
  visit_mode: z.enum(['in_person', 'video']).optional().default('in_person'),
  notes: z.string().trim().max(1000).optional().default(''),
});

export const reviewSchema = z.object({
  property_id: z.string().min(1),
  rating: z.coerce.number().int().min(1).max(5),
  title: z.string().trim().max(120).optional().default(''),
  comment: z.string().trim().min(5, 'Review comment is required').max(1500),
});

export const reportSchema = z.object({
  property_id: z.string().min(1),
  reason: z.string().trim().min(3).max(120),
  details: z.string().trim().max(1500).optional().default(''),
});

export const profileUpdateSchema = z.object({
  full_name: z.string().trim().min(2).max(120),
  phone: z.string().trim().max(30).optional().default(''),
  whatsapp: z.string().trim().max(30).optional().default(''),
  bio: z.string().trim().max(1000).optional().default(''),
  city: z.string().trim().max(100).optional().default(''),
  company: z.string().trim().max(120).optional().default(''),
  avatar_url: z.string().trim().max(500).optional().default(''),
  notification_email: z.boolean().optional(),
  notification_sms: z.boolean().optional(),
  theme: z.enum(['light', 'dark', 'system']).optional(),
});

export const newsletterSchema = z.object({
  email: z.string().trim().email('Enter a valid email address'),
});
