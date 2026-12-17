import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';
import {
  BASE_TEMPLATES,
  buildBaseTemplate,
  calculateBaseStats,
  decodeBaseLayout,
  encodeBaseLayout,
  FURNITURE_CATALOG,
  GRID_PRESETS,
  parseTileKey,
  TIER_META
} from '../src/data/baseDesignerCatalog';
import { KNOWN_MATERIALS } from '../src/constants/materials';
import {
  rotateEdge,
  rotateTile,
  unrotateEdge,
  unrotateTile
} from '../src/components/family/baseDesignerRenderer';
import { BaseGridPreset, BaseLayoutData, CameraRotation } from '../src/types/baseDesigner';
import { simulateRaidBreach } from '../src/utils/raidPathfinder';

describe('Frostborn Base Designer Catalog & Geometry', () => {
  it('builds all templates across all grid presets within valid coordinates', () => {
    const presets: BaseGridPreset[] = ['compact_12', 'official_16', 'family_4'];

    for (const preset of presets) {
      const expectedSize = GRID_PRESETS[preset].size;
      for (const tpl of BASE_TEMPLATES) {
        const layout = buildBaseTemplate(tpl.id, preset, `Test ${tpl.id}`);
        expect(layout.size).toBe(expectedSize);
        expect(layout.preset).toBe(preset);

        for (const k of Object.keys(layout.floors)) {
          const coords = parseTileKey(k);
          expect(coords).not.toBeNull();
          const [r, c] = coords!;
          expect(r).toBeGreaterThanOrEqual(0);
          expect(r).toBeLessThan(expectedSize);
          expect(c).toBeGreaterThanOrEqual(0);
          expect(c).toBeLessThan(expectedSize);
        }

        for (const k of Object.keys(layout.hWalls)) {
          const coords = parseTileKey(k);
          expect(coords).not.toBeNull();
          const [r, c] = coords!;
          expect(r).toBeGreaterThanOrEqual(0);
          expect(r).toBeLessThanOrEqual(expectedSize);
          expect(c).toBeGreaterThanOrEqual(0);
          expect(c).toBeLessThan(expectedSize);
        }

        for (const k of Object.keys(layout.vWalls)) {
          const coords = parseTileKey(k);
          expect(coords).not.toBeNull();
          const [r, c] = coords!;
          expect(r).toBeGreaterThanOrEqual(0);
          expect(r).toBeLessThan(expectedSize);
          expect(c).toBeGreaterThanOrEqual(0);
          expect(c).toBeLessThanOrEqual(expectedSize);
        }

        for (const k of Object.keys(layout.furniture)) {
          const coords = parseTileKey(k);
          expect(coords).not.toBeNull();
          const [r, c] = coords!;
          expect(r).toBeGreaterThanOrEqual(0);
          expect(r).toBeLessThan(expectedSize);
          expect(c).toBeGreaterThanOrEqual(0);
          expect(c).toBeLessThan(expectedSize);
        }

        if (tpl.id === 'empty') {
          expect(Object.keys(layout.floors).length).toBe(0);
          expect(Object.keys(layout.hWalls).length).toBe(0);
          expect(Object.keys(layout.vWalls).length).toBe(0);
        } else {
          expect(Object.keys(layout.floors).length).toBeGreaterThan(10);
          expect(Object.keys(layout.furniture).length).toBeGreaterThan(3);
        }
      }
    }
  });

  it('uses only valid KNOWN_MATERIALS keys and existing PNG sprites across tiers, structures and furniture', () => {
    const itemsDir = path.resolve(process.cwd(), 'public/items');
    const structuresDir = path.resolve(process.cwd(), 'public/structures');

    for (const tier of [1, 2, 3, 4, 5] as const) {
      const tierMeta = TIER_META[tier];
      for (const prefix of [
        'floor',
        'wall',
        'wall_low',
        'pillar',
        'pillar_low',
        'door',
        'door_open',
        'window'
      ]) {
        const filePath = path.join(structuresDir, `${prefix}_${tier}.png`);
        expect(fs.existsSync(filePath)).toBe(true);
        expect(fs.statSync(filePath).size).toBeGreaterThan(500);
      }
      for (const matId of Object.keys(tierMeta.wallCost)) {
        expect(KNOWN_MATERIALS[matId]).toBeDefined();
      }
      for (const matId of Object.keys(tierMeta.floorCost)) {
        expect(KNOWN_MATERIALS[matId]).toBeDefined();
      }
    }

    for (const envName of ['env_tree_1', 'env_rock_1', 'env_wagon', 'char_viking']) {
      const envPath = path.join(structuresDir, `${envName}.png`);
      expect(fs.existsSync(envPath)).toBe(true);
      expect(fs.statSync(envPath).size).toBeGreaterThan(500);
    }

    for (const item of FURNITURE_CATALOG) {
      expect(fs.existsSync(path.join(itemsDir, `${item.spriteId}.png`))).toBe(true);
      const furnPath = path.join(structuresDir, `furn_${item.id}.png`);
      expect(fs.existsSync(furnPath)).toBe(true);
      expect(fs.statSync(furnPath).size).toBeGreaterThan(500);
      for (const matId of Object.keys(item.costs)) {
        expect(KNOWN_MATERIALS[matId]).toBeDefined();
      }
    }

    const sample = buildBaseTemplate('honeycomb-vault', 'family_4');
    const stats = calculateBaseStats(sample);
    expect(stats.floorCount).toBeGreaterThan(50);
    expect(stats.wallCount).toBeGreaterThan(40);
    expect(stats.chestCount).toBeGreaterThanOrEqual(16);
    expect(stats.raidEstimate.estimatedBombs).toBeGreaterThan(0);

    for (const matId of Object.keys(stats.totalMaterials)) {
      expect(KNOWN_MATERIALS[matId]).toBeDefined();
    }

    const t5Layout: BaseLayoutData = {
      id: 't5-check',
      name: 'Búnker T5',
      preset: 'compact_12',
      size: 12,
      updatedAt: Date.now(),
      floors: { '4,4': 5 },
      hWalls: {
        '4,4': { kind: 'wall', tier: 5 },
        '5,4': { kind: 'door', tier: 5 }
      },
      vWalls: {
        '4,4': { kind: 'wall', tier: 5 },
        '4,5': { kind: 'wall', tier: 5 }
      },
      furniture: { '4,4': 'massive_chest' },
      furnitureFlip: {}
    };
    const t5Stats = calculateBaseStats(t5Layout);
    expect(t5Stats.raidEstimate.t5WallsAndDoors).toBe(4);
    expect(t5Stats.totalMaterials.meteorite_ingot).toBeGreaterThan(0);
    expect(t5Stats.totalMaterials.ancient_tree_plank).toBeGreaterThan(0);
    expect(t5Stats.totalMaterials.brick).toBeGreaterThan(0);
  });

  it('simulates Dijkstra raid breach cost accurately for sealed T4, sealed T5, and breached vaults', () => {
    const makeVault = (tier: 4 | 5, openNorth = false): BaseLayoutData => ({
      id: `vault-t${tier}`,
      name: `Vault T${tier}`,
      preset: 'compact_12',
      size: 12,
      updatedAt: Date.now(),
      floors: { '4,4': tier },
      hWalls: {
        ...(openNorth ? {} : { '4,4': { kind: 'wall', tier } }),
        '5,4': { kind: 'wall', tier }
      },
      vWalls: {
        '4,4': { kind: 'wall', tier },
        '4,5': { kind: 'wall', tier }
      },
      furniture: { '4,4': 'massive_chest' },
      furnitureFlip: {}
    });

    const t4Res = simulateRaidBreach(makeVault(4), [4, 4]);
    expect(t4Res).not.toBeNull();
    expect(t4Res!.bombsNeeded).toBeGreaterThanOrEqual(1);
    expect(t4Res!.breachedEdges.length).toBeGreaterThanOrEqual(1);

    const t5Res = simulateRaidBreach(makeVault(5), [4, 4]);
    expect(t5Res).not.toBeNull();
    expect(t5Res!.bombsNeeded).toBeGreaterThanOrEqual(5);
    expect(t5Res!.breachedEdges.length).toBeGreaterThanOrEqual(1);

    const openRes = simulateRaidBreach(makeVault(5, true), [4, 4]);
    expect(openRes).not.toBeNull();
    expect(openRes!.bombsNeeded).toBe(0);
    expect(openRes!.sledgehammersNeeded).toBe(0);
    expect(openRes!.basicAxesNeeded).toBe(0);
  });

  it('round-trips encodeBaseLayout and decodeBaseLayout cleanly including furnitureFlip and rejects invalid input', () => {
    const original = buildBaseTemplate('shared-bank-hub', 'official_16', 'Fortaleza Nórdica Ñ');
    const firstFurnKey = Object.keys(original.furniture)[0];
    original.furnitureFlip = { [firstFurnKey]: true, '99,99': true };

    const code = encodeBaseLayout(original);
    expect(code.startsWith('FBBASE1:')).toBe(true);

    const decoded = decodeBaseLayout(code);
    expect(decoded).not.toBeNull();
    expect(decoded!.name).toBe('Fortaleza Nórdica Ñ');
    expect(decoded!.preset).toBe('official_16');
    expect(decoded!.size).toBe(16);
    expect(decoded!.floors).toEqual(original.floors);
    expect(decoded!.hWalls).toEqual(original.hWalls);
    expect(decoded!.vWalls).toEqual(original.vWalls);
    expect(decoded!.furniture).toEqual(original.furniture);
    expect(decoded!.furnitureFlip).toEqual({ [firstFurnKey]: true });

    expect(decodeBaseLayout('')).toBeNull();
    expect(decodeBaseLayout('not-valid-base64-!!!')).toBeNull();
    expect(decodeBaseLayout('FBBASE1:invalid')).toBeNull();
  });

  it('inverts tile and edge rotations accurately for all 4 camera angles', () => {
    const size = 16;
    const rotations: CameraRotation[] = [0, 1, 2, 3];

    for (const rot of rotations) {
      for (const [r, c] of [
        [0, 0],
        [3, 11],
        [15, 15],
        [7, 2]
      ]) {
        const [rr, rc] = rotateTile(r, c, size, rot);
        const [ur, uc] = unrotateTile(rr, rc, size, rot);
        expect([ur, uc]).toEqual([r, c]);
      }

      // Test horizontal edges
      for (const [r, c] of [
        [0, 0],
        [5, 9],
        [16, 15]
      ]) {
        const rotated = rotateEdge('h', r, c, size, rot);
        const unrotated = unrotateEdge(rotated.axis, rotated.r, rotated.c, size, rot);
        expect(unrotated).toEqual({ axis: 'h', r, c });
      }

      // Test vertical edges
      for (const [r, c] of [
        [0, 0],
        [9, 5],
        [15, 16]
      ]) {
        const rotated = rotateEdge('v', r, c, size, rot);
        const unrotated = unrotateEdge(rotated.axis, rotated.r, rotated.c, size, rot);
        expect(unrotated).toEqual({ axis: 'v', r, c });
      }
    }
  });
});
