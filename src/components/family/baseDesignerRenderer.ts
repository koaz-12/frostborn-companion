import {
  BaseLayoutData,
  BaseTool,
  CameraRotation,
  EdgePiece,
  FurnitureId,
  StructureTier,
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

export interface CameraState {
  offsetX: number;
  offsetY: number;
  zoom: number;
  rotation: CameraRotation;
  viewMode: ViewMode;
  wallDisplay: WallDisplayMode;
  showGrid?: boolean;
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

function rotateVertex(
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
  for (const tier of [1, 2, 3, 4] as StructureTier[]) {
    getStructureSprite(`./structures/floor_${tier}.png`);
    getStructureSprite(`./structures/wall_${tier}.png`);
    getStructureSprite(`./structures/wall_low_${tier}.png`);
    getStructureSprite(`./structures/door_${tier}.png`);
    getStructureSprite(`./structures/window_${tier}.png`);
  }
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
// Hand-Painted Nordic Meadow Texture & Perimeter Props
// ============================================================================

let meadowTileCanvas: HTMLCanvasElement | null = null;

function hash2D(a: number, b: number): number {
  const n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

function getMeadowTile(): HTMLCanvasElement | null {
  if (meadowTileCanvas) return meadowTileCanvas;
  if (typeof document === 'undefined') return null;

  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const g = c.getContext('2d');
  if (!g) return null;

  // Frostborn olive/mossy forest turf base
  g.fillStyle = '#3f5123';
  g.fillRect(0, 0, size, size);

  // Soft mossy patches & dirt wear
  for (let i = 0; i < 42; i++) {
    const x = hash2D(i, 1) * size;
    const y = hash2D(i, 2) * size;
    const rx = 14 + hash2D(i, 3) * 28;
    const ry = 8 + hash2D(i, 4) * 14;
    const palette = ['#485c29', '#37481d', '#4f642e', '#4b4b32'];
    g.fillStyle = palette[i % palette.length];
    g.globalAlpha = 0.45;
    for (const ox of [-size, 0, size]) {
      for (const oy of [-size, 0, size]) {
        g.beginPath();
        g.ellipse(x + ox, y + oy, rx, ry, 0.2, 0, Math.PI * 2);
        g.fill();
      }
    }
  }
  g.globalAlpha = 1;

  // Tiny Frostborn grass blades
  g.strokeStyle = '#5f7736';
  g.lineWidth = 1.1;
  for (let i = 0; i < 85; i++) {
    const x = hash2D(i + 50, 7) * size;
    const y = hash2D(i + 50, 9) * size;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x - 2, y - 4);
    g.moveTo(x + 2, y);
    g.lineTo(x + 4, y - 3.5);
    g.stroke();
  }

  // Tiny northern wildflowers & pebbles
  for (let i = 0; i < 20; i++) {
    const x = hash2D(i + 150, 11) * size;
    const y = hash2D(i + 150, 13) * size;
    g.fillStyle = i % 3 === 0 ? '#d8c25a' : i % 3 === 1 ? '#9d8ec9' : '#6c7268';
    g.beginPath();
    g.arc(x, y, i % 3 === 2 ? 1.8 : 1.4, 0, Math.PI * 2);
    g.fill();
  }

  meadowTileCanvas = c;
  return c;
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
      const inEntrancePath = r >= size && Math.abs(c - size / 2) < 1.8;
      if (insideGrid || inEntrancePath) continue;

      const h = hash2D(r + 17, c + 31);
      if (h > 0.7) {
        props.push({
          kind: h > 0.79 ? 'tree' : 'rock',
          vr: r + 0.5 + (hash2D(r, c) - 0.5) * 0.35,
          vc: c + 0.5 + (hash2D(c, r) - 0.5) * 0.35,
          scale: 0.85 + hash2D(r * 2, c * 3) * 0.5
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

  // Vector fallback while loading / Node environment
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
  originX: number,
  originY: number,
  tileW: number,
  tileH: number,
  zoom: number,
  isGhost = false,
  ghostFill = 'rgba(52, 211, 153, 0.55)'
) {
  let spriteSrc = TIER_META[piece.tier].wallSprite;
  if (piece.kind === 'door') spriteSrc = TIER_META[piece.tier].doorSprite;
  else if (piece.kind === 'window') spriteSrc = TIER_META[piece.tier].windowSprite;
  else if (wallDisplay === 'low') spriteSrc = `./structures/wall_low_${piece.tier}.png`;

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

  // Soft cast shadow on ground
  ctx.save();
  ctx.strokeStyle = isGhost ? ghostFill : 'rgba(0, 0, 0, 0.28)';
  ctx.lineWidth = (isGhost ? 6 : 7) * zoom;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(ax, ay + 2 * zoom);
  ctx.lineTo(bx, by + 2 * zoom);
  ctx.stroke();
  ctx.restore();

  if (sprite) {
    const ws = (tileW / 2) / 128;
    const dw = 160 * ws;
    const dh = 192 * ws;

    ctx.save();
    if (isGhost) ctx.globalAlpha = 0.68;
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

  // Crisp fallback vector wall while sprite downloads
  const wallH = (wallDisplay === 'low' ? 12 : 34) * zoom;
  ctx.save();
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
  isGhost = false
) {
  const def = FURNITURE_BY_ID[itemId];
  if (!def) return;
  const [cx, cy] = isoToScreen(rr + 0.5, rc + 0.5, originX, originY, tileW, tileH);

  // Ambient lighting halo for fire & runic objects (Frostborn atmosphere)
  if (!isGhost) {
    const isFire =
      itemId === 'campfire' ||
      itemId === 'smelter' ||
      itemId === 'advanced_smelter' ||
      itemId === 'cooking_pot' ||
      itemId === 'fire_trap';
    const isArcane = itemId === 'totem' || itemId === 'bear_trap';

    if (isFire || isArcane) {
      const radius = (itemId === 'advanced_smelter' ? 42 : 34) * zoom;
      const glow = ctx.createRadialGradient(cx, cy - 4 * zoom, 2 * zoom, cx, cy, radius);
      glow.addColorStop(0, isFire ? 'rgba(255, 145, 48, 0.34)' : 'rgba(56, 189, 248, 0.32)');
      glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.ellipse(cx, cy, radius, radius * 0.6, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Contact shadow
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
    return;
  }

  // Fallback marker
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

function drawIsoPineTree(
  ctx: CanvasRenderingContext2D,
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
  const s = scale * zoom;
  // Ground cast shadow (NW light)
  ctx.fillStyle = 'rgba(0, 0, 0, 0.32)';
  ctx.beginPath();
  ctx.ellipse(x + 7 * s, y + 3 * s, 20 * s, 9.5 * s, 0.15, 0, Math.PI * 2);
  ctx.fill();

  // Cel-shaded trunk
  ctx.fillStyle = '#53351d';
  ctx.strokeStyle = '#14110e';
  ctx.lineWidth = Math.max(1, 1.3 * s);
  ctx.beginPath();
  ctx.rect(x - 3 * s, y - 12 * s, 6 * s, 13 * s);
  ctx.fill();
  ctx.stroke();

  // Jagged Nordic pine tiers with ink outline
  const layers = [
    { baseY: y - 8 * s, h: 19 * s, w: 18 * s, lit: '#2f5a27', shade: '#1e3c19' },
    { baseY: y - 18 * s, h: 18 * s, w: 14 * s, lit: '#396b2e', shade: '#24471d' },
    { baseY: y - 27 * s, h: 16 * s, w: 10 * s, lit: '#467d37', shade: '#2d5524' }
  ];
  for (const l of layers) {
    ctx.beginPath();
    ctx.moveTo(x, l.baseY - l.h);
    ctx.lineTo(x + l.w, l.baseY);
    ctx.lineTo(x + l.w * 0.45, l.baseY - l.h * 0.12);
    ctx.lineTo(x, l.baseY + l.h * 0.08);
    ctx.lineTo(x - l.w * 0.45, l.baseY - l.h * 0.12);
    ctx.lineTo(x - l.w, l.baseY);
    ctx.closePath();
    ctx.fillStyle = l.lit;
    ctx.fill();
    // Shaded right half
    ctx.beginPath();
    ctx.moveTo(x, l.baseY - l.h);
    ctx.lineTo(x + l.w, l.baseY);
    ctx.lineTo(x + l.w * 0.45, l.baseY - l.h * 0.12);
    ctx.lineTo(x, l.baseY + l.h * 0.08);
    ctx.closePath();
    ctx.fillStyle = l.shade;
    ctx.fill();
    // Outline
    ctx.beginPath();
    ctx.moveTo(x, l.baseY - l.h);
    ctx.lineTo(x + l.w, l.baseY);
    ctx.lineTo(x, l.baseY + l.h * 0.08);
    ctx.lineTo(x - l.w, l.baseY);
    ctx.closePath();
    ctx.strokeStyle = '#131710';
    ctx.lineWidth = Math.max(1, 1.3 * s);
    ctx.stroke();
  }
}

function drawIsoRock(
  ctx: CanvasRenderingContext2D,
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
  const s = scale * zoom;
  ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
  ctx.beginPath();
  ctx.ellipse(x + 2 * s, y + 2 * s, 13 * s, 6.5 * s, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(x - 10 * s, y);
  ctx.lineTo(x - 5 * s, y - 11 * s);
  ctx.lineTo(x + 6 * s, y - 9 * s);
  ctx.lineTo(x + 11 * s, y + 1 * s);
  ctx.closePath();
  ctx.fillStyle = '#5c646d';
  ctx.fill();
  ctx.strokeStyle = '#181a1d';
  ctx.lineWidth = Math.max(1, 1.2 * s);
  ctx.stroke();

  ctx.fillStyle = '#828b96';
  ctx.beginPath();
  ctx.moveTo(x - 5 * s, y - 11 * s);
  ctx.lineTo(x + 5 * s, y - 9 * s);
  ctx.lineTo(x, y - 2 * s);
  ctx.lineTo(x - 9 * s, y - 1 * s);
  ctx.closePath();
  ctx.fill();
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
  activeTool: BaseTool
) {
  const { size, preset } = layout;
  const showGrid = camera.showGrid !== false;
  const { originX, originY, tileW, tileH, cell2D } = getGridOrigin(width, height, size, camera);

  // 1. Nordic Meadow Grass Backdrop
  const meadow = getMeadowTile();
  if (meadow) {
    const pattern = ctx.createPattern(meadow, 'repeat');
    if (pattern) {
      ctx.save();
      ctx.translate(originX % 256, originY % 256);
      ctx.fillStyle = pattern;
      ctx.fillRect(-256, -256, width + 512, height + 512);
      ctx.restore();
    } else {
      ctx.fillStyle = '#3f5123';
      ctx.fillRect(0, 0, width, height);
    }
  } else {
    ctx.fillStyle = '#3f5123';
    ctx.fillRect(0, 0, width, height);
  }

  // Soft atmospheric forest vignette around outer edges
  const vig = ctx.createRadialGradient(
    width * 0.5,
    height * 0.5,
    Math.min(width, height) * 0.28,
    width * 0.5,
    height * 0.5,
    Math.max(width, height) * 0.78
  );
  vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
  vig.addColorStop(1, 'rgba(10, 18, 10, 0.62)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, width, height);

  if (camera.viewMode === '2d') {
    render2DView(ctx, layout, camera, originX, originY, cell2D, hoverTarget, activeTool, showGrid);
    return;
  }

  // 2. Dirt Road & Stepping Stones Leading into Camp
  const pad = 4.2;
  const roadMid = size / 2;
  const [r1x, r1y] = isoToScreen(size, roadMid - 1, originX, originY, tileW, tileH);
  const [r2x, r2y] = isoToScreen(size, roadMid + 1, originX, originY, tileW, tileH);
  const [r3x, r3y] = isoToScreen(size + pad, roadMid + 1.25, originX, originY, tileW, tileH);
  const [r4x, r4y] = isoToScreen(size + pad, roadMid - 1.25, originX, originY, tileW, tileH);
  ctx.beginPath();
  ctx.moveTo(r1x, r1y);
  ctx.lineTo(r2x, r2y);
  ctx.lineTo(r3x, r3y);
  ctx.lineTo(r4x, r4y);
  ctx.closePath();
  ctx.fillStyle = 'rgba(84, 71, 52, 0.85)';
  ctx.fill();

  // 3. Plot Grid & Structural Floors
  for (let rr = 0; rr < size; rr++) {
    for (let rc = 0; rc < size; rc++) {
      const [r, c] = unrotateTile(rr, rc, size, camera.rotation);
      const floorTier = layout.floors[`${r},${c}`];
      const isCentralRoad = preset === 'family_4' && (r === 12 || r === 13 || c === 12 || c === 13);

      if (floorTier) {
        drawIsoFloorTile(ctx, rr, rc, r, c, floorTier, originX, originY, tileW, tileH);
      } else {
        if (isCentralRoad) {
          drawDiamond(ctx, rr, rc, originX, originY, tileW, tileH);
          ctx.fillStyle = 'rgba(86, 76, 58, 0.65)';
          ctx.fill();
        }
        if (showGrid) {
          drawDiamond(ctx, rr, rc, originX, originY, tileW, tileH);
          ctx.strokeStyle = 'rgba(225, 245, 200, 0.14)';
          ctx.lineWidth = 0.7;
          ctx.stroke();
        }
      }
    }
  }

  // Outer buildable border highlight (only when grid is visible)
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

  // 4. Depth-Sorted Pass: Forest Props + Walls/Doors/Windows + Furniture + Ghost Hover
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
        prop.kind === 'tree'
          ? drawIsoPineTree(ctx, prop.vr, prop.vc, prop.scale, originX, originY, tileW, tileH, camera.zoom)
          : drawIsoRock(ctx, prop.vr, prop.vc, prop.scale, originX, originY, tileW, tileH, camera.zoom)
    });
  }

  for (const [k, piece] of Object.entries(layout.hWalls)) {
    const coords = parseTileKey(k);
    if (!coords) continue;
    const rot = rotateEdge('h', coords[0], coords[1], size, camera.rotation);
    const depth = rot.axis === 'h' ? rot.r + rot.c + 0.5 : rot.r + 0.5 + rot.c;
    drawList.push({
      depth,
      subOrder: 1,
      draw: () =>
        drawIsoWallSprite(ctx, rot.axis, rot.r, rot.c, piece, camera.wallDisplay, originX, originY, tileW, tileH, camera.zoom)
    });
  }

  for (const [k, piece] of Object.entries(layout.vWalls)) {
    const coords = parseTileKey(k);
    if (!coords) continue;
    const rot = rotateEdge('v', coords[0], coords[1], size, camera.rotation);
    const depth = rot.axis === 'h' ? rot.r + rot.c + 0.5 : rot.r + 0.5 + rot.c;
    drawList.push({
      depth,
      subOrder: 1,
      draw: () =>
        drawIsoWallSprite(ctx, rot.axis, rot.r, rot.c, piece, camera.wallDisplay, originX, originY, tileW, tileH, camera.zoom)
    });
  }

  const rotFlip = camera.rotation === 1 || camera.rotation === 3;
  for (const [k, itemId] of Object.entries(layout.furniture)) {
    const coords = parseTileKey(k);
    if (!coords) continue;
    const [rr, rc] = rotateTile(coords[0], coords[1], size, camera.rotation);
    const userFlip = Boolean(layout.furnitureFlip?.[k]);
    const flipped = userFlip !== rotFlip;
    drawList.push({
      depth: rr + rc + 1.0,
      subOrder: 2,
      draw: () =>
        drawIsoFurniture(ctx, itemId, rr, rc, flipped, originX, originY, tileW, tileH, camera.zoom)
    });
  }

  // Hover Hologram Preview
  if (hoverTarget && activeTool.type !== 'pan') {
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
  showGrid: boolean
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

  // Furniture miniature sprites in 2D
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
      ctx.strokeStyle = 'rgba(0,0,0,0.65)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }

  if (hoverTarget && activeTool.type !== 'pan') {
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
      draw2DEdge(rot.axis, rot.r, rot.c, { kind: 'wall', tier: 4 }, hlColor);
    }
  }
}

// ============================================================================
// Offscreen PNG Export
// ============================================================================

export function exportBaseToPngDataUrl(
  layout: BaseLayoutData,
  viewMode: ViewMode,
  rotation: CameraRotation,
  wallDisplay: WallDisplayMode,
  showGrid = false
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
      showGrid
    },
    null,
    { type: 'pan' }
  );

  // Title & stats watermark card
  const stats = calculateBaseStats(layout);
  ctx.fillStyle = 'rgba(8, 12, 22, 0.84)';
  ctx.beginPath();
  ctx.roundRect(24, 24, 430, 86, 12);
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
