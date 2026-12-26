'use client';

import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { PropertyItem } from '@/lib/types';
import { toast } from 'sonner';

interface CompareContextValue {
  items: PropertyItem[];
  toggleCompare: (property: PropertyItem) => void;
  removeCompare: (id: string) => void;
  clearCompare: () => void;
  isComparing: (id: string) => boolean;
}

const CompareContext = createContext<CompareContextValue>({
  items: [],
  toggleCompare: () => {},
  removeCompare: () => {},
  clearCompare: () => {},
  isComparing: () => false,
});

export function CompareProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<PropertyItem[]>([]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('hive_compare');
      if (saved) setItems(JSON.parse(saved));
    } catch {}
  }, []);

  const persist = (next: PropertyItem[]) => {
    setItems(next);
    try {
      localStorage.setItem('hive_compare', JSON.stringify(next));
    } catch {}
  };

  const toggleCompare = useCallback((property: PropertyItem) => {
    setItems((prev) => {
      const exists = prev.some((p) => p.id === property.id);
      if (exists) {
        const next = prev.filter((p) => p.id !== property.id);
        try { localStorage.setItem('hive_compare', JSON.stringify(next)); } catch {}
        toast.info('Removed from comparison');
        return next;
      }
      if (prev.length >= 4) {
        toast.warning('You can compare up to 4 properties at once');
        return prev;
      }
      const next = [...prev, property];
      try { localStorage.setItem('hive_compare', JSON.stringify(next)); } catch {}
      toast.success(`Added "${property.title}" to comparison`);
      return next;
    });
  }, []);

  const removeCompare = useCallback((id: string) => {
    setItems((prev) => {
      const next = prev.filter((p) => p.id !== id);
      try { localStorage.setItem('hive_compare', JSON.stringify(next)); } catch {}
      return next;
    });
  }, []);

  const clearCompare = useCallback(() => persist([]), []);

  const isComparing = useCallback((id: string) => items.some((p) => p.id === id), [items]);

  return (
    <CompareContext.Provider
      value={{ items, toggleCompare, removeCompare, clearCompare, isComparing }}
    >
      {children}
    </CompareContext.Provider>
  );
}

export function useCompare() {
  return useContext(CompareContext);
}
