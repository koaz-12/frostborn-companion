import {
  BaseGridPreset,
  BaseLayoutData,
  BaseTemplateId,
  EdgeKind,
  EdgePiece,
  FurnitureId,
  StructureTier
} from '../types/baseDesigner';

export interface GridPresetMeta {
  id: BaseGridPreset;
  label: string;
  shortLabel: string;
  size: number;
  description: string;
}

export const GRID_PRESETS: Record<BaseGridPreset, GridPresetMeta> = {
  compact_12: {
    id: 'compact_12',
    label: 'Compacta (12×12)',
    shortLabel: '12×12',
    size: 12,
    description: 'Ideal para pantallas móviles o planear tu núcleo defensivo principal.'
  },
  official_16: {
    id: 'official_16',
    label: 'Parcela Oficial (16×16)',
    shortLabel: '16×16 Oficial',
    size: 16,
    description: 'Área construible oficial del campamento individual en Frostborn (con bosque exterior).'
  },
  family_4: {
    id: 'family_4',
    label: '4 Parcelas Familiares (26×26)',
    shortLabel: '4 Parcelas',
    size: 26,
    description: '4 cuadrantes de 12×12 unidos por un corredor central para toda tu familia.'
  }
};

export interface TierMeta {
  tier: StructureTier;
  name: string;
  shortName: string;
  raidNote: string;
  color: string;
  wallTop: string;
  wallFront: string;
  wallSide: string;
  floorLight: string;
  floorDark: string;
  floorSprite: string;
  wallSprite: string;
  doorSprite: string;
  windowSprite: string;
  wallCost: Record<string, number>;
  floorCost: Record<string, number>;
}

export const TIER_META: Record<StructureTier, TierMeta> = {
  1: {
    tier: 1,
    name: 'Paja / Zarzo (Nivel 1)',
    shortName: 'T1 Básico',
    raidNote: 'Se rompe con hacha básica',
    color: '#c88a4b',
    wallTop: '#9c6735',
    wallFront: '#7b4d24',
    wallSide: '#5b3718',
    floorLight: '#85582e',
    floorDark: '#6c4420',
    floorSprite: './structures/floor_1.png',
    wallSprite: './structures/wall_1.png',
    doorSprite: './structures/door_1.png',
    windowSprite: './structures/window_1.png',
    wallCost: { pine_log: 1 },
    floorCost: { pine_log: 1 }
  },
  2: {
    tier: 2,
    name: 'Madera Reforzada (Nivel 2)',
    shortName: 'T2 Madera',
    raidNote: 'Requiere hacha de hierro',
    color: '#e09f50',
    wallTop: '#b97c3a',
    wallFront: '#8c5a26',
    wallSide: '#684119',
    floorLight: '#9e6d39',
    floorDark: '#7c5327',
    floorSprite: './structures/floor_2.png',
    wallSprite: './structures/wall_2.png',
    doorSprite: './structures/door_2.png',
    windowSprite: './structures/window_2.png',
    wallCost: { limestone: 10, planks: 20 },
    floorCost: { limestone: 5, planks: 5 }
  },
  3: {
    tier: 3,
    name: 'Piedra Nórdica (Nivel 3)',
    shortName: 'T3 Piedra',
    raidNote: 'Requiere Mazo de Hierro (Sledgehammer)',
    color: '#a3b3c6',
    wallTop: '#8e9bab',
    wallFront: '#637081',
    wallSide: '#495463',
    floorLight: '#6b7787',
    floorDark: '#55606f',
    floorSprite: './structures/floor_3.png',
    wallSprite: './structures/wall_3.png',
    doorSprite: './structures/door_3.png',
    windowSprite: './structures/window_3.png',
    wallCost: { stone_blocks: 20, maple_plank: 10 },
    floorCost: { stone_blocks: 15, iron_ingot: 10 }
  },
  4: {
    tier: 4,
    name: 'Hierro Blindado (Nivel 4)',
    shortName: 'T4 Hierro',
    raidNote: 'Requiere 1 Bomba Nórdica',
    color: '#60a5fa',
    wallTop: '#566b85',
    wallFront: '#334155',
    wallSide: '#1e293b',
    floorLight: '#3f4e63',
    floorDark: '#2d3a4b',
    floorSprite: './structures/floor_4.png',
    wallSprite: './structures/wall_4.png',
    doorSprite: './structures/door_4.png',
    windowSprite: './structures/window_4.png',
    wallCost: { steel_plate: 20, tin_plate: 15 },
    floorCost: { steel_plate: 15, iron_plate: 20 }
  },
  5: {
    tier: 5,
    name: 'Hierro Fortificado (Nivel 5)',
    shortName: 'T5 Fortificado',
    raidNote: 'Requiere 5 Bombas Nórdicas',
    color: '#f59e0b',
    wallTop: '#6b675f',
    wallFront: '#47433e',
    wallSide: '#2c2926',
    floorLight: '#564e44',
    floorDark: '#3f3831',
    floorSprite: './structures/floor_5.png',
    wallSprite: './structures/wall_5.png',
    doorSprite: './structures/door_5.png',
    windowSprite: './structures/window_5.png',
    wallCost: { meteorite_ingot: 10, ancient_tree_plank: 6 },
    floorCost: { brick: 12, meteorite_ingot: 6 }
  }
};

export interface FurnitureDef {
  id: FurnitureId;
  name: string;
  shortLabel: string;
  category: 'storage' | 'station' | 'defense';
  spriteId: string;
  structureSprite: string;
  footprintScale?: number;
  requiresFloor: boolean;
  costs: Record<string, number>;
  accentColor: string;
}

export const FURNITURE_CATALOG: FurnitureDef[] = [
  {
    id: 'chest_small',
    name: 'Cofre Pequeño',
    shortLabel: 'Cofre S',
    category: 'storage',
    spriteId: 'planks',
    structureSprite: './structures/furn_chest_small.png',
    footprintScale: 0.86,
    requiresFloor: true,
    costs: { pine_log: 5, rope: 2 },
    accentColor: '#a66b38'
  },
  {
    id: 'chest_medium',
    name: 'Cofre Mediano',
    shortLabel: 'Cofre M',
    category: 'storage',
    spriteId: 'nails',
    structureSprite: './structures/furn_chest_medium.png',
    footprintScale: 0.94,
    requiresFloor: true,
    costs: { planks: 15, iron_ingot: 5, nails: 8 },
    accentColor: '#2d7a64'
  },
  {
    id: 'chest_large',
    name: 'Cofre Grande',
    shortLabel: 'Cofre L',
    category: 'storage',
    spriteId: 'iron_plate',
    structureSprite: './structures/furn_chest_large.png',
    footprintScale: 1.0,
    requiresFloor: true,
    costs: { maple_plank: 12, iron_ingot: 4, nails: 10, fish_glue: 2, resin: 3 },
    accentColor: '#3b82f6'
  },
  {
    id: 'chest_vault',
    name: 'Baúl Blindado (Masivo)',
    shortLabel: 'Bóveda',
    category: 'storage',
    spriteId: 'steel_plate',
    structureSprite: './structures/furn_chest_vault.png',
    footprintScale: 1.08,
    requiresFloor: true,
    costs: { steel_plate: 15, iron_plate: 20, maple_plank: 30, varnish: 4 },
    accentColor: '#a855f7'
  },
  {
    id: 'woodworking_table',
    name: 'Banco de Carpintero',
    shortLabel: 'Carpint.',
    category: 'station',
    spriteId: 'pine_log',
    structureSprite: './structures/furn_woodworking_table.png',
    footprintScale: 1.08,
    requiresFloor: true,
    costs: { pine_log: 15, limestone: 10, iron_ingot: 4 },
    accentColor: '#c08446'
  },
  {
    id: 'stonecutter_table',
    name: 'Mesa de Cantero',
    shortLabel: 'Cantero',
    category: 'station',
    spriteId: 'stone_blocks',
    structureSprite: './structures/furn_stonecutter_table.png',
    footprintScale: 1.08,
    requiresFloor: true,
    costs: { limestone: 20, planks: 10, nails: 6 },
    accentColor: '#94a3b8'
  },
  {
    id: 'smelter',
    name: 'Horno de Fundición',
    shortLabel: 'Horno',
    category: 'station',
    spriteId: 'copper_ingot',
    structureSprite: './structures/furn_smelter.png',
    footprintScale: 1.12,
    requiresFloor: true,
    costs: { limestone: 20, iron_ingot: 5, charcoal: 6 },
    accentColor: '#ea580c'
  },
  {
    id: 'advanced_smelter',
    name: 'Horno Avanzado',
    shortLabel: 'H. Avanz.',
    category: 'station',
    spriteId: 'steel_ingot',
    structureSprite: './structures/furn_advanced_smelter.png',
    footprintScale: 1.24,
    requiresFloor: true,
    costs: { stone_blocks: 20, iron_plate: 10, chain: 4 },
    accentColor: '#f59e0b'
  },
  {
    id: 'workbench',
    name: 'Banco de Trabajo',
    shortLabel: 'Trabajo',
    category: 'station',
    spriteId: 'pliers',
    structureSprite: './structures/furn_workbench.png',
    footprintScale: 1.08,
    requiresFloor: true,
    costs: { maple_plank: 10, iron_plate: 5, nails: 10 },
    accentColor: '#0284c7'
  },
  {
    id: 'blacksmith_table',
    name: 'Banco de Herrero',
    shortLabel: 'Herrero',
    category: 'station',
    spriteId: 'iron_ingot',
    structureSprite: './structures/furn_blacksmith_table.png',
    footprintScale: 1.08,
    requiresFloor: true,
    costs: { maple_plank: 15, iron_plate: 10, forged_fasteners: 4 },
    accentColor: '#475569'
  },
  {
    id: 'tanning_rack',
    name: 'Secador de Pieles',
    shortLabel: 'Pieles',
    category: 'station',
    spriteId: 'leather',
    structureSprite: './structures/furn_tanning_rack.png',
    footprintScale: 1.04,
    requiresFloor: true,
    costs: { pine_log: 12, rope: 8 },
    accentColor: '#b45309'
  },
  {
    id: 'loom',
    name: 'Telar',
    shortLabel: 'Telar',
    category: 'station',
    spriteId: 'thick_fabric',
    structureSprite: './structures/furn_loom.png',
    footprintScale: 1.06,
    requiresFloor: true,
    costs: { planks: 15, rope: 10, nails: 4 },
    accentColor: '#14b8a6'
  },
  {
    id: 'alchemy_table',
    name: 'Mesa de Alquimia',
    shortLabel: 'Alquimia',
    category: 'station',
    spriteId: 'alchemical_powder',
    structureSprite: './structures/furn_alchemy_table.png',
    footprintScale: 1.1,
    requiresFloor: true,
    costs: { maple_plank: 10, sealing_wax: 4, sulphur: 4 },
    accentColor: '#9333ea'
  },
  {
    id: 'campfire',
    name: 'Hoguera',
    shortLabel: 'Hoguera',
    category: 'station',
    spriteId: 'charcoal',
    structureSprite: './structures/furn_campfire.png',
    footprintScale: 0.96,
    requiresFloor: false,
    costs: { pine_log: 5, limestone: 5 },
    accentColor: '#f97316'
  },
  {
    id: 'cooking_pot',
    name: 'Olla de Cocina',
    shortLabel: 'Cocina',
    category: 'station',
    spriteId: 'fish_glue',
    structureSprite: './structures/furn_cooking_pot.png',
    footprintScale: 0.96,
    requiresFloor: true,
    costs: { limestone: 10, iron_ingot: 4, charcoal: 4 },
    accentColor: '#f59e0b'
  },
  {
    id: 'garden',
    name: 'Huerto',
    shortLabel: 'Huerto',
    category: 'station',
    spriteId: 'strong_wood',
    structureSprite: './structures/furn_garden.png',
    footprintScale: 1.24,
    requiresFloor: false,
    costs: { pine_log: 10, rope: 4 },
    accentColor: '#65a30d'
  },
  {
    id: 'log_rack',
    name: 'Soporte de Troncos',
    shortLabel: 'Troncos',
    category: 'storage',
    spriteId: 'pine_log',
    structureSprite: './structures/furn_log_rack.png',
    footprintScale: 1.02,
    requiresFloor: false,
    costs: { pine_log: 10, planks: 8, rope: 4 },
    accentColor: '#92400e'
  },
  {
    id: 'meat_rack',
    name: 'Secadero de Carne',
    shortLabel: 'Secadero',
    category: 'station',
    spriteId: 'rope',
    structureSprite: './structures/furn_meat_rack.png',
    footprintScale: 0.98,
    requiresFloor: false,
    costs: { pine_log: 10, rope: 6 },
    accentColor: '#b91c1c'
  },
  {
    id: 'horse_stall',
    name: 'Establo de Monturas',
    shortLabel: 'Establo',
    category: 'station',
    spriteId: 'planks',
    structureSprite: './structures/furn_horse_stall.png',
    footprintScale: 1.32,
    requiresFloor: false,
    costs: { maple_plank: 20, stone_blocks: 15, forged_fasteners: 6, rope: 10 },
    accentColor: '#854d0e'
  },
  {
    id: 'bed',
    name: 'Cama Nórdica',
    shortLabel: 'Cama',
    category: 'defense',
    spriteId: 'linen_cloth',
    structureSprite: './structures/furn_bed.png',
    footprintScale: 1.1,
    requiresFloor: true,
    costs: { planks: 10, linen_cloth: 6, leather: 4 },
    accentColor: '#6366f1'
  },
  {
    id: 'totem',
    name: 'Piedra Rúnica',
    shortLabel: 'Runa',
    category: 'defense',
    spriteId: 'rune_of_power',
    structureSprite: './structures/furn_totem.png',
    footprintScale: 1.05,
    requiresFloor: true,
    costs: { stone_blocks: 10, rune_of_power: 1 },
    accentColor: '#38bdf8'
  },
  {
    id: 'crow_tower',
    name: 'Torre de Cuervos',
    shortLabel: 'Cuervos',
    category: 'defense',
    spriteId: 'strong_wood',
    structureSprite: './structures/furn_crow_tower.png',
    footprintScale: 1.12,
    requiresFloor: false,
    costs: { planks: 15, rope: 8, leather: 4 },
    accentColor: '#64748b'
  },
  {
    id: 'spikes',
    name: 'Estacas Defensivas',
    shortLabel: 'Estacas',
    category: 'defense',
    spriteId: 'strong_wood',
    structureSprite: './structures/furn_spikes.png',
    footprintScale: 0.96,
    requiresFloor: false,
    costs: { pine_log: 6, rope: 2 },
    accentColor: '#dc2626'
  },
  {
    id: 'bear_trap',
    name: 'Trampa Eléctrica',
    shortLabel: 'T. Rayo',
    category: 'defense',
    spriteId: 'metal_parts',
    structureSprite: './structures/furn_bear_trap.png',
    footprintScale: 0.85,
    requiresFloor: false,
    costs: { iron_plate: 4, copper_ingot: 4, metal_parts: 2, alchemical_powder: 2 },
    accentColor: '#3b82f6'
  },
  {
    id: 'fire_trap',
    name: 'Trampa de Fuego',
    shortLabel: 'T. Fuego',
    category: 'defense',
    spriteId: 'sulphur',
    structureSprite: './structures/furn_fire_trap.png',
    footprintScale: 0.85,
    requiresFloor: false,
    costs: { iron_plate: 4, sulphur: 4, resin: 3, metal_parts: 2 },
    accentColor: '#f97316'
  },
  {
    id: 'well',
    name: 'Pozo de Agua',
    shortLabel: 'Pozo',
    category: 'station',
    spriteId: 'flask_of_water',
    structureSprite: './structures/furn_well.png',
    footprintScale: 1.04,
    requiresFloor: false,
    costs: { limestone: 15, planks: 10, rope: 4 },
    accentColor: '#38bdf8'
  },
  {
    id: 'lamp',
    name: 'Candelabro Nórdico',
    shortLabel: 'Lámpara',
    category: 'defense',
    spriteId: 'copper_ingot',
    structureSprite: './structures/furn_lamp.png',
    footprintScale: 0.92,
    requiresFloor: true,
    costs: { copper_ingot: 2, bone_fastener: 6, sealing_wax: 4 },
    accentColor: '#fbbf24'
  }
];

export const FURNITURE_BY_ID: Record<FurnitureId, FurnitureDef> = FURNITURE_CATALOG.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<FurnitureId, FurnitureDef>
);

export interface TemplateMeta {
  id: BaseTemplateId;
  name: string;
  tag: string;
  description: string;
}

export const BASE_TEMPLATES: TemplateMeta[] = [
  {
    id: 'honeycomb-vault',
    name: 'Panal Defensivo (Honeycomb)',
    tag: 'Anti-Raid',
    description: 'Núcleo blindado rodeado de doble anillo en panal, esclusas con puertas y trampas ocultas.'
  },
  {
    id: 'shared-bank-hub',
    name: 'Hub de Banco y Crafteo',
    tag: 'Cooperativo',
    description: 'Cámara central de almacén con mesas de trabajo ordenadas alrededor y perímetro fortificado.'
  },
  {
    id: 'zigzag-door-maze',
    name: 'Laberinto Anti-Ganzúas',
    tag: 'Experto',
    description: 'Múltiples habitaciones en zig-zag con falsas bóvedas para agotar bombas y mazas.'
  },
  {
    id: 'starter-camp',
    name: 'Campamento Inicial Eficiente',
    tag: 'Principiante',
    description: 'Base compacta económica de T1/T2 con espacio para hornos, carpintero y cofres ordenados.'
  },
  {
    id: 'empty',
    name: 'Terreno Limpio (Desde Cero)',
    tag: 'Libre',
    description: 'Solar despejado listo para diseñar tu propia fortaleza desde la primera losa.'
  }
];

export const tileKey = (r: number, c: number): string => `${r},${c}`;

export function parseTileKey(key: string): [number, number] | null {
  const parts = key.split(',');
  if (parts.length !== 2) return null;
  const r = Number(parts[0]);
  const c = Number(parts[1]);
  if (!Number.isInteger(r) || !Number.isInteger(c)) return null;
  return [r, c];
}

function createId(prefix = 'base'): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

function paintBox(
  layout: BaseLayoutData,
  r1: number,
  c1: number,
  r2: number,
  c2: number,
  floorTier: StructureTier,
  wallTier: StructureTier,
  doorEdges: Array<{ side: 'top' | 'bottom' | 'left' | 'right'; offset: number }> = []
) {
  for (let r = r1; r <= r2; r++) {
    for (let c = c1; c <= c2; c++) {
      const k = tileKey(r, c);
      const current = layout.floors[k];
      if (!current || floorTier > current) {
        layout.floors[k] = floorTier;
      }
    }
  }

  for (let c = c1; c <= c2; c++) {
    setEdgeMax(layout.hWalls, r1, c, 'wall', wallTier);
    setEdgeMax(layout.hWalls, r2 + 1, c, 'wall', wallTier);
  }
  for (let r = r1; r <= r2; r++) {
    setEdgeMax(layout.vWalls, r, c1, 'wall', wallTier);
    setEdgeMax(layout.vWalls, r, c2 + 1, 'wall', wallTier);
  }

  for (const d of doorEdges) {
    if (d.side === 'top') layout.hWalls[tileKey(r1, c1 + d.offset)] = { kind: 'door', tier: wallTier };
    if (d.side === 'bottom') layout.hWalls[tileKey(r2 + 1, c1 + d.offset)] = { kind: 'door', tier: wallTier };
    if (d.side === 'left') layout.vWalls[tileKey(r1 + d.offset, c1)] = { kind: 'door', tier: wallTier };
    if (d.side === 'right') layout.vWalls[tileKey(r1 + d.offset, c2 + 1)] = { kind: 'door', tier: wallTier };
  }
}

function setEdgeMax(
  map: Record<string, EdgePiece>,
  r: number,
  c: number,
  kind: EdgeKind,
  tier: StructureTier
) {
  const k = tileKey(r, c);
  const existing = map[k];
  if (!existing || tier > existing.tier) {
    map[k] = { kind, tier };
  }
}

function populatePlotTemplate(
  layout: BaseLayoutData,
  templateId: Exclude<BaseTemplateId, 'empty'>,
  rOff: number,
  cOff: number,
  plotSize: number
) {
  const clamp = (v: number) => Math.max(0, Math.min(plotSize - 1, v));
  const mid = Math.floor(plotSize / 2);

  if (templateId === 'starter-camp') {
    const r1 = rOff + Math.max(2, mid - 3);
    const c1 = cOff + Math.max(2, mid - 3);
    const r2 = rOff + clamp(mid + 2);
    const c2 = cOff + clamp(mid + 2);

    paintBox(layout, r1, c1, r2, c2, 2, 2, [
      { side: 'bottom', offset: 2 },
      { side: 'right', offset: 2 }
    ]);
    layout.hWalls[tileKey(r1, c1 + 2)] = { kind: 'window', tier: 2 };
    layout.vWalls[tileKey(r1 + 2, c1)] = { kind: 'window', tier: 2 };

    // Interior divider
    for (let r = r1; r <= r1 + 2; r++) {
      layout.vWalls[tileKey(r, c1 + 3)] = { kind: r === r1 + 1 ? 'door' : 'wall', tier: 2 };
    }

    layout.furniture[tileKey(r1 + 1, c1 + 1)] = 'chest_medium';
    layout.furniture[tileKey(r1 + 1, c1 + 2)] = 'chest_medium';
    layout.furniture[tileKey(r1 + 1, c1 + 4)] = 'bed';
    layout.furniture[tileKey(r2 - 1, c1 + 1)] = 'woodworking_table';
    layout.furniture[tileKey(r2 - 1, c1 + 2)] = 'stonecutter_table';
    layout.furniture[tileKey(r2 - 1, c2 - 1)] = 'smelter';
    layout.furniture[tileKey(r2 - 1, c2 - 2)] = 'tanning_rack';

    // Yard utilities
    layout.furniture[tileKey(r2 + 2, c1 + 1)] = 'campfire';
    layout.furniture[tileKey(r2 + 2, c1 + 3)] = 'cooking_pot';
    layout.furniture[tileKey(r2 + 2, c2 - 1)] = 'well';
    layout.furniture[tileKey(r1 - 1, c1 + 2)] = 'garden';
    layout.furniture[tileKey(r2 + 1, c1)] = 'log_rack';
    layout.furniture[tileKey(r1 - 1, c1)] = 'spikes';
    layout.furniture[tileKey(r1 - 1, c2)] = 'spikes';
    return;
  }

  if (templateId === 'shared-bank-hub') {
    const outerMargin = plotSize >= 14 ? 2 : 1;
    const r1 = rOff + outerMargin;
    const c1 = cOff + outerMargin;
    const r2 = rOff + plotSize - outerMargin - 1;
    const c2 = cOff + plotSize - outerMargin - 1;

    // Outer courtyard floor + T2/T3 walls
    paintBox(layout, r1, c1, r2, c2, 2, 3, [
      { side: 'bottom', offset: Math.floor((c2 - c1) / 2) },
      { side: 'top', offset: Math.floor((c2 - c1) / 2) }
    ]);

    // Central T4 bank vault
    const vr1 = rOff + mid - 2;
    const vc1 = cOff + mid - 2;
    const vr2 = rOff + mid + 1;
    const vc2 = cOff + mid + 1;
    paintBox(layout, vr1, vc1, vr2, vc2, 4, 4, [
      { side: 'bottom', offset: 1 },
      { side: 'top', offset: 2 }
    ]);

    // Vault chests
    layout.furniture[tileKey(vr1 + 1, vc1 + 1)] = 'chest_vault';
    layout.furniture[tileKey(vr1 + 1, vc1 + 2)] = 'chest_vault';
    layout.furniture[tileKey(vr1 + 2, vc1 + 1)] = 'chest_large';
    layout.furniture[tileKey(vr1 + 2, vc1 + 2)] = 'chest_large';

    // Stations ring around vault
    layout.furniture[tileKey(vr1 - 1, vc1)] = 'workbench';
    layout.furniture[tileKey(vr1 - 1, vc1 + 1)] = 'advanced_smelter';
    layout.furniture[tileKey(vr1, vc1 - 1)] = 'woodworking_table';
    layout.furniture[tileKey(vr1 + 1, vc1 - 1)] = 'stonecutter_table';
    layout.furniture[tileKey(vr1, vc2 + 1)] = 'alchemy_table';
    layout.furniture[tileKey(vr1 + 1, vc2 + 1)] = 'loom';
    layout.furniture[tileKey(vr2 + 1, vc1)] = 'tanning_rack';
    layout.furniture[tileKey(vr2 + 1, vc2)] = 'bed';

    // Perimeter spikes & traps
    layout.furniture[tileKey(r2 + 1, c1 + 1)] = 'spikes';
    layout.furniture[tileKey(r2 + 1, c2 - 1)] = 'spikes';
    layout.furniture[tileKey(r1 - 1, c1 + 1)] = 'spikes';
    layout.furniture[tileKey(r1 - 1, c2 - 1)] = 'spikes';
    layout.furniture[tileKey(vr2 + 1, vc1 + 1)] = 'bear_trap';
    return;
  }

  if (templateId === 'zigzag-door-maze') {
    const m = plotSize >= 14 ? 2 : 1;
    const r1 = rOff + m;
    const c1 = cOff + m;
    const r2 = rOff + plotSize - m - 1;
    const c2 = cOff + plotSize - m - 1;

    paintBox(layout, r1, c1, r2, c2, 3, 3, [{ side: 'bottom', offset: 1 }]);

    // Zig-zag interior partitions (horizontal layers alternating left/right doors)
    for (let r = r1 + 2; r <= r2 - 2; r += 2) {
      const alt = ((r - r1) / 2) % 2 === 1;
      for (let c = c1; c <= c2; c++) {
        const isDoor = alt ? c === c1 + 1 : c === c2 - 1;
        layout.hWalls[tileKey(r, c)] = { kind: isDoor ? 'door' : 'wall', tier: r === r1 + 2 ? 4 : 3 };
      }
      // Sub-chambers
      const divCol = Math.floor((c1 + c2) / 2);
      layout.vWalls[tileKey(r - 1, divCol)] = { kind: 'door', tier: 3 };
      layout.vWalls[tileKey(r - 2, divCol)] = { kind: 'wall', tier: 3 };
    }

    // Core Vault in top-right safe room
    const coreR = r1;
    const coreC = c2 - 2;
    paintBox(layout, coreR, coreC, coreR + 1, c2, 4, 4, [{ side: 'left', offset: 0 }]);
    layout.furniture[tileKey(coreR, coreC + 1)] = 'chest_vault';
    layout.furniture[tileKey(coreR + 1, coreC + 1)] = 'chest_vault';
    layout.furniture[tileKey(coreR, coreC)] = 'chest_large';

    // Dummy chests & traps
    layout.furniture[tileKey(r2 - 1, c2 - 1)] = 'chest_small';
    layout.furniture[tileKey(r2 - 1, c1 + 1)] = 'bear_trap';
    layout.furniture[tileKey(r1 + 3, c1 + 1)] = 'bear_trap';
    layout.furniture[tileKey(r1 + 1, c1 + 1)] = 'workbench';
    layout.furniture[tileKey(r2 - 1, c1 + 3)] = 'smelter';
    return;
  }

  // honeycomb-vault (default high-security design)
  const m = plotSize >= 14 ? 2 : 1;
  const r1 = rOff + m;
  const c1 = cOff + m;
  const r2 = rOff + plotSize - m - 1;
  const c2 = cOff + plotSize - m - 1;

  // Outer honeycomb shell (T2/T3)
  paintBox(layout, r1, c1, r2, c2, 2, 3, [
    { side: 'bottom', offset: Math.floor((c2 - c1) / 2) },
    { side: 'left', offset: Math.floor((r2 - r1) / 2) }
  ]);

  // Mid stone ring (T3)
  const mr1 = r1 + 2;
  const mc1 = c1 + 2;
  const mr2 = r2 - 2;
  const mc2 = c2 - 2;
  paintBox(layout, mr1, mc1, mr2, mc2, 3, 3, [
    { side: 'top', offset: Math.floor((mc2 - mc1) / 2) },
    { side: 'right', offset: Math.floor((mr2 - mr1) / 2) }
  ]);

  // Radial honeycomb partition ribs between outer and mid shell
  layout.vWalls[tileKey(r1, Math.floor((c1 + c2) / 2))] = { kind: 'wall', tier: 3 };
  layout.vWalls[tileKey(r1 + 1, Math.floor((c1 + c2) / 2))] = { kind: 'door', tier: 3 };
  layout.vWalls[tileKey(r2, Math.floor((c1 + c2) / 2) - 1)] = { kind: 'wall', tier: 3 };
  layout.vWalls[tileKey(r2 - 1, Math.floor((c1 + c2) / 2) - 1)] = { kind: 'wall', tier: 3 };
  layout.hWalls[tileKey(Math.floor((r1 + r2) / 2), c1)] = { kind: 'wall', tier: 3 };
  layout.hWalls[tileKey(Math.floor((r1 + r2) / 2), c1 + 1)] = { kind: 'door', tier: 3 };
  layout.hWalls[tileKey(Math.floor((r1 + r2) / 2), c2)] = { kind: 'wall', tier: 3 };
  layout.hWalls[tileKey(Math.floor((r1 + r2) / 2), c2 + 1)] = { kind: 'wall', tier: 3 };

  // Inner T4 Iron Vault (3x3 or 2x2 depending on plot size)
  const vr1 = rOff + mid - 2;
  const vc1 = cOff + mid - 2;
  const vr2 = rOff + mid + (plotSize >= 14 ? 1 : 0);
  const vc2 = cOff + mid + (plotSize >= 14 ? 1 : 0);
  paintBox(layout, vr1, vc1, vr2, vc2, 4, 4, [
    { side: 'bottom', offset: 1 },
    { side: 'left', offset: 1 }
  ]);

  // Vault treasure & main crafting stations
  layout.furniture[tileKey(vr1 + 1, vc1 + 1)] = 'chest_vault';
  layout.furniture[tileKey(vr1, vc1 + 1)] = 'chest_vault';
  layout.furniture[tileKey(vr1 + 1, vc1)] = 'chest_large';
  layout.furniture[tileKey(vr1, vc1)] = 'chest_large';
  if (vr2 > vr1 + 1 && vc2 > vc1 + 1) {
    layout.furniture[tileKey(vr2, vc2)] = 'totem';
  }

  // Workstations inside mid ring
  layout.furniture[tileKey(mr1, mc1)] = 'workbench';
  layout.furniture[tileKey(mr1, mc2)] = 'advanced_smelter';
  layout.furniture[tileKey(mr2, mc1)] = 'woodworking_table';
  layout.furniture[tileKey(mr2, mc2)] = 'stonecutter_table';

  // Dummy chests & perimeter defenses
  layout.furniture[tileKey(r1, c1)] = 'chest_small';
  layout.furniture[tileKey(r1, c2)] = 'bear_trap';
  layout.furniture[tileKey(r2, c1)] = 'fire_trap';
  layout.furniture[tileKey(r2 + 1, c1 + 1)] = 'spikes';
  layout.furniture[tileKey(r2 + 1, c2 - 1)] = 'spikes';
  layout.furniture[tileKey(r1 - 1, c1 + 1)] = 'spikes';
  layout.furniture[tileKey(r1 - 1, c2 - 1)] = 'spikes';
  if (rOff + plotSize <= layout.size && cOff + plotSize <= layout.size && r1 >= rOff + 2) {
    layout.furniture[tileKey(r1 - 1, Math.floor((c1 + c2) / 2))] = 'crow_tower';
    layout.furniture[tileKey(r2 + 1, Math.floor((c1 + c2) / 2))] = 'garden';
  }
}

export function buildBaseTemplate(
  templateId: BaseTemplateId,
  preset: BaseGridPreset,
  customName?: string
): BaseLayoutData {
  const presetMeta = GRID_PRESETS[preset];
  const tplMeta = BASE_TEMPLATES.find((t) => t.id === templateId) || BASE_TEMPLATES[0];

  const layout: BaseLayoutData = {
    id: createId('base'),
    name: customName?.trim() || tplMeta.name,
    preset,
    size: presetMeta.size,
    updatedAt: Date.now(),
    floors: {},
    hWalls: {},
    vWalls: {},
    furniture: {},
    furnitureFlip: {}
  };

  if (templateId === 'empty') {
    return layout;
  }

  if (preset === 'family_4') {
    // 4 quadrants of 12x12 with a 2-tile central road (cols 12..13, rows 12..13)
    const offsets: Array<[number, number]> = [
      [0, 0],
      [0, 14],
      [14, 0],
      [14, 14]
    ];
    for (const [rOff, cOff] of offsets) {
      populatePlotTemplate(layout, templateId, rOff, cOff, 12);
    }
    // Central courtyard T3 stone plaza connecting the 4 plots
    for (let r = 11; r <= 14; r++) {
      for (let c = 11; c <= 14; c++) {
        layout.floors[tileKey(r, c)] = 3;
      }
    }
    layout.furniture[tileKey(12, 12)] = 'well';
    layout.furniture[tileKey(13, 13)] = 'campfire';
  } else {
    populatePlotTemplate(layout, templateId, 0, 0, presetMeta.size);
  }

  return layout;
}

export interface BaseStats {
  floorCount: number;
  floorByTier: Record<StructureTier, number>;
  wallCount: number;
  doorCount: number;
  windowCount: number;
  edgeByTier: Record<StructureTier, number>;
  chestCount: number;
  stationCount: number;
  defenseCount: number;
  totalMaterials: Record<string, number>;
  raidEstimate: {
    t5WallsAndDoors: number;
    t4WallsAndDoors: number;
    t3WallsAndDoors: number;
    estimatedBombs: number;
    estimatedSledgehammers: number;
    estimatedLockpicks: number;
    defenseScore: number;
    defenseTierLabel: string;
  };
}

function addCost(target: Record<string, number>, costs: Record<string, number>) {
  for (const [mat, qty] of Object.entries(costs)) {
    target[mat] = (target[mat] || 0) + qty;
  }
}

export function calculateBaseStats(layout: BaseLayoutData): BaseStats {
  const floorByTier: Record<StructureTier, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  const edgeByTier: Record<StructureTier, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  const totalMaterials: Record<string, number> = {};

  let floorCount = 0;
  for (const tier of Object.values(layout.floors)) {
    floorCount++;
    floorByTier[tier] = (floorByTier[tier] || 0) + 1;
    addCost(totalMaterials, TIER_META[tier].floorCost);
  }

  let wallCount = 0;
  let doorCount = 0;
  let windowCount = 0;

  const inspectEdge = (edge: EdgePiece) => {
    edgeByTier[edge.tier] = (edgeByTier[edge.tier] || 0) + 1;
    if (edge.kind === 'wall') wallCount++;
    else if (edge.kind === 'door') doorCount++;
    else windowCount++;
    addCost(totalMaterials, TIER_META[edge.tier].wallCost);
  };

  Object.values(layout.hWalls).forEach(inspectEdge);
  Object.values(layout.vWalls).forEach(inspectEdge);

  let chestCount = 0;
  let stationCount = 0;
  let defenseCount = 0;

  for (const itemId of Object.values(layout.furniture)) {
    const def = FURNITURE_BY_ID[itemId];
    if (!def) continue;
    addCost(totalMaterials, def.costs);
    if (def.category === 'storage') chestCount++;
    else if (def.category === 'station') stationCount++;
    else defenseCount++;
  }

  const t5WallsAndDoors = edgeByTier[5];
  const t4WallsAndDoors = edgeByTier[4];
  const t3WallsAndDoors = edgeByTier[3];

  // Realistic Frostborn breach estimate for a direct path to core
  const estimatedBombs =
    t5WallsAndDoors * 5 > 0 || t4WallsAndDoors > 0
      ? Math.max(1, Math.ceil(t4WallsAndDoors / 8) + Math.ceil((t5WallsAndDoors * 5) / 8))
      : 0;
  const estimatedSledgehammers = t3WallsAndDoors > 0 ? Math.max(1, Math.ceil(t3WallsAndDoors / 10)) : 0;
  const estimatedLockpicks = chestCount;

  const rawScore =
    edgeByTier[1] * 1 +
    edgeByTier[2] * 3 +
    edgeByTier[3] * 8 +
    edgeByTier[4] * 22 +
    edgeByTier[5] * 60 +
    defenseCount * 5;

  let defenseTierLabel = 'Campamento Inicial';
  if (rawScore >= 900) defenseTierLabel = 'Ciudadela Blindada';
  else if (rawScore >= 450) defenseTierLabel = 'Fortaleza Avanzada';
  else if (rawScore >= 180) defenseTierLabel = 'Base Intermedia';

  return {
    floorCount,
    floorByTier,
    wallCount,
    doorCount,
    windowCount,
    edgeByTier,
    chestCount,
    stationCount,
    defenseCount,
    totalMaterials,
    raidEstimate: {
      t5WallsAndDoors,
      t4WallsAndDoors,
      t3WallsAndDoors,
      estimatedBombs,
      estimatedSledgehammers,
      estimatedLockpicks,
      defenseScore: rawScore,
      defenseTierLabel
    }
  };
}

export function encodeBaseLayout(layout: BaseLayoutData): string {
  const json = JSON.stringify(layout);
  const bytes = new TextEncoder().encode(json);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return `FBBASE1:${btoa(binary)}`;
}

export function decodeBaseLayout(code: string): BaseLayoutData | null {
  try {
    const trimmed = code.trim();
    if (!trimmed) return null;

    let jsonStr = trimmed;
    if (trimmed.startsWith('FBBASE1:')) {
      const b64 = trimmed.slice('FBBASE1:'.length);
      const binary = atob(b64);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
      }
      jsonStr = new TextDecoder().decode(bytes);
    }

    const parsed = JSON.parse(jsonStr) as Partial<BaseLayoutData>;
    if (!parsed || typeof parsed !== 'object') return null;

    const preset: BaseGridPreset =
      parsed.preset === 'compact_12' || parsed.preset === 'official_16' || parsed.preset === 'family_4'
        ? parsed.preset
        : 'official_16';
    const size = GRID_PRESETS[preset].size;

    const cleanFloors: Record<string, StructureTier> = {};
    if (parsed.floors && typeof parsed.floors === 'object') {
      for (const [k, v] of Object.entries(parsed.floors)) {
        const coords = parseTileKey(k);
        if (!coords) continue;
        const [r, c] = coords;
        if (r >= 0 && r < size && c >= 0 && c < size && (v === 1 || v === 2 || v === 3 || v === 4 || v === 5)) {
          cleanFloors[k] = v;
        }
      }
    }

    const cleanHWalls: Record<string, EdgePiece> = {};
    if (parsed.hWalls && typeof parsed.hWalls === 'object') {
      for (const [k, v] of Object.entries(parsed.hWalls)) {
        const coords = parseTileKey(k);
        if (!coords || !v || typeof v !== 'object') continue;
        const [r, c] = coords;
        if (
          r >= 0 &&
          r <= size &&
          c >= 0 &&
          c < size &&
          (v.kind === 'wall' || v.kind === 'door' || v.kind === 'window') &&
          (v.tier === 1 || v.tier === 2 || v.tier === 3 || v.tier === 4 || v.tier === 5)
        ) {
          cleanHWalls[k] = { kind: v.kind, tier: v.tier };
        }
      }
    }

    const cleanVWalls: Record<string, EdgePiece> = {};
    if (parsed.vWalls && typeof parsed.vWalls === 'object') {
      for (const [k, v] of Object.entries(parsed.vWalls)) {
        const coords = parseTileKey(k);
        if (!coords || !v || typeof v !== 'object') continue;
        const [r, c] = coords;
        if (
          r >= 0 &&
          r < size &&
          c >= 0 &&
          c <= size &&
          (v.kind === 'wall' || v.kind === 'door' || v.kind === 'window') &&
          (v.tier === 1 || v.tier === 2 || v.tier === 3 || v.tier === 4 || v.tier === 5)
        ) {
          cleanVWalls[k] = { kind: v.kind, tier: v.tier };
        }
      }
    }

    const cleanFurniture: Record<string, FurnitureId> = {};
    if (parsed.furniture && typeof parsed.furniture === 'object') {
      for (const [k, v] of Object.entries(parsed.furniture)) {
        const coords = parseTileKey(k);
        if (!coords || typeof v !== 'string') continue;
        const [r, c] = coords;
        if (r >= 0 && r < size && c >= 0 && c < size && v in FURNITURE_BY_ID) {
          cleanFurniture[k] = v as FurnitureId;
        }
      }
    }

    const cleanFurnitureFlip: Record<string, boolean> = {};
    if (parsed.furnitureFlip && typeof parsed.furnitureFlip === 'object') {
      for (const [k, v] of Object.entries(parsed.furnitureFlip)) {
        if (v === true && k in cleanFurniture) {
          cleanFurnitureFlip[k] = true;
        }
      }
    }

    return {
      id: createId('imp'),
      name: typeof parsed.name === 'string' && parsed.name.trim() ? parsed.name.trim().slice(0, 40) : 'Diseño Importado',
      preset,
      size,
      updatedAt: Date.now(),
      floors: cleanFloors,
      hWalls: cleanHWalls,
      vWalls: cleanVWalls,
      furniture: cleanFurniture,
      furnitureFlip: cleanFurnitureFlip
    };
  } catch {
    return null;
  }
}
