import { readFile, writeFile } from 'fs/promises';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dir = dirname(fileURLToPath(import.meta.url));
const IN_FILE = join(__dir, 'swiss-products-raw.json');
const OUT_FILE = join(__dir, '../public/swiss-products.json');

function validMacro(val) {
  return typeof val === 'number' && !isNaN(val) && val > 0;
}

async function main() {
  const raw = JSON.parse(await readFile(IN_FILE, 'utf-8'));
  console.log(`Input: ${raw.length} products`);

  const processed = raw
    .filter(p => p.barcode && p.name && p.calories_per_100g > 0)
    .map(p => ({
      barcode: p.barcode,
      name: p.name.charAt(0).toUpperCase() + p.name.slice(1),
      brand: p.brand || '',
      calories_per_100g: p.calories_per_100g,
      ...(p.serving_size_g && { serving_size_g: p.serving_size_g }),
      ...(p.category && { category: p.category }),
      ...(validMacro(p.protein_per_100g) && { protein_per_100g: p.protein_per_100g }),
      ...(validMacro(p.carbs_per_100g) && { carbs_per_100g: p.carbs_per_100g }),
      ...(validMacro(p.fat_per_100g) && { fat_per_100g: p.fat_per_100g }),
      ...(validMacro(p.fiber_per_100g) && { fiber_per_100g: p.fiber_per_100g }),
    }));

  // Deduplicate
  const seen = new Set();
  const deduped = processed.filter(p => {
    if (seen.has(p.barcode)) return false;
    seen.add(p.barcode);
    return true;
  });

  deduped.sort((a, b) => a.name.localeCompare(b.name));

  await writeFile(OUT_FILE, JSON.stringify(deduped));
  console.log(`Output: ${deduped.length} products written to ${OUT_FILE}`);
  console.log(`File size: ${(JSON.stringify(deduped).length / 1024 / 1024).toFixed(2)} MB`);
}

main().catch(console.error);
