// @ts-check
// Downloads Swiss products from Open Food Facts API using curl (more reliable on macOS)
import { writeFile, mkdir } from 'fs/promises';
import { execFile } from 'child_process';
import { promisify } from 'util';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const exec = promisify(execFile);
const __dir = dirname(fileURLToPath(import.meta.url));
const OUT_DIR = join(__dir, '../public');
const OUT_FILE = join(OUT_DIR, 'swiss-products.json');

const FIELDS = 'code,product_name,brands,energy-kcal_100g,serving_size,categories_tags,proteins_100g,carbohydrates_100g,fat_100g,fiber_100g';
const PAGE_SIZE = 1000;

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

async function fetchPage(page, retries = 4) {
  const url = `https://world.openfoodfacts.org/cgi/search.pl?action=process` +
    `&tagtype_0=countries&tag_contains_0=contains&tag_0=switzerland` +
    `&fields=${FIELDS}&json=1&page_size=${PAGE_SIZE}&page=${page}`;

  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const { stdout } = await exec('curl', [
        '-s', '--max-time', '30', '--retry', '2',
        '-H', 'User-Agent: CalorieTracker/1.0',
        url,
      ], { maxBuffer: 10 * 1024 * 1024 });
      return JSON.parse(stdout);
    } catch (e) {
      if (attempt === retries) throw e;
      const wait = attempt * 2000;
      await sleep(wait);
    }
  }
}

function parseProduct(p) {
  const barcode = p.code?.trim();
  const name = p.product_name?.trim();
  const brand = (Array.isArray(p.brands) ? p.brands[0] : p.brands?.split(',')[0])?.trim() ?? '';
  const kcal = parseFloat(p['energy-kcal_100g']);
  if (!barcode || !name || isNaN(kcal) || kcal <= 0) return null;

  const servingMatch = p.serving_size?.match(/(\d+(?:[.,]\d+)?)\s*g/);
  const serving_size_g = servingMatch ? parseFloat(servingMatch[1].replace(',', '.')) : undefined;

  const cats = p.categories_tags;
  const category = Array.isArray(cats)
    ? cats.find(c => c.startsWith('en:'))?.replace('en:', '') ?? ''
    : '';

  const protein = parseFloat(p.proteins_100g);
  const carbs = parseFloat(p.carbohydrates_100g);
  const fat = parseFloat(p.fat_100g);
  const fiber = parseFloat(p.fiber_100g);

  return {
    barcode,
    name: name.charAt(0).toUpperCase() + name.slice(1),
    brand,
    calories_per_100g: Math.round(kcal),
    ...(serving_size_g && { serving_size_g }),
    ...(category && { category }),
    ...(!isNaN(protein) && protein > 0 && { protein_per_100g: Math.round(protein * 10) / 10 }),
    ...(!isNaN(carbs) && carbs > 0 && { carbs_per_100g: Math.round(carbs * 10) / 10 }),
    ...(!isNaN(fat) && fat > 0 && { fat_per_100g: Math.round(fat * 10) / 10 }),
    ...(!isNaN(fiber) && fiber > 0 && { fiber_per_100g: Math.round(fiber * 10) / 10 }),
  };
}

async function main() {
  await mkdir(OUT_DIR, { recursive: true });
  console.log('Fetching Swiss products from Open Food Facts API (via curl)...');

  const first = await fetchPage(1);
  const total = first.count;
  const totalPages = Math.ceil(total / PAGE_SIZE);
  console.log(`Total Swiss products: ${total} (~${totalPages} pages)`);

  const allProducts = [];
  for (const p of first.products) {
    const parsed = parseProduct(p);
    if (parsed) allProducts.push(parsed);
  }
  process.stdout.write(`  Page 1/${totalPages} — ${allProducts.length} products\n`);

  // Fetch 3 pages concurrently with delay between batches
  const CONCURRENT = 3;
  for (let page = 2; page <= totalPages; page += CONCURRENT) {
    const batch = [];
    for (let i = page; i < Math.min(page + CONCURRENT, totalPages + 1); i++) {
      batch.push(fetchPage(i));
    }
    const results = await Promise.all(batch);
    for (const data of results) {
      for (const p of data?.products ?? []) {
        const parsed = parseProduct(p);
        if (parsed) allProducts.push(parsed);
      }
    }
    const currentPage = Math.min(page + CONCURRENT - 1, totalPages);
    process.stdout.write(`  Page ${currentPage}/${totalPages} — ${allProducts.length} products\n`);
    await sleep(500);
  }

  console.log(`\nFetched ${allProducts.length} valid products total`);

  // Deduplicate by barcode
  const seen = new Set();
  const deduped = allProducts.filter(p => {
    if (seen.has(p.barcode)) return false;
    seen.add(p.barcode);
    return true;
  });

  deduped.sort((a, b) => a.name.localeCompare(b.name, 'de-CH'));

  await writeFile(OUT_FILE, JSON.stringify(deduped));
  const sizeMB = (JSON.stringify(deduped).length / 1024 / 1024).toFixed(2);
  console.log(`✓ Written ${deduped.length} products to ${OUT_FILE} (${sizeMB} MB)`);
  console.log('DB ready — reload the app to seed IndexedDB on first visit.');
}

main().catch(e => { console.error(e); process.exit(1); });
