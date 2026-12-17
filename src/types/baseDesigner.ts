export type BaseGridPreset = 'compact_12' | 'official_16' | 'family_4';

export type StructureTier = 1 | 2 | 3 | 4 | 5;

export type EdgeKind = 'wall' | 'door' | 'window';

export interface EdgePiece {
  kind: EdgeKind;
  tier: StructureTier;
}

export type FurnitureId =
  | 'chest_small'
  | 'chest_medium'
  | 'chest_large'
  | 'chest_vault'
  | 'woodworking_table'
  | 'stonecutter_table'
  | 'smelter'
  | 'advanced_smelter'
  | 'workbench'
  | 'tanning_rack'
  | 'loom'
  | 'alchemy_table'
  | 'campfire'
  | 'bed'
  | 'totem'
  | 'spikes'
  | 'bear_trap'
  | 'well'
  | 'blacksmith_table'
  | 'cooking_pot'
  | 'garden'
  | 'log_rack'
  | 'meat_rack'
  | 'crow_tower'
  | 'horse_stall'
  | 'fire_trap'
  | 'lamp';

export interface BaseLayoutData {
  id: string;
  name: string;
  preset: BaseGridPreset;
  size: number;
  updatedAt: number;
  /** Key: "r,c" where 0 <= r < size, 0 <= c < size */
  floors: Record<string, StructureTier>;
  /** Horizontal edge above tile (r,c). Key: "r,c" where 0 <= r <= size, 0 <= c < size */
  hWalls: Record<string, EdgePiece>;
  /** Vertical edge left of tile (r,c). Key: "r,c" where 0 <= r < size, 0 <= c <= size */
  vWalls: Record<string, EdgePiece>;
  /** Key: "r,c" where 0 <= r < size, 0 <= c < size */
  furniture: Record<string, FurnitureId>;
  /** Optional horizontal flip flag per furniture tile key "r,c" */
  furnitureFlip?: Record<string, boolean>;
}

export type BaseTool =
  | { type: 'floor'; tier: StructureTier }
  | { type: 'edge'; kind: EdgeKind; tier: StructureTier }
  | { type: 'furniture'; item: FurnitureId }
  | { type: 'upgrade' }
  | { type: 'flip' }
  | { type: 'erase' }
  | { type: 'pan' };

export type ViewMode = 'iso' | '2d';

export type WallDisplayMode = 'xray' | 'full' | 'low';

export type TimeOfDay = 'day' | 'dusk' | 'night';

export type CameraRotation = 0 | 1 | 2 | 3;

export type BaseTemplateId =
  | 'honeycomb-vault'
  | 'shared-bank-hub'
  | 'zigzag-door-maze'
  | 'starter-camp'
  | 'empty';
