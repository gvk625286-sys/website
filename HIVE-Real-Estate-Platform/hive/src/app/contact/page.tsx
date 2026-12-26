'use client';

import { useState } from 'react';
import dynamic from 'next/dynamic';
import { Clock, Mail, MapPin, Phone, Send } from 'lucide-react';
import { toast } from 'sonner';
import type { PropertyItem } from '@/lib/types';

const PropertyMap = dynamic(() => import('@/components/PropertyMap').then((m) => m.PropertyMap), {
  ssr: false,
});

const HQ_PIN: PropertyItem = {
  id: 'hive-hq',
  slug: 'about',
  owner_id: '',
  agent_id: null,
  title: 'HIVE Global Headquarters',
  description: '450 Wilshire Blvd, Beverly Hills',
  listing_type: 'buy',
  property_type: 'office',
  status: 'active',
  verified: 1,
  featured: 1,
  price: 0,
  price_unit: 'total',
  currency: 'USD',
  address: '450 Wilshire Blvd, Suite 1200',
  locality: 'Beverly Hills',
  city: 'Beverly Hills',
  state: 'CA',
  country: 'United States',
  postal_code: '90212',
  latitude: 34.0672,
  longitude: -118.4004,
  bedrooms: 0,
  bathrooms: 0,
  area_sqft: 0,
  lot_size_sqft: 0,
  year_built: 2025,
  parking_spaces: 0,
  floors: 1,
  floor_number: 12,
  furnishing: 'furnished',
  facing: 'South',
  floor_plan_url: '',
  nearby_places_json: '[]',
  views_count: 0,
  created_at: '',
  updated_at: '',
  images: [{ id: 'hq', property_id: 'hive-hq', url: '/images/office-interior.jpg', caption: 'HIVE HQ', is_primary: 1, sort_order: 0 }],
  amenities: [],
};

export default function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('Private Property Consultation');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, phone, subject, message }),
      });
      const data = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) throw new Error(data.error || 'Could not send message');
      toast.success(data.message || 'Message sent!');
      setName('');
      setEmail('');
      setPhone('');
      setMessage('');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Submission failed');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-2xl text-center">
        <span className="text-xs font-bold uppercase tracking-[0.22em] text-gold-600 dark:text-gold-300">
          Private Concierge
        </span>
        <h1 className="mt-2 font-serif text-4xl font-bold text-navy-900 dark:text-white">
          Contact HIVE
        </h1>
        <p className="mt-2 text-sm text-navy-600 dark:text-beige-200/75">
          Questions about buying, listing, partnerships, or brokerage onboarding? Our advisors are ready to assist.
        </p>
      </div>

      <div className="mt-12 grid gap-8 lg:grid-cols-12">
        {/* Form */}
        <form onSubmit={handleSubmit} className="hive-card space-y-4 p-7 sm:p-9 lg:col-span-7">
          <h2 className="font-serif text-2xl font-semibold text-navy-900 dark:text-white">
            Send a Message
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-xs font-semibold text-navy-600 dark:text-beige-200/70">Full Name</label>
              <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Alex Morgan" className="hive-input mt-1" />
            </div>
            <div>
              <label className="text-xs font-semibold text-navy-600 dark:text-beige-200/70">Email Address</label>
              <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@domain.com" className="hive-input mt-1" />
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-xs font-semibold text-navy-600 dark:text-beige-200/70">Phone / WhatsApp</label>
              <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+1 (310) 555-0199" className="hive-input mt-1" />
            </div>
            <div>
              <label className="text-xs font-semibold text-navy-600 dark:text-beige-200/70">Subject</label>
              <select value={subject} onChange={(e) => setSubject(e.target.value)} className="hive-input mt-1">
                <option>Private Property Consultation</option>
                <option>List / Sell My Property</option>
                <option>Agent &amp; Brokerage Partnership</option>
                <option>Commercial &amp; Investment Inquiry</option>
                <option>Technical Support</option>
              </select>
            </div>
          </div>
          <div>
            <label className="text-xs font-semibold text-navy-600 dark:text-beige-200/70">Message</label>
            <textarea
              required
              rows={5}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Tell us how our team can help..."
              className="hive-input mt-1"
            />
          </div>
          <button type="submit" disabled={busy} className="hive-btn-gold w-full py-3.5 sm:w-auto sm:px-8">
            <Send className="h-4 w-4" />
            {busy ? 'Sending...' : 'Send Message'}
          </button>
        </form>

        {/* Info & Map */}
        <div className="space-y-6 lg:col-span-5">
          <div className="hive-card space-y-5 p-7">
            <h2 className="font-serif text-xl font-semibold text-navy-900 dark:text-white">
              Global Advisory Office
            </h2>
            <div className="space-y-4 text-sm text-navy-700 dark:text-beige-100/85">
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-gold-500" />
                <div>
                  <p className="font-semibold">Beverly Hills HQ</p>
                  <p className="text-xs text-navy-500 dark:text-beige-200/70">
                    450 Wilshire Blvd, Suite 1200, Beverly Hills, CA 90212
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="mt-0.5 h-5 w-5 shrink-0 text-gold-500" />
                <div>
                  <p className="font-semibold">Concierge Desk</p>
                  <p className="text-xs text-navy-500 dark:text-beige-200/70">+1 (310) 555-0199</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Mail className="mt-0.5 h-5 w-5 shrink-0 text-gold-500" />
                <div>
                  <p className="font-semibold">Email</p>
                  <p className="text-xs text-navy-500 dark:text-beige-200/70">concierge@hive.realestate</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Clock className="mt-0.5 h-5 w-5 shrink-0 text-gold-500" />
                <div>
                  <p className="font-semibold">Advisory Hours</p>
                  <p className="text-xs text-navy-500 dark:text-beige-200/70">Mon–Sat · 9:00 AM – 7:00 PM PT</p>
                </div>
              </div>
            </div>
          </div>

          <PropertyMap properties={[HQ_PIN]} heightClass="h-[260px]" singleZoom={13} />
        </div>
      </div>
    </div>
  );
}
