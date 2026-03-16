import { openDB } from 'idb';
import type { IDBPDatabase } from 'idb';
import type { SwissProduct, FavoriteItem, MealTemplate, CustomFood } from '../types';

const DB_NAME = 'calorie-tracker';
const DB_VERSION = 2;

let dbPromise: Promise<IDBPDatabase> | null = null;

export function getDB(): Promise<IDBPDatabase> {
  if (!dbPromise) {
    dbPromise = openDB(DB_NAME, DB_VERSION, {
      upgrade(db, oldVersion) {
        // v1: products store
        if (oldVersion < 1) {
          const store = db.createObjectStore('products', { keyPath: 'barcode' });
          store.createIndex('by_name', 'name');
        }
        // v2: favorites, templates, customFoods
        if (oldVersion < 2) {
          db.createObjectStore('favorites', { keyPath: 'id' });
          db.createObjectStore('templates', { keyPath: 'id' });
          const customFoodsStore = db.createObjectStore('customFoods', { keyPath: 'id' });
          customFoodsStore.createIndex('by_name', 'name');
        }
      },
    });
  }
  return dbPromise;
}

export type SeedStatus = 'idle' | 'seeding' | 'done' | 'error' | 'unavailable';

export async function seedProductsIfEmpty(
  onProgress?: (pct: number) => void
): Promise<SeedStatus> {
  const db = await getDB();
  const count = await db.count('products');

  // Check if common foods are already seeded by looking for a dish_ entry
  const hasDishes = count > 0 ? !!(await db.get('products', 'dish_001')) : false;

  if (count > 0 && hasDishes) return 'done';

  try {
    const BATCH = 500;

    // Seed swiss-products.json if DB is empty
    if (count === 0) {
      const res = await fetch('/swiss-products.json');
      if (!res.ok) return 'unavailable';
      const products: SwissProduct[] = await res.json();
      const total = products.length;
      for (let i = 0; i < total; i += BATCH) {
        const chunk = products.slice(i, i + BATCH);
        const tx = db.transaction('products', 'readwrite');
        await Promise.all([...chunk.map(p => tx.store.put(p)), tx.done]);
        onProgress?.(Math.round(((i + chunk.length) / total) * 50));
      }
    } else {
      onProgress?.(50);
    }

    // Seed common-foods.json if not yet present
    if (!hasDishes) {
      const commonRes = await fetch('/common-foods.json');
      if (commonRes.ok) {
        const commonFoods: SwissProduct[] = await commonRes.json();
        const commonTotal = commonFoods.length;
        for (let i = 0; i < commonTotal; i += BATCH) {
          const chunk = commonFoods.slice(i, i + BATCH);
          const tx = db.transaction('products', 'readwrite');
          await Promise.all([...chunk.map(p => tx.store.put(p)), tx.done]);
          onProgress?.(50 + Math.round(((i + chunk.length) / commonTotal) * 50));
        }
      }
    }

    onProgress?.(100);
    return 'done';
  } catch {
    return 'error';
  }
}

function normalizeProductName(name: string): string {
  return name
    .toLowerCase()
    // Remove size info: "500ml", "50cl", "0,5 liter", "0.5l", "1.5l", etc.
    .replace(/\b\d+([.,]\d+)?\s*(ml|cl|dl|l|liter|litre|kg|g|gr)\b/gi, '')
    // Remove packaging info: "PET", "CAN", "DOSE", "FLASCHE", "BOUTEILLE"
    .replace(/\b(pet|can|dose|flasche|bouteille|brik|tetra)\b/gi, '')
    // Collapse multiple spaces
    .replace(/\s+/g, ' ')
    .trim();
}

function toTitleCase(name: string): string {
  // Only convert if the name is fully upper-case (all significant chars are caps)
  const letters = name.replace(/[^a-zA-Z]/g, '');
  if (letters.length > 0 && letters === letters.toUpperCase()) {
    return name
      .toLowerCase()
      .replace(/(?:^|\s)\S/g, (ch) => ch.toUpperCase());
  }
  return name;
}

export async function searchByName(query: string, limit = 20): Promise<SwissProduct[]> {
  const db = await getDB();
  const lower = query.toLowerCase();
  const all = await db.getAll('products');

  // 1. Filter: must match query and have calories > 0
  const matched = all.filter(
    (p) =>
      p.calories_per_100g > 0 &&
      (p.name.toLowerCase().includes(lower) || p.brand?.toLowerCase().includes(lower))
  );

  // 2. Deduplicate: group by normalized name + brand, keep highest calorie entry
  const groups = new Map<string, SwissProduct>();
  for (const p of matched) {
    const key = `${normalizeProductName(p.name)}|||${(p.brand ?? '').toLowerCase().trim()}`;
    const existing = groups.get(key);
    if (!existing || p.calories_per_100g > existing.calories_per_100g) {
      groups.set(key, p);
    }
  }
  const deduped = Array.from(groups.values());

  // 3. Sort by relevance: common foods/dishes (dish_ barcodes) first, then by
  //    exact prefix match, then alphabetically within each tier.
  deduped.sort((a, b) => {
    const aDish = a.barcode.startsWith('dish_');
    const bDish = b.barcode.startsWith('dish_');
    if (aDish && !bDish) return -1;
    if (!aDish && bDish) return 1;
    const aName = a.name.toLowerCase();
    const bName = b.name.toLowerCase();
    const aPrefix = aName.startsWith(lower);
    const bPrefix = bName.startsWith(lower);
    if (aPrefix && !bPrefix) return -1;
    if (!aPrefix && bPrefix) return 1;
    return aName.localeCompare(bName);
  });

  // 4. Limit and fix ALL-CAPS names
  return deduped.slice(0, limit).map((p) => ({
    ...p,
    name: toTitleCase(p.name),
    brand: p.brand ? toTitleCase(p.brand) : p.brand,
  }));
}

export async function getByBarcode(barcode: string): Promise<SwissProduct | undefined> {
  const db = await getDB();
  return db.get('products', barcode);
}

// ─── Favorites ───

export async function saveFavorite(item: FavoriteItem): Promise<void> {
  const db = await getDB();
  await db.put('favorites', item);
}

export async function deleteFavorite(id: string): Promise<void> {
  const db = await getDB();
  await db.delete('favorites', id);
}

export async function getAllFavorites(): Promise<FavoriteItem[]> {
  const db = await getDB();
  return db.getAll('favorites');
}

// ─── Templates ───

export async function saveTemplate(template: MealTemplate): Promise<void> {
  const db = await getDB();
  await db.put('templates', template);
}

export async function deleteTemplate(id: string): Promise<void> {
  const db = await getDB();
  await db.delete('templates', id);
}

export async function getAllTemplates(): Promise<MealTemplate[]> {
  const db = await getDB();
  return db.getAll('templates');
}

// ─── Custom Foods ───

export async function saveCustomFood(food: CustomFood): Promise<void> {
  const db = await getDB();
  await db.put('customFoods', food);
}

export async function deleteCustomFood(id: string): Promise<void> {
  const db = await getDB();
  await db.delete('customFoods', id);
}

export async function getAllCustomFoods(): Promise<CustomFood[]> {
  const db = await getDB();
  return db.getAll('customFoods');
}

export async function searchCustomFoods(query: string, limit = 20): Promise<CustomFood[]> {
  const db = await getDB();
  const lower = query.toLowerCase();
  const all = await db.getAll('customFoods');
  const results: CustomFood[] = [];
  for (const f of all) {
    if (f.name.toLowerCase().includes(lower) || f.brand?.toLowerCase().includes(lower)) {
      results.push(f);
      if (results.length >= limit) break;
    }
  }
  return results;
}
