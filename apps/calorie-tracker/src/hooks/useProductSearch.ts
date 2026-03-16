import { useState, useEffect, useRef } from 'react';
import type { SwissProduct, CustomFood } from '../types';
import { searchByName, getByBarcode, searchCustomFoods } from '../lib/db';

export type ProductSearchResult = SwissProduct & { _isCustom?: boolean };

function customFoodToSwissProduct(food: CustomFood): ProductSearchResult {
  return {
    barcode: `custom_${food.id}`,
    name: food.name,
    brand: food.brand ?? '',
    calories_per_100g: food.calories_per_100g,
    protein_per_100g: food.protein_per_100g,
    carbs_per_100g: food.carbs_per_100g,
    fat_per_100g: food.fat_per_100g,
    fiber_per_100g: food.fiber_per_100g,
    serving_size_g: food.serving_size_g,
    _isCustom: true,
  };
}

export function useProductSearch() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<ProductSearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    if (!query.trim()) { setResults([]); return; }
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(async () => {
      setLoading(true);
      try {
        const isBarcode = /^\d{8,14}$/.test(query.trim());
        if (isBarcode) {
          const product = await getByBarcode(query.trim());
          setResults(product ? [product] : []);
        } else {
          const lowerQuery = query.toLowerCase().trim();
          const [dbResults, customResults] = await Promise.all([
            searchByName(lowerQuery),
            searchCustomFoods(lowerQuery),
          ]);
          const customMapped = customResults.map(customFoodToSwissProduct);
          // Custom foods first, then database results; deduplicate by barcode
          const seen = new Set<string>();
          const merged: ProductSearchResult[] = [];
          for (const item of [...customMapped, ...dbResults]) {
            if (!seen.has(item.barcode)) {
              seen.add(item.barcode);
              merged.push(item);
            }
          }
          setResults(merged);
        }
      } finally {
        setLoading(false);
      }
    }, 300);
    return () => clearTimeout(debounceRef.current);
  }, [query]);

  return { query, setQuery, results, loading };
}
