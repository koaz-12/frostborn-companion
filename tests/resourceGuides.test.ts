import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';
import { RESOURCE_GUIDES } from '../src/data/resourceGuides';
import { KNOWN_MATERIALS } from '../src/constants/materials';
import itemsDataRaw from '../src/data/items.json';
import { ItemDonation } from '../src/types';

describe('Resource Utility Guide Catalog', () => {
  it('covers 100% of KNOWN_MATERIALS plus extra Frostborn resources', () => {
    const guideIds = new Set(RESOURCE_GUIDES.map((r) => r.id));
    const missing = Object.keys(KNOWN_MATERIALS).filter((id) => !guideIds.has(id));
    expect(missing).toEqual([]);
    expect(RESOURCE_GUIDES.length).toBeGreaterThanOrEqual(75);
  });

  it('has unique IDs, complete uses/sources/tips, and matching offline PNG sprites', () => {
    const seen = new Set<string>();
    const itemsDir = path.resolve(process.cwd(), 'public/items');

    for (const entry of RESOURCE_GUIDES) {
      expect(seen.has(entry.id)).toBe(false);
      seen.add(entry.id);
      expect(entry.name.trim().length).toBeGreaterThan(0);
      expect(entry.summary.trim().length).toBeGreaterThan(10);
      expect(entry.uses.length).toBeGreaterThan(0);
      expect(entry.howToGet.length).toBeGreaterThan(0);
      expect(entry.proTip.trim().length).toBeGreaterThan(10);
      expect(fs.existsSync(path.join(itemsDir, `${entry.id}.png`))).toBe(true);
    }
  });

  it('links every craftRecipe ingredient in items.json to a valid resource guide and covers rope & chain mastery items', () => {
    const guideIds = new Set(RESOURCE_GUIDES.map((r) => r.id));
    const items = itemsDataRaw.items as ItemDonation[];
    const missingIngredients: string[] = [];
    let ropeRecipes = 0;
    let chainRecipes = 0;

    for (const item of items) {
      if (!item.craftRecipe) continue;
      for (const matId of Object.keys(item.craftRecipe)) {
        if (!guideIds.has(matId)) missingIngredients.push(`${item.id}:${matId}`);
        if (matId === 'rope') ropeRecipes++;
        if (matId === 'chain') chainRecipes++;
      }
    }

    expect(missingIngredients).toEqual([]);
    expect(ropeRecipes).toBeGreaterThanOrEqual(10);
    expect(chainRecipes).toBeGreaterThanOrEqual(5);
  });

  it('has an offline PNG sprite for every weapon, armor, and tool in items.json', () => {
    const itemsDir = path.resolve(process.cwd(), 'public/items');
    const items = itemsDataRaw.items as ItemDonation[];
    const missingGearSprites = items
      .filter((item) => !fs.existsSync(path.join(itemsDir, `${item.id}.png`)))
      .map((item) => item.id);
    expect(missingGearSprites).toEqual([]);
  });

  it('excludes fictitious Frostborn materials and equipment from catalogs', () => {
    const obsoleteIds = [
      'bronze_ingot',
      'bronze_sword',
      'silver_ingot',
      'granite',
      'gears',
      'piece_of_sail',
      'boat_figurehead'
    ];
    const materialIds = new Set(Object.keys(KNOWN_MATERIALS));
    const guideIds = new Set(RESOURCE_GUIDES.map((r) => r.id));
    const itemIds = new Set((itemsDataRaw.items as ItemDonation[]).map((item) => item.id));

    for (const id of obsoleteIds) {
      expect(materialIds.has(id)).toBe(false);
      expect(guideIds.has(id)).toBe(false);
      expect(itemIds.has(id)).toBe(false);
    }

    expect(guideIds.has('orichalcum_ore')).toBe(true);
    expect(guideIds.has('orichalcum_ingot')).toBe(true);
  });
});
