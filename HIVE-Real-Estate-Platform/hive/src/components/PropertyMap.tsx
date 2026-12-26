'use client';

import { useEffect, useRef } from 'react';
import type { PropertyItem } from '@/lib/types';
import { formatCompactPrice, formatPrice } from '@/lib/utils';

interface PropertyMapProps {
  properties: PropertyItem[];
  heightClass?: string;
  selectedId?: string;
  singleZoom?: number;
}

export function PropertyMap({
  properties,
  heightClass = 'h-[420px]',
  selectedId,
  singleZoom = 14,
}: PropertyMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<unknown>(null);

  useEffect(() => {
    let cancelled = false;
    let mapInstance: import('leaflet').Map | null = null;

    async function init() {
      if (!containerRef.current || properties.length === 0) return;
      const L = (await import('leaflet')).default;
      if (cancelled || !containerRef.current) return;

      // Clear previous map if any
      if (mapRef.current) {
        (mapRef.current as import('leaflet').Map).remove();
        mapRef.current = null;
      }

      const validProps = properties.filter(
        (p) => typeof p.latitude === 'number' && typeof p.longitude === 'number'
      );
      if (validProps.length === 0) return;

      const center: [number, number] = [validProps[0].latitude, validProps[0].longitude];
      mapInstance = L.map(containerRef.current, {
        center,
        zoom: validProps.length === 1 ? singleZoom : 5,
        scrollWheelZoom: true,
      });
      mapRef.current = mapInstance;

      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors',
        maxZoom: 19,
      }).addTo(mapInstance);

      const bounds = L.latLngBounds([]);

      for (const p of validProps) {
        const isSelected = p.id === selectedId;
        const priceLabel = p.price > 0 ? formatCompactPrice(p.price, p.currency) : 'HIVE HQ';
        const icon = L.divIcon({
          className: 'hive-map-marker',
          html: `<div style="
            display:inline-block;
            width:max-content;
            background:${isSelected ? '#CFA140' : '#091224'};
            color:${isSelected ? '#091224' : '#F5EAD0'};
            border:2px solid #DDB968;
            border-radius:9999px;
            padding:5px 12px;
            font-size:11px;
            font-weight:700;
            line-height:1.1;
            white-space:nowrap;
            box-shadow:0 8px 20px rgba(9,18,36,0.35);
            transform:translate(-50%,-50%);
          ">${priceLabel}</div>`,
          iconSize: [0, 0],
        });

        const img = p.images?.[0]?.url || '/images/villa-emerald.jpg';
        const priceLine =
          p.price > 0
            ? `<div style="font-weight:700;font-size:13px;margin-bottom:2px;">${formatPrice(p.price, p.currency, p.price_unit)}</div>`
            : '';
        const actionLink =
          p.price > 0
            ? `<a href="/properties/${p.slug}" style="display:inline-block;background:#091224;color:#EAD39D;font-size:11px;font-weight:600;padding:5px 10px;border-radius:8px;text-decoration:none;">View Details →</a>`
            : `<a href="/contact" style="display:inline-block;background:#091224;color:#EAD39D;font-size:11px;font-weight:600;padding:5px 10px;border-radius:8px;text-decoration:none;">Get in Touch →</a>`;
        const popupHtml = `
          <div style="font-family:system-ui,sans-serif;overflow:hidden;">
            <img src="${img}" alt="${p.title.replace(/"/g, '&quot;')}" style="width:100%;height:110px;object-fit:cover;display:block;" />
            <div style="padding:10px 12px;background:#fff;color:#091224;">
              ${priceLine}
              <div style="font-size:12px;font-weight:600;line-height:1.3;margin-bottom:4px;">${p.title}</div>
              <div style="font-size:11px;color:#5A78A4;margin-bottom:8px;">${p.city}${p.state ? `, ${p.state}` : ''}</div>
              ${actionLink}
            </div>
          </div>
        `;

        const marker = L.marker([p.latitude, p.longitude], { icon }).addTo(mapInstance);
        marker.bindPopup(popupHtml);
        bounds.extend([p.latitude, p.longitude]);
      }

      if (validProps.length > 1) {
        mapInstance.fitBounds(bounds, { padding: [45, 45], maxZoom: 13 });
      }
    }

    void init();

    return () => {
      cancelled = true;
      if (mapInstance) {
        mapInstance.remove();
        mapRef.current = null;
      }
    };
  }, [properties, selectedId, singleZoom]);

  return (
    <div
      className={`relative w-full overflow-hidden rounded-2xl border border-beige-200 dark:border-white/10 ${heightClass}`}
    >
      <div ref={containerRef} className="h-full w-full" />
      <div className="pointer-events-none absolute bottom-2 left-2 z-[400] rounded-lg bg-navy-950/80 px-2.5 py-1 text-[10px] font-medium text-beige-100 backdrop-blur">
        Interactive OpenStreetMap · No API key required
      </div>
    </div>
  );
}
