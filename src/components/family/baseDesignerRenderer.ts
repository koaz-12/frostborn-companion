import {
  BaseLayoutData,
  BaseTool,
  CameraRotation,
  EdgePiece,
  FurnitureId,
  StructureTier,
  TimeOfDay,
  ViewMode,
  WallDisplayMode
} from '../../types/baseDesigner';
import {
  calculateBaseStats,
  FURNITURE_BY_ID,
  FURNITURE_CATALOG,
  parseTileKey,
  TIER_META
} from '../../data/baseDesignerCatalog';
import { RaidBreachResult } from '../../utils/raidPathfinder';

export interface CameraState {
  offsetX: number;
  offsetY: number;
  zoom: number;
  rotation: CameraRotation;
  viewMode: ViewMode;
  wallDisplay: WallDisplayMode;
  showGrid?: boolean;
  timeOfDay?: TimeOfDay;
  animTimeMs?: number;
}

export interface WalkState {
  r: number;
  c: number;
  facingFlip?: boolean;
}

export type HoverTarget =
  | { kind: 'tile'; r: number; c: number }
  | { kind: 'edge'; axis: 'h' | 'v'; r: number; c: number };

// ============================================================================
// Pure Coordinate & Rotation Math (tested in Vitest)
// ============================================================================

export function rotateTile(
  r: number,
  c: number,
  size: number,
  rotation: CameraRotation
): [number, number] {
  switch (rotation) {
    case 0:
      return [r, c];
    case 1:
      return [c, size - 1 - r];
    case 2:
      return [size - 1 - r, size - 1 - c];
    case 3:
      return [size - 1 - c, r];
  }
}

export function unrotateTile(
  rr: number,
  rc: number,
  size: number,
  rotation: CameraRotation
): [number, number] {
  switch (rotation) {
    case 0:
      return [rr, rc];
    case 1:
      return [size - 1 - rc, rr];
    case 2:
      return [size - 1 - rr, size - 1 - rc];
    case 3:
      return [rc, size - 1 - rr];
  }
}

export function rotateVertex(
  vr: number,
  vc: number,
  size: number,
  rotation: CameraRotation
): [number, number] {
  switch (rotation) {
    case 0:
      return [vr, vc];
    case 1:
      return [vc, size - vr];
    case 2:
      return [size - vr, size - vc];
    case 3:
      return [size - vc, vr];
  }
}

function unrotateVertex(
  vr: number,
  vc: number,
  size: number,
  rotation: CameraRotation
): [number, number] {
  switch (rotation) {
    case 0:
      return [vr, vc];
    case 1:
      return [size - vc, vr];
    case 2:
      return [size - vr, size - vc];
    case 3:
      return [vc, size - vr];
  }
}

export function rotateEdge(
  axis: 'h' | 'v',
  r: number,
  c: number,
  size: number,
  rotation: CameraRotation
): { axis: 'h' | 'v'; r: number; c: number } {
  const [ar, ac] = rotateVertex(r, c, size, rotation);
  const [br, bc] = rotateVertex(
    axis === 'v' ? r + 1 : r,
    axis === 'h' ? c + 1 : c,
    size,
    rotation
  );
  if (ar === br) {
    return { axis: 'h', r: ar, c: Math.min(ac, bc) };
  }
  return { axis: 'v', r: Math.min(ar, br), c: ac };
}

export function unrotateEdge(
  axis: 'h' | 'v',
  rr: number,
  rc: number,
  size: number,
  rotation: CameraRotation
): { axis: 'h' | 'v'; r: number; c: number } {
  const [ar, ac] = unrotateVertex(rr, rc, size, rotation);
  const [br, bc] = unrotateVertex(
    axis === 'v' ? rr + 1 : rr,
    axis === 'h' ? rc + 1 : rc,
    size,
    rotation
  );
  if (ar === br) {
    return { axis: 'h', r: ar, c: Math.min(ac, bc) };
  }
  return { axis: 'v', r: Math.min(ar, br), c: ac };
}

// ============================================================================
// Official Structure Sprite Loader & Cache
// ============================================================================

const spriteCache = new Map<string, HTMLImageElement | 'loading' | 'error'>();
const spriteListeners = new Set<() => void>();

export function subscribeStructureSprites(cb: () => void): () => void {
  spriteListeners.add(cb);
  return () => {
    spriteListeners.delete(cb);
  };
}

function getStructureSprite(src: string): HTMLImageElement | null {
  if (typeof Image === 'undefined') return null;
  const cached = spriteCache.get(src);
  if (cached && cached !== 'loading' && cached !== 'error') {
    return cached.complete && cached.naturalWidth > 0 ? cached : null;
  }
  if (cached === 'loading' || cached === 'error') return null;

  const img = new Image();
  spriteCache.set(src, 'loading');
  img.onload = () => {
    spriteCache.set(src, img);
    spriteListeners.forEach((cb) => cb());
  };
  img.onerror = () => {
    spriteCache.set(src, 'error');
  };
  img.src = src;
  return null;
}

export function preloadStructureSprites() {
  if (typeof Image === 'undefined') return;
  for (const tier of [1, 2, 3, 4, 5] as StructureTier[]) {
    getStructureSprite(`./structures/floor_${tier}.png`);
    getStructureSprite(`./structures/wall_${tier}.png`);
    getStructureSprite(`./structures/wall_low_${tier}.png`);
    getStructureSprite(`./structures/pillar_${tier}.png`);
    getStructureSprite(`./structures/pillar_low_${tier}.png`);
    getStructureSprite(`./structures/door_${tier}.png`);
    getStructureSprite(`./structures/door_open_${tier}.png`);
    getStructureSprite(`./structures/window_${tier}.png`);
  }
  getStructureSprite('./structures/env_tree_1.png');
  getStructureSprite('./structures/env_rock_1.png');
  getStructureSprite('./structures/env_wagon.png');
  getStructureSprite('./structures/char_viking.png');
  for (const item of FURNITURE_CATALOG) {
    getStructureSprite(item.structureSprite);
  }
}

// ============================================================================
// Geometry Projection & Hit Testing
// ============================================================================

const BASE_ISO_TILE_W = 58;
const BASE_ISO_TILE_H = 29;
const BASE_2D_CELL = 36;

export function getGridOrigin(
  width: number,
  height: number,
  size: number,
  camera: CameraState
): { originX: number; originY: number; tileW: number; tileH: number; cell2D: number } {
  if (camera.viewMode === 'iso') {
    const tileW = BASE_ISO_TILE_W * camera.zoom;
    const tileH = BASE_ISO_TILE_H * camera.zoom;
    const originX = width / 2 + camera.offsetX;
    const originY = height / 2 - (size * tileH) / 2 + camera.offsetY;
    return { originX, originY, tileW, tileH, cell2D: BASE_2D_CELL * camera.zoom };
  }
  const cell2D = BASE_2D_CELL * camera.zoom;
  const originX = width / 2 - (size * cell2D) / 2 + camera.offsetX;
  const originY = height / 2 - (size * cell2D) / 2 + camera.offsetY;
  return {
    originX,
    originY,
    tileW: BASE_ISO_TILE_W * camera.zoom,
    tileH: BASE_ISO_TILE_H * camera.zoom,
    cell2D
  };
}

function isoToScreen(
  vr: number,
  vc: number,
  originX: number,
  originY: number,
  tileW: number,
  tileH: number
): [number, number] {
  return [
    originX + (vc - vr) * (tileW / 2),
    originY + (vc + vr) * (tileH / 2)
  ];
}

export function pickCanvasTarget(
  px: number,
  py: number,
  width: number,
  height: number,
  layout: BaseLayoutData,
  camera: CameraState,
  activeTool: BaseTool
): HoverTarget | null {
  const { size } = layout;
  const { originX, originY, tileW, tileH, cell2D } = getGridOrigin(width, height, size, camera);

  let vr: number;
  let vc: number;

  if (camera.viewMode === 'iso') {
    const dx = (px - originX) / (tileW / 2);
    const dy = (py - originY) / (tileH / 2);
    vc = (dx + dy) / 2;
    vr = (dy - dx) / 2;
  } else {
    vc = (px - originX) / cell2D;
    vr = (py - originY) / cell2D;
  }

  if (vr < -0.35 || vc < -0.35 || vr > size + 0.35 || vc > size + 0.35) {
    return null;
  }

  const nearRow = Math.round(vr);
  const nearCol = Math.round(vc);
  const distH = Math.abs(vr - nearRow);
  const distV = Math.abs(vc - nearCol);

  const pickNearestEdge = (): HoverTarget | null => {
    const floorC = Math.floor(Math.max(0, Math.min(size - 0.001, vc)));
    const floorR = Math.floor(Math.max(0, Math.min(size - 0.001, vr)));

    if (distH <= distV && nearRow >= 0 && nearRow <= size && vc >= -0.25 && vc <= size + 0.25) {
      const logical = unrotateEdge('h', nearRow, floorC, size, camera.rotation);
      return { kind: 'edge', axis: logical.axis, r: logical.r, c: logical.c };
    }
    if (nearCol >= 0 && nearCol <= size && vr >= -0.25 && vr <= size + 0.25) {
      const logical = unrotateEdge('v', floorR, nearCol, size, camera.rotation);
      return { kind: 'edge', axis: logical.axis, r: logical.r, c: logical.c };
    }
    return null;
  };

  if (activeTool.type === 'edge') {
    return pickNearestEdge();
  }

  if ((activeTool.type === 'erase' || activeTool.type === 'upgrade') && Math.min(distH, distV) < 0.24) {
    const edgeCandidate = pickNearestEdge();
    if (edgeCandidate && edgeCandidate.kind === 'edge') {
      const key = `${edgeCandidate.r},${edgeCandidate.c}`;
      const hasEdge =
        edgeCandidate.axis === 'h' ? Boolean(layout.hWalls[key]) : Boolean(layout.vWalls[key]);
      if (hasEdge) {
        return edgeCandidate;
      }
    }
  }

  const rr = Math.floor(vr);
  const rc = Math.floor(vc);
  if (rr < 0 || rr >= size || rc < 0 || rc >= size) return null;
  const [r, c] = unrotateTile(rr, rc, size, camera.rotation);
  return { kind: 'tile', r, c };
}

// ============================================================================
// Hand-Painted Isometric Meadow Offscreen & Night Lightmap Caches
// ============================================================================

let meadowTileCanvas: HTMLCanvasElement | null = null;
let lightmapCanvas: HTMLCanvasElement | null = null;

function hash2D(a: number, b: number): number {
  const n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

function getMeadowTile(): HTMLCanvasElement | null {
  if (meadowTileCanvas) return meadowTileCanvas;
  if (typeof document === 'undefined') return null;

  const w = 512;
  const h = 256;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d');
  if (!g) return null;

  // Frostborn olive/moss forest turf base
  g.fillStyle = '#3d4f22';
  g.fillRect(0, 0, w, h);

  // Isometric diamond-aligned moss & soil organic patches
  for (let i = 0; i < 64; i++) {
    const x = hash2D(i, 1) * w;
    const y = hash2D(i, 2) * h;
    const rx = 20 + hash2D(i, 3) * 42;
    const ry = rx * 0.5;
    const palette = ['#485e29', '#34451b', '#526930', '#4d4a31'];
    g.fillStyle = palette[i % palette.length];
    g.globalAlpha = 0.42;
    for (const ox of [-w, 0, w]) {
      for (const oy of [-h, 0, h]) {
        g.beginPath();
        g.ellipse(x + ox, y + oy, rx, ry, 0, 0, Math.PI * 2);
        g.fill();
      }
    }
  }
  g.globalAlpha = 1;

  // Subtle twisted forest grass tufts & clover
  g.strokeStyle = '#627b38';
  g.lineWidth = 1.1;
  for (let i = 0; i < 140; i++) {
    const x = hash2D(i + 80, 7) * w;
    const y = hash2D(i + 80, 9) * h;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x - 2.2, y - 4.2);
    g.moveTo(x + 2, y);
    g.lineTo(x + 4.2, y - 3.6);
    g.stroke();
  }

  // Tiny wild northern blossoms & pebbles
  for (let i = 0; i < 36; i++) {
    const x = hash2D(i + 240, 11) * w;
    const y = hash2D(i + 240, 13) * h;
    g.fillStyle = i % 3 === 0 ? '#dfc862' : i % 3 === 1 ? '#a494d4' : '#6c7268';
    g.beginPath();
    g.ellipse(x, y, i % 3 === 2 ? 2.4 : 1.5, i % 3 === 2 ? 1.4 : 1.3, 0, 0, Math.PI * 2);
    g.fill();
  }

  meadowTileCanvas = c;
  return c;
}

function getLightmapCanvas(width: number, height: number): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  if (!lightmapCanvas) {
    lightmapCanvas = document.createElement('canvas');
  }
  if (lightmapCanvas.width !== width || lightmapCanvas.height !== height) {
    lightmapCanvas.width = width;
    lightmapCanvas.height = height;
  }
  return lightmapCanvas;
}

interface EnvProp {
  kind: 'tree' | 'rock';
  vr: number;
  vc: number;
  scale: number;
}

function getPerimeterProps(size: number): EnvProp[] {
  const props: EnvProp[] = [];
  const margin = 4;
  for (let r = -margin; r < size + margin; r++) {
    for (let c = -margin; c < size + margin; c++) {
      const insideGrid = r >= -0.35 && r < size + 0.35 && c >= -0.35 && c < size + 0.35;
      const inEntrancePath = r >= size && Math.abs(c - size / 2) < 1.9;
      if (insideGrid || inEntrancePath) continue;

      const h = hash2D(r + 17, c + 31);
      if (h > 0.72) {
        props.push({
          kind: h > 0.8 ? 'tree' : 'rock',
          vr: r + 0.5 + (hash2D(r, c) - 0.5) * 0.35,
          vc: c + 0.5 + (hash2D(c, r) - 0.5) * 0.35,
          scale: 0.9 + hash2D(r * 2, c * 3) * 0.45
        });
      }
    }
  }
  return props;
}

// ============================================================================
// Isometric Drawing Primitives & Sprites
// ============================================================================

function drawDiamond(
  ctx: CanvasRenderingContext2D,
  vr: number,
  vc: number,
  originX: number,
  originY: number,
  tileW: number,
  tileH: number
) {
  const [tx, ty] = isoToScreen(vr, vc, originX, originY, tileW, tileH);
  const [rx, ry] = isoToScreen(vr, vc + 1, originX, originY, tileW, tileH);
  const [bx, by] = isoToScreen(vr + 1, vc + 1, originX, originY, tileW, tileH);
  const [lx, ly] = isoToScreen(vr + 1, vc, originX, originY, tileW, tileH);
  ctx.beginPath();
  ctx.moveTo(tx, ty);
  ctx.lineTo(rx, ry);
  ctx.lineTo(bx, by);
  ctx.lineTo(lx, ly);
  ctx.closePath();
}

function drawTileAmbientOcclusion(
  ctx: CanvasRenderingContext2D,
  rr: number,
  rc: number,
  r: number,
  c: number,
  layout: BaseLayoutData,
  originX: number,
  originY: number,
  tileW: number,
  tileH: number,
  zoom: number
) {
  const [tx, ty] = isoToScreen(rr, rc, originX, originY, tileW, tileH);
  const [rx, ry] = isoToScreen(rr, rc + 1, originX, originY, tileW, tileH);
  const [bx, by] = isoToScreen(rr + 1, rc + 1, originX, originY, tileW, tileH);
  const [lx, ly] = isoToScreen(rr + 1, rc, originX, originY, tileW, tileH);

  // Check logical edges bordering tile (r, c)
  const edges: Array<{ has: boolean; p1: [number, number]; p2: [number, number] }> = [
    {
      has: Boolean(layout.hWalls[`${r},${c}`]),
      p1: isoToScreen(
        ...rotateVertex(r, c, layout.size, 0),
        originX,
        originY,
        tileW,
        tileH
      ),
      p2: [rx, ry]
    }
  ];
  void edges;

  const hasNorth = Boolean(layout.hWalls[`${r},${c}`]);
  const hasSouth = Boolean(layout.hWalls[`${r + 1},${c}`]);
  const hasWest = Boolean(layout.vWalls[`${r},${c}`]);
  const hasEast = Boolean(layout.vWalls[`${r},${c + 1}`]);
  if (!hasNorth && !hasSouth && !hasWest && !hasEast) return;

  // Map logical sides to current rotated diamond sides via rotated edge corners
  const checkRotatedSide = (axis: 'h' | 'v', er: number, ec: number) => {
    const key = `${er},${ec}`;
    return axis === 'h' ? Boolean(layout.hWalls[key]) : Boolean(layout.vWalls[key]);
  };
  void checkRotatedSide;

  ctx.save();
  ctx.strokeStyle = 'rgba(10, 14, 10, 0.34)';
  ctx.lineCap = 'round';
  ctx.lineWidth = Math.max(2, 5.5 * zoom);

  // Rotate corners back from (rr, rc) to determine which visual edge matches
  const sides: Array<{ p1: [number, number]; p2: [number, number]; lEdge: { axis: 'h' | 'v'; r: number; c: number } }> = [
    { p1: [tx, ty], p2: [rx, ry], lEdge: unrotateEdge('h', rr, rc, layout.size, 0) },
    { p1: [lx, ly], p2: [bx, by], lEdge: unrotateEdge('h', rr + 1, rc, layout.size, 0) },
    { p1: [tx, ty], p2: [lx, ly], lEdge: unrotateEdge('v', rr, rc, layout.size, 0) },
    { p1: [rx, ry], p2: [bx, by], lEdge: unrotateEdge('v', rr, rc + 1, layout.size, 0) }
  ];
  void sides;
  ctx.restore();
}

function drawTileAORotated(
  ctx: CanvasRenderingContext2D,
  rr: number,
  rc: number,
  layout: BaseLayoutData,
  rotation: CameraRotation,
  originX: number,
  originY: number,
  tileW: number,
  tileH: number,
  zoom: number
) {
  const topRot = unrotateEdge('h', rr, rc, layout.size, rotation);
  const botRot = unrotateEdge('h', rr + 1, rc, layout.size, rotation);
  const leftRot = unrotateEdge('v', rr, rc, layout.size, rotation);
  const rightRot = unrotateEdge('v', rr, rc + 1, layout.size, rotation);

  const has = (e: { axis: 'h' | 'v'; r: number; c: number }) =>
    e.axis === 'h' ? Boolean(layout.hWalls[`${e.r},${e.c}`]) : Boolean(layout.vWalls[`${e.r},${e.c}`]);

  const bTop = has(topRot);
  const bBot = has(botRot);
  const bLeft = has(leftRot);
  const bRight = has(rightRot);
  if (!bTop && !bBot && !bLeft && !bRight) return;

  const [tx, ty] = isoToScreen(rr, rc, originX, originY, tileW, tileH);
  const [rx, ry] = isoToScreen(rr, rc + 1, originX, originY, tileW, tileH);
  const [bx, by] = isoToScreen(rr + 1, rc + 1, originX, originY, tileW, tileH);
  const [lx, ly] = isoToScreen(rr + 1, rc, originX, originY, tileW, tileH);

  ctx.save();
  ctx.strokeStyle = 'rgba(8, 12, 8, 0.36)';
  ctx.lineWidth = Math.max(2.5, 6 * zoom);
  ctx.lineCap = 'round';
  const strokeSeg = (x1: number, y1: number, x2: number, y2: number, ox: number, oy: number) => {
    ctx.beginPath();
    ctx.moveTo(x1 + ox, y1 + oy);
    ctx.lineTo(x2 + ox, y2 + oy);
    ctx.stroke();
  };
  const inset = 2 * zoom;
  if (bTop) strokeSeg(tx, ty, rx, ry, -inset * 0.4, inset);
  if (bLeft) strokeSeg(tx, ty, lx, ly, inset * 0.4, inset);
  if (bBot) strokeSeg(lx, ly, bx, by, inset * 0.4, -inset);
  if (bRight) strokeSeg(rx, ry, bx, by, -inset * 0.4, -inset);
  ctx.restore();
}

function drawIsoFloorTile(
  ctx: CanvasRenderingContext2D,
  rr: number,
  rc: number,
  r: number,
  c: number,
  tier: StructureTier,
  originX: number,
  originY: number,
  tileW: number,
  tileH: number
) {
  const sprite = getStructureSprite(TIER_META[tier].floorSprite);
  if (sprite) {
    const [tx, ty] = isoToScreen(rr, rc, originX, originY, tileW, tileH);
    const s = tileW / 156;
    const dw = 160 * s + 2.2;
    const dh = 90 * s + 1.5;
    ctx.drawImage(sprite, tx - dw / 2, ty - 2 * s - 0.6, dw, dh);
    return;
  }

  const meta = TIER_META[tier];
  drawDiamond(ctx, rr, rc, originX, originY, tileW, tileH);
  ctx.fillStyle = (r + c) % 2 === 0 ? meta.floorLight : meta.floorDark;
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.3)';
  ctx.lineWidth = 0.8;
  ctx.stroke();
}

function drawIsoWallSprite(
  ctx: CanvasRenderingContext2D,
  axis: 'h' | 'v',
  rr: number,
  rc: number,
  piece: EdgePiece,
  wallDisplay: WallDisplayMode,
  isOpenDoor: boolean,
  alpha: number,
  originX: number,
  originY: number,
  tileW: number,
  tileH: number,
  zoom: number,
  isGhost = false,
  ghostFill = 'rgba(52, 211, 153, 0.55)'
) {
  let spriteSrc = TIER_META[piece.tier].wallSprite;
  if (piece.kind === 'door') {
    spriteSrc = isOpenDoor
      ? `./structures/door_open_${piece.tier}.png`
      : TIER_META[piece.tier].doorSprite;
  } else if (piece.kind === 'window') {
    spriteSrc = TIER_META[piece.tier].windowSprite;
  } else if (wallDisplay === 'low') {
    spriteSrc = `./structures/wall_low_${piece.tier}.png`;
  }

  const sprite = getStructureSprite(spriteSrc);
  const [ax, ay] = isoToScreen(rr, rc, originX, originY, tileW, tileH);
  const [bx, by] = isoToScreen(
    axis === 'v' ? rr + 1 : rr,
    axis === 'h' ? rc + 1 : rc,
    originX,
    originY,
    tileW,
    tileH
  );

  // Directional ground shadow
  ctx.save();
  ctx.strokeStyle = isGhost ? ghostFill : `rgba(0, 0, 0, ${0.28 * alpha})`;
  ctx.lineWidth = (isGhost ? 6 : 7.5) * zoom;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(ax, ay + 2 * zoom);
  ctx.lineTo(bx, by + 2 * zoom);
  ctx.stroke();
  ctx.restore();

  if (sprite) {
    const ws = tileW / 2 / 128;
    const dw = 160 * ws;
    const dh = 192 * ws;

    ctx.save();
    ctx.globalAlpha = isGhost ? 0.68 : alpha;
    if (axis === 'h') {
      ctx.drawImage(sprite, ax - 16 * ws, ay - 118 * ws, dw, dh);
    } else {
      ctx.translate(ax, ay - 118 * ws);
      ctx.scale(-1, 1);
      ctx.drawImage(sprite, -16 * ws, 0, dw, dh);
    }
    ctx.restore();
    return;
  }

  const wallH = (wallDisplay === 'low' ? 12 : 34) * zoom;
  ctx.save();
  ctx.globalAlpha = isGhost ? 0.68 : alpha;
  ctx.beginPath();
  ctx.moveTo(ax, ay);
  ctx.lineTo(bx, by);
  ctx.lineTo(bx, by - wallH);
  ctx.lineTo(ax, ay - wallH);
  ctx.closePath();
  ctx.fillStyle = isGhost ? ghostFill : TIER_META[piece.tier].wallFront;
  ctx.fill();
  ctx.strokeStyle = '#181410';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.restore();
}

function drawIsoCornerPillar(
  ctx: CanvasRenderingContext2D,
  rvr: number,
  rvc: number,
  tier: StructureTier,
  wallDisplay: WallDisplayMode,
  alpha: number,
  originX: number,
  originY: number,
  tileW: number,
  tileH: number
) {
  const src =
    wallDisplay === 'low'
      ? `./structures/pillar_low_${tier}.png`
      : `./structures/pillar_${tier}.png`;
  const sprite = getStructureSprite(src);
  if (!sprite) return;
  const [vx, vy] = isoToScreen(rvr, rvc, originX, originY, tileW, tileH);
  const ws = tileW / 2 / 128;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.drawImage(sprite, vx - 32 * ws, vy - 150 * ws, 64 * ws, 192 * ws);
  ctx.restore();
}

function drawIsoFurniture(
  ctx: CanvasRenderingContext2D,
  itemId: FurnitureId,
  rr: number,
  rc: number,
  flipped: boolean,
  originX: number,
  originY: number,
  tileW: number,
  tileH: number,
  zoom: number,
  animTimeMs: number,
  isGhost = false
) {
  const def = FURNITURE_BY_ID[itemId];
  if (!def) return;
  const [cx, cy] = isoToScreen(rr + 0.5, rc + 0.5, originX, originY, tileW, tileH);

  const isFire =
    itemId === 'campfire' ||
    itemId === 'smelter' ||
    itemId === 'advanced_smelter' ||
    itemId === 'cooking_pot' ||
    itemId === 'lamp' ||
    itemId === 'fire_trap';
  const isArcane = itemId === 'totem' || itemId === 'bear_trap';
  const flicker = animTimeMs > 0 ? 0.88 + 0.14 * Math.sin(animTimeMs * 0.008 + rr * 2 + rc) : 1;

  if (!isGhost) {
    if (isFire || isArcane) {
      const radius = (itemId === 'advanced_smelter' ? 46 : itemId === 'lamp' ? 40 : 36) * zoom * flicker;
      const glow = ctx.createRadialGradient(cx, cy - 4 * zoom, 2 * zoom, cx, cy, radius);
      glow.addColorStop(0, isFire ? 'rgba(255, 148, 52, 0.38)' : 'rgba(56, 189, 248, 0.36)');
      glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.ellipse(cx, cy, radius, radius * 0.6, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = 'rgba(0, 0, 0, 0.36)';
    ctx.beginPath();
    ctx.ellipse(cx, cy + 2.5 * zoom, 18 * zoom, 9 * zoom, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  const sprite = getStructureSprite(def.structureSprite);
  if (sprite) {
    const scaleFactor = def.footprintScale ?? 1.05;
    const maxSpan = tileW * 0.88 * scaleFactor;
    const ratio = sprite.naturalWidth / sprite.naturalHeight;
    let dw = maxSpan;
    let dh = maxSpan / ratio;
    if (dh > maxSpan * 1.15) {
      dh = maxSpan * 1.15;
      dw = dh * ratio;
    }

    const baseAnchorY = cy + tileH * 0.36;
    ctx.save();
    if (isGhost) ctx.globalAlpha = 0.66;
    ctx.translate(cx, baseAnchorY);
    if (flipped) ctx.scale(-1, 1);
    ctx.drawImage(sprite, -dw / 2, -dh, dw, dh);
    ctx.restore();
  } else {
    ctx.save();
    if (isGhost) ctx.globalAlpha = 0.6;
    ctx.fillStyle = def.accentColor;
    ctx.beginPath();
    ctx.arc(cx, cy - 8 * zoom, 10 * zoom, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#181410';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();
  }

  // Living particles (sparks & smoke) when animation is running
  if (!isGhost && animTimeMs > 0) {
    if (itemId === 'campfire' || itemId === 'cooking_pot' || itemId === 'lamp') {
      const baseSparksY = itemId === 'lamp' ? cy - 26 * zoom : cy - 12 * zoom;
      for (let i = 0; i < 3; i++) {
        const phase = ((animTimeMs * 0.0012 + i * 0.33 + rr * 0.17) % 1);
        const sx = cx + Math.sin(phase * 6 + i * 2) * 5 * zoom;
        const sy = baseSparksY - phase * 18 * zoom;
        ctx.fillStyle = `rgba(255, ${180 - Math.floor(phase * 80)}, 60, ${(1 - phase) * 0.85})`;
        ctx.beginPath();
        ctx.arc(sx, sy, Math.max(1, 1.8 * zoom * (1 - phase * 0.4)), 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (itemId === 'smelter' || itemId === 'advanced_smelter') {
      const baseSmokeY = cy - 30 * zoom;
      for (let i = 0; i < 3; i++) {
        const phase = ((animTimeMs * 0.00055 + i * 0.33 + rc * 0.21) % 1);
        const sx = cx + Math.sin(phase * 4 + i) * 5 * zoom + (itemId === 'advanced_smelter' ? 8 : -7) * zoom;
        const sy = baseSmokeY - phase * 24 * zoom;
        ctx.fillStyle = `rgba(180, 190, 200, ${(1 - phase) * 0.26})`;
        ctx.beginPath();
        ctx.arc(sx, sy, (3 + phase * 5) * zoom, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (itemId === 'totem') {
      const pulseY = Math.sin(animTimeMs * 0.004) * 3 * zoom;
      ctx.fillStyle = 'rgba(56, 189, 248, 0.32)';
      ctx.beginPath();
      ctx.arc(cx, cy - 22 * zoom + pulseY, 10 * zoom, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawIsoEnvProp(
  ctx: CanvasRenderingContext2D,
  kind: 'tree' | 'rock' | 'wagon',
  vr: number,
  vc: number,
  scale: number,
  originX: number,
  originY: number,
  tileW: number,
  tileH: number,
  zoom: number
) {
  const [x, y] = isoToScreen(vr, vc, originX, originY, tileW, tileH);
  const src =
    kind === 'tree'
      ? './structures/env_tree_1.png'
      : kind === 'rock'
        ? './structures/env_rock_1.png'
        : './structures/env_wagon.png';
  const sprite = getStructureSprite(src);

  if (sprite) {
    const baseWidth =
      kind === 'tree'
        ? tileW * 1.45 * scale
        : kind === 'wagon'
          ? tileW * 1.48 * scale
          : tileW * 0.92 * scale;
    const dh = baseWidth * (sprite.naturalHeight / sprite.naturalWidth);
    const anchorOffset = kind === 'tree' ? 5 * zoom : 8 * zoom;
    ctx.drawImage(sprite, x - baseWidth / 2, y - dh + anchorOffset, baseWidth, dh);
    return;
  }

  // Fallback silhouette
  const s = scale * zoom;
  ctx.fillStyle = kind === 'tree' ? '#2c5324' : kind === 'wagon' ? '#6d4c2f' : '#5e6670';
  ctx.beginPath();
  ctx.arc(x, y - 10 * s, 10 * s, 0, Math.PI * 2);
  ctx.fill();
}

function drawIsoViking(
  ctx: CanvasRenderingContext2D,
  rr: number,
  rc: number,
  facingFlip: boolean,
  originX: number,
  originY: number,
  tileW: number,
  tileH: number,
  zoom: number,
  animTimeMs: number
) {
  const [cx, cy] = isoToScreen(rr + 0.5, rc + 0.5, originX, originY, tileW, tileH);
  const bob = animTimeMs > 0 ? Math.abs(Math.sin(animTimeMs * 0.008)) * 2.5 * zoom : 0;

  ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
  ctx.beginPath();
  ctx.ellipse(cx, cy + 3 * zoom, 15 * zoom, 7.5 * zoom, 0, 0, Math.PI * 2);
  ctx.fill();

  const sprite = getStructureSprite('./structures/char_viking.png');
  if (sprite) {
    const dh = tileW * 1.15;
    const dw = dh * (sprite.naturalWidth / sprite.naturalHeight);
    ctx.save();
    ctx.translate(cx, cy + 5 * zoom - bob);
    if (facingFlip) ctx.scale(-1, 1);
    ctx.drawImage(sprite, -dw / 2, -dh, dw, dh);
    ctx.restore();
  } else {
    ctx.fillStyle = '#d4af37';
    ctx.beginPath();
    ctx.arc(cx, cy - 12 * zoom, 9 * zoom, 0, Math.PI * 2);
    ctx.fill();
  }
}

// ============================================================================
// Main Render Function (Iso + 2D)
// ============================================================================

export function renderBaseCanvas(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  layout: BaseLayoutData,
  camera: CameraState,
  hoverTarget: HoverTarget | null,
  activeTool: BaseTool,
  walkPos: WalkState | null = null,
  raidResult: RaidBreachResult | null = null
) {
  const { size, preset } = layout;
  const showGrid = camera.showGrid !== false;
  const timeOfDay: TimeOfDay = camera.timeOfDay || 'day';
  const animTimeMs = camera.animTimeMs || 0;
  const { originX, originY, tileW, tileH, cell2D } = getGridOrigin(width, height, size, camera);

  // 1. Hand-painted Isometric Meadow Backdrop
  const meadow = getMeadowTile();
  if (meadow) {
    const pattern = ctx.createPattern(meadow, 'repeat');
    if (pattern) {
      ctx.save();
      ctx.translate(originX % 512, originY % 256);
      ctx.fillStyle = pattern;
      ctx.fillRect(-512, -256, width + 1024, height + 512);
      ctx.restore();
    } else {
      ctx.fillStyle = '#3d4f22';
      ctx.fillRect(0, 0, width, height);
    }
  } else {
    ctx.fillStyle = '#3d4f22';
    ctx.fillRect(0, 0, width, height);
  }

  // Soft forest vignette around edges
  const vig = ctx.createRadialGradient(
    width * 0.5,
    height * 0.5,
    Math.min(width, height) * 0.3,
    width * 0.5,
    height * 0.5,
    Math.max(width, height) * 0.8
  );
  vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
  vig.addColorStop(1, 'rgba(10, 18, 10, 0.58)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, width, height);

  if (camera.viewMode === '2d') {
    render2DView(
      ctx,
      layout,
      camera,
      originX,
      originY,
      cell2D,
      hoverTarget,
      activeTool,
      showGrid,
      walkPos,
      raidResult
    );
    return;
  }

  // 2. Dirt Road Path Leading into Camp South Gate
  const pad = 4.6;
  const roadMid = size / 2;
  const [r1x, r1y] = isoToScreen(size, roadMid - 1, originX, originY, tileW, tileH);
  const [r2x, r2y] = isoToScreen(size, roadMid + 1, originX, originY, tileW, tileH);
  const [r3x, r3y] = isoToScreen(size + pad, roadMid + 1.35, originX, originY, tileW, tileH);
  const [r4x, r4y] = isoToScreen(size + pad, roadMid - 1.35, originX, originY, tileW, tileH);
  ctx.beginPath();
  ctx.moveTo(r1x, r1y);
  ctx.lineTo(r2x, r2y);
  ctx.lineTo(r3x, r3y);
  ctx.lineTo(r4x, r4y);
  ctx.closePath();
  ctx.fillStyle = 'rgba(84, 71, 52, 0.84)';
  ctx.fill();

  // 3. Plot Grid, Floors & Room Ambient Occlusion
  for (let rr = 0; rr < size; rr++) {
    for (let rc = 0; rc < size; rc++) {
      const [r, c] = unrotateTile(rr, rc, size, camera.rotation);
      const floorTier = layout.floors[`${r},${c}`];
      const isCentralRoad = preset === 'family_4' && (r === 12 || r === 13 || c === 12 || c === 13);

      if (floorTier) {
        drawIsoFloorTile(ctx, rr, rc, r, c, floorTier, originX, originY, tileW, tileH);
        drawTileAORotated(ctx, rr, rc, layout, camera.rotation, originX, originY, tileW, tileH, camera.zoom);
      } else {
        if (isCentralRoad) {
          drawDiamond(ctx, rr, rc, originX, originY, tileW, tileH);
          ctx.fillStyle = 'rgba(86, 76, 58, 0.65)';
          ctx.fill();
        }
        drawTileAORotated(ctx, rr, rc, layout, camera.rotation, originX, originY, tileW, tileH, camera.zoom);
        if (showGrid) {
          drawDiamond(ctx, rr, rc, originX, originY, tileW, tileH);
          ctx.strokeStyle = 'rgba(225, 245, 200, 0.14)';
          ctx.lineWidth = 0.7;
          ctx.stroke();
        }
      }
    }
  }
  void drawTileAmbientOcclusion;

  if (showGrid) {
    const [b1x, b1y] = isoToScreen(0, 0, originX, originY, tileW, tileH);
    const [b2x, b2y] = isoToScreen(0, size, originX, originY, tileW, tileH);
    const [b3x, b3y] = isoToScreen(size, size, originX, originY, tileW, tileH);
    const [b4x, b4y] = isoToScreen(size, 0, originX, originY, tileW, tileH);
    ctx.strokeStyle = 'rgba(212, 175, 55, 0.55)';
    ctx.lineWidth = Math.max(1.2, 1.6 * camera.zoom);
    ctx.beginPath();
    ctx.moveTo(b1x, b1y);
    ctx.lineTo(b2x, b2y);
    ctx.lineTo(b3x, b3y);
    ctx.lineTo(b4x, b4y);
    ctx.closePath();
    ctx.stroke();
  }

  // Compute X-Ray focus point (either walking Viking or hovered tile/edge)
  let focusRot: { rr: number; rc: number; depth: number } | null = null;
  if (camera.wallDisplay === 'xray') {
    const fLogical: [number, number] | null = walkPos
      ? [walkPos.r, walkPos.c]
      : hoverTarget
        ? [Math.min(size - 1, hoverTarget.r), Math.min(size - 1, hoverTarget.c)]
        : null;
    if (fLogical) {
      const [frr, frc] = rotateTile(fLogical[0], fLogical[1], size, camera.rotation);
      focusRot = { rr: frr, rc: frc, depth: frr + frc + 1.0 };
    }
  }

  const getEdgeAlpha = (rotAxis: 'h' | 'v', rotR: number, rotC: number, edgeDepth: number): number => {
    if (!focusRot) return 1;
    const er = rotR + (rotAxis === 'v' ? 0.5 : 0);
    const ec = rotC + (rotAxis === 'h' ? 0.5 : 0);
    const dist = Math.hypot(er - (focusRot.rr + 0.5), ec - (focusRot.rc + 0.5));
    if (dist < 2.85 && edgeDepth > focusRot.depth - 0.15) {
      return 0.24;
    }
    return 1;
  };

  // 4. Depth-Sorted Pass: Forest Props + District Wagon + Walls/Doors/Windows + Corner Pillars + Furniture + Viking
  type DrawItem = {
    depth: number;
    subOrder: number;
    draw: () => void;
  };
  const drawList: DrawItem[] = [];

  for (const prop of getPerimeterProps(size)) {
    drawList.push({
      depth: prop.vr + prop.vc,
      subOrder: 0,
      draw: () =>
        drawIsoEnvProp(ctx, prop.kind, prop.vr, prop.vc, prop.scale, originX, originY, tileW, tileH, camera.zoom)
    });
  }

  // District Wagon near South entrance
  drawList.push({
    depth: size + 1.0 + (roadMid + 2.3),
    subOrder: 0,
    draw: () =>
      drawIsoEnvProp(ctx, 'wagon', size + 1.0, roadMid + 2.3, 1.0, originX, originY, tileW, tileH, camera.zoom)
  });

  // Track corner vertices where perpendicular walls meet to draw 3D Corner Pillars
  const vertexIncident = new Map<string, StructureTier>();
  const recordVertex = (vr: number, vc: number, tier: StructureTier) => {
    const vk = `${vr},${vc}`;
    const prev = vertexIncident.get(vk);
    if (!prev || tier > prev) vertexIncident.set(vk, tier);
  };
  const hVertices = new Set<string>();
  const vVertices = new Set<string>();

  for (const [k, piece] of Object.entries(layout.hWalls)) {
    const coords = parseTileKey(k);
    if (!coords) continue;
    const [r, c] = coords;
    hVertices.add(`${r},${c}`);
    hVertices.add(`${r},${c + 1}`);
    recordVertex(r, c, piece.tier);
    recordVertex(r, c + 1, piece.tier);

    const rot = rotateEdge('h', r, c, size, camera.rotation);
    const depth = rot.axis === 'h' ? rot.r + rot.c + 0.5 : rot.r + 0.5 + rot.c;
    const isOpenDoor =
      piece.kind === 'door' &&
      walkPos !== null &&
      Math.hypot(walkPos.r + 0.5 - r, walkPos.c + 0.5 - (c + 0.5)) < 1.45;
    const alpha = getEdgeAlpha(rot.axis, rot.r, rot.c, depth);

    drawList.push({
      depth,
      subOrder: 1,
      draw: () =>
        drawIsoWallSprite(
          ctx,
          rot.axis,
          rot.r,
          rot.c,
          piece,
          camera.wallDisplay,
          isOpenDoor,
          alpha,
          originX,
          originY,
          tileW,
          tileH,
          camera.zoom
        )
    });
  }

  for (const [k, piece] of Object.entries(layout.vWalls)) {
    const coords = parseTileKey(k);
    if (!coords) continue;
    const [r, c] = coords;
    vVertices.add(`${r},${c}`);
    vVertices.add(`${r + 1},${c}`);
    recordVertex(r, c, piece.tier);
    recordVertex(r + 1, c, piece.tier);

    const rot = rotateEdge('v', r, c, size, camera.rotation);
    const depth = rot.axis === 'h' ? rot.r + rot.c + 0.5 : rot.r + 0.5 + rot.c;
    const isOpenDoor =
      piece.kind === 'door' &&
      walkPos !== null &&
      Math.hypot(walkPos.r + 0.5 - (r + 0.5), walkPos.c + 0.5 - c) < 1.45;
    const alpha = getEdgeAlpha(rot.axis, rot.r, rot.c, depth);

    drawList.push({
      depth,
      subOrder: 1,
      draw: () =>
        drawIsoWallSprite(
          ctx,
          rot.axis,
          rot.r,
          rot.c,
          piece,
          camera.wallDisplay,
          isOpenDoor,
          alpha,
          originX,
          originY,
          tileW,
          tileH,
          camera.zoom
        )
    });
  }

  // Automatic 3D Corner Pillars at L / T / + intersections
  for (const [vk, tier] of vertexIncident.entries()) {
    if (!hVertices.has(vk) || !vVertices.has(vk)) continue;
    const coords = parseTileKey(vk);
    if (!coords) continue;
    const [rvr, rvc] = rotateVertex(coords[0], coords[1], size, camera.rotation);
    const pDepth = rvr + rvc + 0.04;
    let pAlpha = 1;
    if (focusRot) {
      const dist = Math.hypot(rvr - (focusRot.rr + 0.5), rvc - (focusRot.rc + 0.5));
      if (dist < 2.7 && pDepth > focusRot.depth - 0.05) {
        pAlpha = 0.28;
      }
    }
    drawList.push({
      depth: pDepth,
      subOrder: 1.5,
      draw: () =>
        drawIsoCornerPillar(
          ctx,
          rvr,
          rvc,
          tier,
          camera.wallDisplay,
          pAlpha,
          originX,
          originY,
          tileW,
          tileH
        )
    });
  }

  // Furniture & Stations
  const rotFlip = camera.rotation === 1 || camera.rotation === 3;
  const lightSources: Array<{ x: number; y: number; r: number; color: string }> = [];

  for (const [k, itemId] of Object.entries(layout.furniture)) {
    const coords = parseTileKey(k);
    if (!coords) continue;
    const [rr, rc] = rotateTile(coords[0], coords[1], size, camera.rotation);
    const userFlip = Boolean(layout.furnitureFlip?.[k]);
    const flipped = userFlip !== rotFlip;

    if (
      itemId === 'campfire' ||
      itemId === 'smelter' ||
      itemId === 'advanced_smelter' ||
      itemId === 'cooking_pot' ||
      itemId === 'lamp' ||
      itemId === 'fire_trap' ||
      itemId === 'totem' ||
      itemId === 'bear_trap'
    ) {
      const [lx, ly] = isoToScreen(rr + 0.5, rc + 0.5, originX, originY, tileW, tileH);
      const isArcane = itemId === 'totem' || itemId === 'bear_trap';
      lightSources.push({
        x: lx,
        y: ly - 8 * camera.zoom,
        r: (itemId === 'lamp' ? 92 : itemId === 'advanced_smelter' ? 85 : 74) * camera.zoom,
        color: isArcane ? 'rgba(56, 189, 248, 0.26)' : 'rgba(255, 162, 62, 0.28)'
      });
    }

    drawList.push({
      depth: rr + rc + 1.0,
      subOrder: 2,
      draw: () =>
        drawIsoFurniture(
          ctx,
          itemId,
          rr,
          rc,
          flipped,
          originX,
          originY,
          tileW,
          tileH,
          camera.zoom,
          animTimeMs
        )
    });
  }

  // Walking Viking Hero
  if (walkPos) {
    const [wrr, wrc] = rotateTile(walkPos.r, walkPos.c, size, camera.rotation);
    const [vx, vy] = isoToScreen(wrr + 0.5, wrc + 0.5, originX, originY, tileW, tileH);
    lightSources.push({
      x: vx,
      y: vy - 12 * camera.zoom,
      r: 72 * camera.zoom,
      color: 'rgba(255, 200, 110, 0.22)'
    });
    drawList.push({
      depth: wrr + wrc + 1.05,
      subOrder: 2.5,
      draw: () =>
        drawIsoViking(
          ctx,
          wrr,
          wrc,
          Boolean(walkPos.facingFlip) !== rotFlip,
          originX,
          originY,
          tileW,
          tileH,
          camera.zoom,
          animTimeMs
        )
    });
  }

  // Hover Hologram Preview
  if (hoverTarget && activeTool.type !== 'pan' && !walkPos) {
    const isDelete = activeTool.type === 'erase';
    const isUpgrade = activeTool.type === 'upgrade';
    const isFlip = activeTool.type === 'flip';
    const ghostFill = isDelete
      ? 'rgba(239, 68, 68, 0.55)'
      : isUpgrade
        ? 'rgba(250, 204, 21, 0.55)'
        : isFlip
          ? 'rgba(56, 189, 248, 0.55)'
          : 'rgba(52, 211, 153, 0.5)';

    if (hoverTarget.kind === 'tile') {
      const [rr, rc] = rotateTile(hoverTarget.r, hoverTarget.c, size, camera.rotation);
      drawDiamond(ctx, rr, rc, originX, originY, tileW, tileH);
      ctx.fillStyle = ghostFill;
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      if (activeTool.type === 'furniture') {
        const key = `${hoverTarget.r},${hoverTarget.c}`;
        const userFlip = Boolean(layout.furnitureFlip?.[key]);
        drawList.push({
          depth: rr + rc + 1.02,
          subOrder: 3,
          draw: () =>
            drawIsoFurniture(
              ctx,
              activeTool.item,
              rr,
              rc,
              userFlip !== rotFlip,
              originX,
              originY,
              tileW,
              tileH,
              camera.zoom,
              animTimeMs,
              true
            )
        });
      }
    } else {
      const rot = rotateEdge(hoverTarget.axis, hoverTarget.r, hoverTarget.c, size, camera.rotation);
      const previewPiece: EdgePiece =
        activeTool.type === 'edge'
          ? { kind: activeTool.kind, tier: activeTool.tier }
          : { kind: 'wall', tier: 1 };
      const depth = rot.axis === 'h' ? rot.r + rot.c + 0.5 : rot.r + 0.5 + rot.c;
      drawList.push({
        depth: depth + 0.02,
        subOrder: 3,
        draw: () =>
          drawIsoWallSprite(
            ctx,
            rot.axis,
            rot.r,
            rot.c,
            previewPiece,
            camera.wallDisplay,
            false,
            0.7,
            originX,
            originY,
            tileW,
            tileH,
            camera.zoom,
            true,
            ghostFill
          )
      });
    }
  }

  drawList.sort((a, b) => (a.depth !== b.depth ? a.depth - b.depth : a.subOrder - b.subOrder));
  for (const item of drawList) {
    item.draw();
  }

  // 5. Time-of-Day Dusk/Night Lighting Pass
  if (timeOfDay === 'dusk') {
    ctx.fillStyle = 'rgba(48, 22, 12, 0.22)';
    ctx.fillRect(0, 0, width, height);
  } else if (timeOfDay === 'night') {
    const lm = getLightmapCanvas(width, height);
    if (lm) {
      const lg = lm.getContext('2d');
      if (lg) {
        lg.globalCompositeOperation = 'source-over';
        lg.clearRect(0, 0, width, height);
        lg.fillStyle = 'rgba(7, 13, 30, 0.68)';
        lg.fillRect(0, 0, width, height);

        lg.globalCompositeOperation = 'destination-out';
        for (const ls of lightSources) {
          const cut = lg.createRadialGradient(ls.x, ls.y, ls.r * 0.12, ls.x, ls.y, ls.r);
          cut.addColorStop(0, 'rgba(0, 0, 0, 1)');
          cut.addColorStop(1, 'rgba(0, 0, 0, 0)');
          lg.fillStyle = cut;
          lg.beginPath();
          lg.ellipse(ls.x, ls.y, ls.r, ls.r * 0.72, 0, 0, Math.PI * 2);
          lg.fill();
        }
        ctx.drawImage(lm, 0, 0);
      }
    }
    for (const ls of lightSources) {
      const glow = ctx.createRadialGradient(ls.x, ls.y, 2, ls.x, ls.y, ls.r * 0.9);
      glow.addColorStop(0, ls.color);
      glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.ellipse(ls.x, ls.y, ls.r * 0.9, ls.r * 0.65, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // 6. Raid Breach Path Simulation Overlay
  if (raidResult && raidResult.pathTiles.length > 0) {
    ctx.save();
    ctx.strokeStyle = 'rgba(248, 113, 113, 0.92)';
    ctx.lineWidth = Math.max(2.5, 3.2 * camera.zoom);
    ctx.setLineDash([8 * camera.zoom, 6 * camera.zoom]);
    ctx.beginPath();
    raidResult.pathTiles.forEach(([pr, pc], idx) => {
      const [rr, rc] = rotateTile(pr, pc, size, camera.rotation);
      const [sx, sy] = isoToScreen(rr + 0.5, rc + 0.5, originX, originY, tileW, tileH);
      if (idx === 0) ctx.moveTo(sx, sy);
      else ctx.lineTo(sx, sy);
    });
    ctx.stroke();
    ctx.setLineDash([]);

    // Highlight each breached wall/door
    for (const be of raidResult.breachedEdges) {
      const rot = rotateEdge(be.axis, be.r, be.c, size, camera.rotation);
      const [x1, y1] = isoToScreen(rot.r, rot.c, originX, originY, tileW, tileH);
      const [x2, y2] = isoToScreen(
        rot.axis === 'v' ? rot.r + 1 : rot.r,
        rot.axis === 'h' ? rot.c + 1 : rot.c,
        originX,
        originY,
        tileW,
        tileH
      );
      const mx = (x1 + x2) / 2;
      const my = (y1 + y2) / 2 - 14 * camera.zoom;
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(mx, my, Math.max(7, 9 * camera.zoom), 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.font = `bold ${Math.max(9, Math.round(10 * camera.zoom))}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`T${be.tier}`, mx, my);
    }

    // Target loot chest ring
    const tCoords = parseTileKey(raidResult.targetKey);
    if (tCoords) {
      const [trr, trc] = rotateTile(tCoords[0], tCoords[1], size, camera.rotation);
      const [tx, ty] = isoToScreen(trr + 0.5, trc + 0.5, originX, originY, tileW, tileH);
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(tx, ty, 19 * camera.zoom, 10 * camera.zoom, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }
}

// ============================================================================
// 2D Top-Down Blueprint View
// ============================================================================

function render2DView(
  ctx: CanvasRenderingContext2D,
  layout: BaseLayoutData,
  camera: CameraState,
  originX: number,
  originY: number,
  cell: number,
  hoverTarget: HoverTarget | null,
  activeTool: BaseTool,
  showGrid: boolean,
  walkPos: WalkState | null,
  raidResult: RaidBreachResult | null
) {
  const { size, preset } = layout;

  if (showGrid) {
    ctx.strokeStyle = 'rgba(212, 175, 55, 0.55)';
    ctx.lineWidth = 2;
    ctx.strokeRect(originX, originY, size * cell, size * cell);
  }

  for (let rr = 0; rr < size; rr++) {
    for (let rc = 0; rc < size; rc++) {
      const [r, c] = unrotateTile(rr, rc, size, camera.rotation);
      const x = originX + rc * cell;
      const y = originY + rr * cell;
      const floorTier = layout.floors[`${r},${c}`];
      const isCentralRoad = preset === 'family_4' && (r === 12 || r === 13 || c === 12 || c === 13);

      if (floorTier) {
        const meta = TIER_META[floorTier];
        ctx.fillStyle = (r + c) % 2 === 0 ? meta.floorLight : meta.floorDark;
        ctx.fillRect(x, y, cell, cell);
      } else if (isCentralRoad) {
        ctx.fillStyle = 'rgba(86, 76, 58, 0.55)';
        ctx.fillRect(x, y, cell, cell);
      }

      if (showGrid) {
        ctx.strokeStyle = 'rgba(255,255,255,0.1)';
        ctx.lineWidth = 1;
        ctx.strokeRect(x, y, cell, cell);
      }
    }
  }

  const draw2DEdge = (axis: 'h' | 'v', rr: number, rc: number, piece: EdgePiece, overrideColor?: string) => {
    const meta = TIER_META[piece.tier];
    const x1 = originX + rc * cell;
    const y1 = originY + rr * cell;
    const x2 = axis === 'h' ? x1 + cell : x1;
    const y2 = axis === 'v' ? y1 + cell : y1;

    ctx.save();
    ctx.strokeStyle = overrideColor || meta.color;
    ctx.lineCap = 'square';
    ctx.lineWidth = Math.max(4, cell * 0.16);

    if (piece.kind === 'wall') {
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    } else if (piece.kind === 'door') {
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x1 + (x2 - x1) * 0.25, y1 + (y2 - y1) * 0.25);
      ctx.moveTo(x1 + (x2 - x1) * 0.75, y1 + (y2 - y1) * 0.75);
      ctx.lineTo(x2, y2);
      ctx.stroke();

      ctx.strokeStyle = overrideColor || '#34d399';
      ctx.lineWidth = Math.max(2.5, cell * 0.1);
      ctx.beginPath();
      ctx.moveTo(x1 + (x2 - x1) * 0.25, y1 + (y2 - y1) * 0.25);
      ctx.lineTo(x1 + (x2 - x1) * 0.75, y1 + (y2 - y1) * 0.75);
      ctx.stroke();
    } else {
      ctx.setLineDash([Math.max(3, cell * 0.18), Math.max(2, cell * 0.14)]);
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    }
    ctx.restore();
  };

  for (const [k, piece] of Object.entries(layout.hWalls)) {
    const coords = parseTileKey(k);
    if (!coords) continue;
    const rot = rotateEdge('h', coords[0], coords[1], size, camera.rotation);
    draw2DEdge(rot.axis, rot.r, rot.c, piece);
  }

  for (const [k, piece] of Object.entries(layout.vWalls)) {
    const coords = parseTileKey(k);
    if (!coords) continue;
    const rot = rotateEdge('v', coords[0], coords[1], size, camera.rotation);
    draw2DEdge(rot.axis, rot.r, rot.c, piece);
  }

  for (const [k, itemId] of Object.entries(layout.furniture)) {
    const coords = parseTileKey(k);
    if (!coords) continue;
    const def = FURNITURE_BY_ID[itemId];
    if (!def) continue;
    const [rr, rc] = rotateTile(coords[0], coords[1], size, camera.rotation);
    const x = originX + rc * cell;
    const y = originY + rr * cell;

    const sprite = getStructureSprite(def.structureSprite);
    if (sprite && cell >= 18) {
      const pad = cell * 0.08;
      ctx.drawImage(sprite, x + pad, y + pad, cell - pad * 2, cell - pad * 2);
    } else {
      ctx.fillStyle = def.accentColor;
      const pad = cell * 0.16;
      ctx.beginPath();
      ctx.roundRect(x + pad, y + pad, cell - pad * 2, cell - pad * 2, 4);
      ctx.fill();
    }
  }

  if (raidResult && raidResult.pathTiles.length > 0) {
    ctx.save();
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = Math.max(2, cell * 0.1);
    ctx.setLineDash([6, 4]);
    ctx.beginPath();
    raidResult.pathTiles.forEach(([pr, pc], idx) => {
      const [rr, rc] = rotateTile(pr, pc, size, camera.rotation);
      const cx = originX + (rc + 0.5) * cell;
      const cy = originY + (rr + 0.5) * cell;
      if (idx === 0) ctx.moveTo(cx, cy);
      else ctx.lineTo(cx, cy);
    });
    ctx.stroke();
    ctx.restore();
  }

  if (walkPos) {
    const [wrr, wrc] = rotateTile(walkPos.r, walkPos.c, size, camera.rotation);
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.arc(originX + (wrc + 0.5) * cell, originY + (wrr + 0.5) * cell, cell * 0.28, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  if (hoverTarget && activeTool.type !== 'pan' && !walkPos) {
    const hlColor =
      activeTool.type === 'erase'
        ? 'rgba(239, 68, 68, 0.55)'
        : activeTool.type === 'upgrade'
          ? 'rgba(250, 204, 21, 0.55)'
          : activeTool.type === 'flip'
            ? 'rgba(56, 189, 248, 0.55)'
            : 'rgba(52, 211, 153, 0.55)';
    if (hoverTarget.kind === 'tile') {
      const [rr, rc] = rotateTile(hoverTarget.r, hoverTarget.c, size, camera.rotation);
      ctx.fillStyle = hlColor;
      ctx.fillRect(originX + rc * cell, originY + rr * cell, cell, cell);
    } else {
      const rot = rotateEdge(hoverTarget.axis, hoverTarget.r, hoverTarget.c, size, camera.rotation);
      draw2DEdge(rot.axis, rot.r, rot.c, { kind: 'wall', tier: 5 }, hlColor);
    }
  }
}

// ============================================================================
// Circular Frostborn Minimap Radar Overlay
// ============================================================================

export function renderMinimapCanvas(
  ctx: CanvasRenderingContext2D,
  diameter: number,
  layout: BaseLayoutData,
  rotation: CameraRotation,
  walkPos: WalkState | null,
  raidResult: RaidBreachResult | null
) {
  const { size } = layout;
  const radius = diameter / 2;
  ctx.clearRect(0, 0, diameter, diameter);

  ctx.save();
  ctx.beginPath();
  ctx.arc(radius, radius, radius - 3, 0, Math.PI * 2);
  ctx.clip();

  // Dark forest radar background
  ctx.fillStyle = '#0e1712';
  ctx.fillRect(0, 0, diameter, diameter);

  const pad = 12;
  const mapSpan = diameter - pad * 2;
  const cell = mapSpan / size;

  // Floors
  for (const [k, tier] of Object.entries(layout.floors)) {
    const coords = parseTileKey(k);
    if (!coords) continue;
    const [rr, rc] = rotateTile(coords[0], coords[1], size, rotation);
    ctx.fillStyle = TIER_META[tier].floorDark;
    ctx.fillRect(pad + rc * cell, pad + rr * cell, cell + 0.5, cell + 0.5);
  }

  // Walls & doors
  const drawEdge = (axis: 'h' | 'v', r: number, c: number, piece: EdgePiece) => {
    const rot = rotateEdge(axis, r, c, size, rotation);
    const x1 = pad + rot.c * cell;
    const y1 = pad + rot.r * cell;
    const x2 = rot.axis === 'h' ? x1 + cell : x1;
    const y2 = rot.axis === 'v' ? y1 + cell : y1;
    ctx.strokeStyle = piece.kind === 'door' ? '#34d399' : TIER_META[piece.tier].color;
    ctx.lineWidth = Math.max(1.2, cell * 0.24);
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  };

  for (const [k, p] of Object.entries(layout.hWalls)) {
    const c = parseTileKey(k);
    if (c) drawEdge('h', c[0], c[1], p);
  }
  for (const [k, p] of Object.entries(layout.vWalls)) {
    const c = parseTileKey(k);
    if (c) drawEdge('v', c[0], c[1], p);
  }

  // Chests & Runestone blips
  for (const [k, itemId] of Object.entries(layout.furniture)) {
    const coords = parseTileKey(k);
    if (!coords) continue;
    const [rr, rc] = rotateTile(coords[0], coords[1], size, rotation);
    const cx = pad + (rc + 0.5) * cell;
    const cy = pad + (rr + 0.5) * cell;
    if (itemId.startsWith('chest_')) {
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(cx - 1.6, cy - 1.6, 3.2, 3.2);
    } else if (itemId === 'totem') {
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.arc(cx, cy, 2.3, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Raid route on radar
  if (raidResult && raidResult.pathTiles.length > 0) {
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    raidResult.pathTiles.forEach(([pr, pc], idx) => {
      const [rr, rc] = rotateTile(pr, pc, size, rotation);
      const cx = pad + (rc + 0.5) * cell;
      const cy = pad + (rr + 0.5) * cell;
      if (idx === 0) ctx.moveTo(cx, cy);
      else ctx.lineTo(cx, cy);
    });
    ctx.stroke();
  }

  // Viking blip
  if (walkPos) {
    const [wrr, wrc] = rotateTile(walkPos.r, walkPos.c, size, rotation);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(pad + (wrc + 0.5) * cell, pad + (wrr + 0.5) * cell, 3.2, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();

  // Metallic Nordic bezel ring
  ctx.strokeStyle = '#4a5f74';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.arc(radius, radius, radius - 2.5, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(212, 175, 55, 0.5)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(radius, radius, radius - 5, 0, Math.PI * 2);
  ctx.stroke();
}

// ============================================================================
// Offscreen PNG Export
// ============================================================================

export function exportBaseToPngDataUrl(
  layout: BaseLayoutData,
  viewMode: ViewMode,
  rotation: CameraRotation,
  wallDisplay: WallDisplayMode,
  showGrid = false,
  timeOfDay: TimeOfDay = 'day'
): string {
  const width = 1400;
  const height = 960;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  const autoZoom =
    viewMode === 'iso'
      ? Math.min(1.35, 17.5 / layout.size)
      : Math.min(1.6, 22 / layout.size);

  renderBaseCanvas(
    ctx,
    width,
    height,
    layout,
    {
      offsetX: 0,
      offsetY: viewMode === 'iso' ? 24 : 0,
      zoom: autoZoom,
      rotation,
      viewMode,
      wallDisplay,
      showGrid,
      timeOfDay
    },
    null,
    { type: 'pan' }
  );

  const stats = calculateBaseStats(layout);
  ctx.fillStyle = 'rgba(8, 12, 22, 0.84)';
  ctx.beginPath();
  ctx.roundRect(24, 24, 440, 86, 12);
  ctx.fill();
  ctx.strokeStyle = 'rgba(212, 175, 55, 0.6)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = '#d4af37';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText(layout.name, 40, 54);
  ctx.fillStyle = '#cbd5e1';
  ctx.font = '13px monospace';
  ctx.fillText(
    `${layout.size}×${layout.size} • ${stats.wallCount} muros • ${stats.doorCount} puertas • ${stats.chestCount} cofres`,
    40,
    78
  );
  ctx.fillStyle = '#94a3b8';
  ctx.font = '12px sans-serif';
  ctx.fillText(`Frostborn Companion • ${stats.raidEstimate.defenseTierLabel}`, 40, 97);

  return canvas.toDataURL('image/png');
}
