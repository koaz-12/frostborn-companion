import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';
import { RESOURCE_GUIDES } from '../src/data/resourceGuides';
import { KNOWN_MATERIALS } from '../src/constants/materials';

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
});
