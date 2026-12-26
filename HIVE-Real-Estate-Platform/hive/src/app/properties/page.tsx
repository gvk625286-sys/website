import { Suspense } from 'react';
import type { Metadata } from 'next';
import { PropertiesClient } from '@/components/PropertiesClient';

export const metadata: Metadata = {
  title: 'Explore Properties',
  description: 'Search verified villas, apartments, houses, commercial towers, offices, shops, and plots on HIVE.',
};

export default function PropertiesPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-20 text-center text-sm text-navy-500">
          Loading HIVE listings...
        </div>
      }
    >
      <PropertiesClient />
    </Suspense>
  );
}
