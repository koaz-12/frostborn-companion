import {
  BaseLayoutData,
  BaseTool,
  CameraRotation,
  EdgePiece,
  FurnitureId,
  ViewMode,
  WallDisplayMode
} from '../../types/baseDesigner';
import {
  calculateBaseStats,
  FURNITURE_BY_ID,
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
// Geometry Projection & Hit Testing
// ============================================================================

const BASE_ISO_TILE_W = 52;
const BASE_ISO_TILE_H = 26;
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
// Environment & Deterministic Props
// ============================================================================

interface EnvProp {
  kind: 'tree' | 'rock';
  vr: number;
  vc: number;
  scale: number;
  variant: number;
}

function hash2D(a: number, b: number): number {
  const n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

function getPerimeterProps(size: number): EnvProp[] {
  const props: EnvProp[] = [];
  const margin = 3;
  for (let r = -margin; r < size + margin; r++) {
    for (let c = -margin; c < size + margin; c++) {
      // Leave buildable grid & South entrance path clear
      const insideGrid = r >= -0.2 && r < size + 0.2 && c >= -0.2 && c < size + 0.2;
      const inEntrancePath = r >= size && Math.abs(c - size / 2) < 1.6;
      if (insideGrid || inEntrancePath) continue;

      const h = hash2D(r + 17, c + 31);
      if (h > 0.72) {
        props.push({
          kind: h > 0.8 ? 'tree' : 'rock',
          vr: r + 0.5 + (hash2D(r, c) - 0.5) * 0.35,
          vc: c + 0.5 + (hash2D(c, r) - 0.5) * 0.35,
          scale: 0.78 + hash2D(r * 2, c * 3) * 0.45,
          variant: Math.floor(h * 10) % 3
        });
      }
    }
  }
  return props;
}

// ============================================================================
// Isometric Drawing Primitives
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

function drawIsoBox(
  ctx: CanvasRenderingContext2D,
  vr1: number,
  vc1: number,
  vr2: number,
  vc2: number,
  heightPx: number,
  topColor: string,
  leftColor: string,
  rightColor: string,
  originX: number,
  originY: number,
  tileW: number,
  tileH: number,
  strokeColor?: string,
  baseElevationPx = 0
) {
  const [tx, ty0] = isoToScreen(vr1, vc1, originX, originY, tileW, tileH);
  const [rx, ry0] = isoToScreen(vr1, vc2, originX, originY, tileW, tileH);
  const [bx, by0] = isoToScreen(vr2, vc2, originX, originY, tileW, tileH);
  const [lx, ly0] = isoToScreen(vr2, vc1, originX, originY, tileW, tileH);

  const ty = ty0 - baseElevationPx;
  const ry = ry0 - baseElevationPx;
  const by = by0 - baseElevationPx;
  const ly = ly0 - baseElevationPx;

  // Left face (SW)
  ctx.beginPath();
  ctx.moveTo(lx, ly - heightPx);
  ctx.lineTo(bx, by - heightPx);
  ctx.lineTo(bx, by);
  ctx.lineTo(lx, ly);
  ctx.closePath();
  ctx.fillStyle = leftColor;
  ctx.fill();
  if (strokeColor) {
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = 0.8;
    ctx.stroke();
  }

  // Right face (SE)
  ctx.beginPath();
  ctx.moveTo(bx, by - heightPx);
  ctx.lineTo(rx, ry - heightPx);
  ctx.lineTo(rx, ry);
  ctx.lineTo(bx, by);
  ctx.closePath();
  ctx.fillStyle = rightColor;
  ctx.fill();
  if (strokeColor) {
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = 0.8;
    ctx.stroke();
  }

  // Top face
  ctx.beginPath();
  ctx.moveTo(tx, ty - heightPx);
  ctx.lineTo(rx, ry - heightPx);
  ctx.lineTo(bx, by - heightPx);
  ctx.lineTo(lx, ly - heightPx);
  ctx.closePath();
  ctx.fillStyle = topColor;
  ctx.fill();
  if (strokeColor) {
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = 0.8;
    ctx.stroke();
  }
}

function drawIsoWallSegment(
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
  ghostColor = 'rgba(52, 211, 153, 0.55)'
) {
  const tierMeta = TIER_META[piece.tier];
  const fullH = (wallDisplay === 'low' ? 12 : 34) * zoom;
  const thick = 0.14;

  const vr1 = axis === 'h' ? rr - thick / 2 : rr;
  const vc1 = axis === 'v' ? rc - thick / 2 : rc;
  const vr2 = axis === 'h' ? rr + thick / 2 : rr + 1;
  const vc2 = axis === 'v' ? rc + thick / 2 : rc + 1;

  if (isGhost) {
    drawIsoBox(
      ctx,
      vr1,
      vc1,
      vr2,
      vc2,
      fullH,
      ghostColor,
      ghostColor,
      ghostColor,
      originX,
      originY,
      tileW,
      tileH,
      'rgba(255,255,255,0.8)'
    );
    return;
  }

  if (piece.kind === 'wall') {
    drawIsoBox(
      ctx,
      vr1,
      vc1,
      vr2,
      vc2,
      fullH,
      tierMeta.wallTop,
      tierMeta.wallFront,
      tierMeta.wallSide,
      originX,
      originY,
      tileW,
      tileH,
      'rgba(0,0,0,0.45)'
    );

    // Tier visual detailing on wall face
    const [p1x, p1y] = isoToScreen(axis === 'h' ? vr2 : rr, axis === 'h' ? rc : vc2, originX, originY, tileW, tileH);
    const [p2x, p2y] = isoToScreen(axis === 'h' ? vr2 : rr + 1, axis === 'h' ? rc + 1 : vc2, originX, originY, tileW, tileH);

    ctx.save();
    if (piece.tier === 1) {
      // Palisade log vertical lines + horizontal rope band
      ctx.strokeStyle = 'rgba(40,22,8,0.6)';
      ctx.lineWidth = Math.max(1, zoom * 1.1);
      for (let t = 0.2; t <= 0.85; t += 0.2) {
        const lx = p1x + (p2x - p1x) * t;
        const ly = p1y + (p2y - p1y) * t;
        ctx.beginPath();
        ctx.moveTo(lx, ly);
        ctx.lineTo(lx, ly - fullH);
        ctx.stroke();
      }
      ctx.strokeStyle = '#d6b37c';
      ctx.beginPath();
      ctx.moveTo(p1x, p1y - fullH * 0.55);
      ctx.lineTo(p2x, p2y - fullH * 0.55);
      ctx.stroke();
    } else if (piece.tier === 2) {
      // Horizontal plank lines + dark cross-beam
      ctx.strokeStyle = 'rgba(35,20,8,0.55)';
      ctx.lineWidth = Math.max(1, zoom);
      [0.33, 0.66].forEach((hRatio) => {
        ctx.beginPath();
        ctx.moveTo(p1x, p1y - fullH * hRatio);
        ctx.lineTo(p2x, p2y - fullH * hRatio);
        ctx.stroke();
      });
    } else if (piece.tier === 3) {
      // Nordic stone block seams
      ctx.strokeStyle = 'rgba(20,25,35,0.55)';
      ctx.lineWidth = Math.max(1, zoom * 0.95);
      ctx.beginPath();
      ctx.moveTo(p1x, p1y - fullH * 0.5);
      ctx.lineTo(p2x, p2y - fullH * 0.5);
      const mx = (p1x + p2x) / 2;
      const my = (p1y + p2y) / 2;
      ctx.moveTo(mx, my);
      ctx.lineTo(mx, my - fullH * 0.5);
      ctx.stroke();
    } else if (piece.tier === 4) {
      // Iron rivets + metallic highlight trim
      ctx.strokeStyle = 'rgba(147, 197, 253, 0.35)';
      ctx.lineWidth = Math.max(1, zoom * 1.1);
      ctx.beginPath();
      ctx.moveTo(p1x, p1y - fullH * 0.88);
      ctx.lineTo(p2x, p2y - fullH * 0.88);
      ctx.stroke();
      ctx.fillStyle = '#94a3b8';
      [0.2, 0.5, 0.8].forEach((t) => {
        const rx = p1x + (p2x - p1x) * t;
        const ry = p1y + (p2y - p1y) * t - fullH * 0.5;
        ctx.beginPath();
        ctx.arc(rx, ry, Math.max(1, 1.3 * zoom), 0, Math.PI * 2);
        ctx.fill();
      });
    }
    ctx.restore();
    return;
  }

  if (piece.kind === 'door') {
    // Left pillar, right pillar, recessed dark doorway + lintel
    const pLen = 0.22;
    const doorLeft = axis === 'h' ? [vr1, vc1, vr2, vc1 + pLen] : [vr1, vc1, vr1 + pLen, vc2];
    const doorRight = axis === 'h' ? [vr1, vc2 - pLen, vr2, vc2] : [vr2 - pLen, vc1, vr2, vc2];
    const doorMid = axis === 'h' ? [vr1 + 0.02, vc1 + pLen, vr2 - 0.02, vc2 - pLen] : [vr1 + pLen, vc1 + 0.02, vr2 - pLen, vc2 - 0.02];

    // Wooden/metal door leaf slightly recessed
    drawIsoBox(
      ctx,
      doorMid[0],
      doorMid[1],
      doorMid[2],
      doorMid[3],
      fullH * 0.78,
      '#4a321f',
      '#3a2515',
      '#2a1a0e',
      originX,
      originY,
      tileW,
      tileH,
      'rgba(0,0,0,0.4)'
    );
    // Pillars
    drawIsoBox(
      ctx,
      doorLeft[0],
      doorLeft[1],
      doorLeft[2],
      doorLeft[3],
      fullH,
      tierMeta.wallTop,
      tierMeta.wallFront,
      tierMeta.wallSide,
      originX,
      originY,
      tileW,
      tileH,
      'rgba(0,0,0,0.45)'
    );
    drawIsoBox(
      ctx,
      doorRight[0],
      doorRight[1],
      doorRight[2],
      doorRight[3],
      fullH,
      tierMeta.wallTop,
      tierMeta.wallFront,
      tierMeta.wallSide,
      originX,
      originY,
      tileW,
      tileH,
      'rgba(0,0,0,0.45)'
    );
    // Lintel bar on top
    drawIsoBox(
      ctx,
      vr1,
      vc1,
      vr2,
      vc2,
      fullH * 0.22,
      tierMeta.wallTop,
      tierMeta.wallFront,
      tierMeta.wallSide,
      originX,
      originY,
      tileW,
      tileH,
      'rgba(0,0,0,0.45)',
      fullH * 0.78
    );
    // Gold/iron door handle dot
    const [hx, hy] = isoToScreen(
      axis === 'h' ? vr2 : rr + 0.62,
      axis === 'h' ? rc + 0.62 : vc2,
      originX,
      originY,
      tileW,
      tileH
    );
    ctx.fillStyle = piece.tier >= 3 ? '#e2e8f0' : '#d4af37';
    ctx.beginPath();
    ctx.arc(hx, hy - fullH * 0.36, Math.max(1.3, 1.8 * zoom), 0, Math.PI * 2);
    ctx.fill();
    return;
  }

  // Window: low wall sill + side pillars + top lintel + bars
  drawIsoBox(
    ctx,
    vr1,
    vc1,
    vr2,
    vc2,
    fullH * 0.36,
    tierMeta.wallTop,
    tierMeta.wallFront,
    tierMeta.wallSide,
    originX,
    originY,
    tileW,
    tileH,
    'rgba(0,0,0,0.45)'
  );
  const pLen = 0.22;
  const wLeft = axis === 'h' ? [vr1, vc1, vr2, vc1 + pLen] : [vr1, vc1, vr1 + pLen, vc2];
  const wRight = axis === 'h' ? [vr1, vc2 - pLen, vr2, vc2] : [vr2 - pLen, vc1, vr2, vc2];
  drawIsoBox(ctx, wLeft[0], wLeft[1], wLeft[2], wLeft[3], fullH * 0.64, tierMeta.wallTop, tierMeta.wallFront, tierMeta.wallSide, originX, originY, tileW, tileH, 'rgba(0,0,0,0.45)', fullH * 0.36);
  drawIsoBox(ctx, wRight[0], wRight[1], wRight[2], wRight[3], fullH * 0.64, tierMeta.wallTop, tierMeta.wallFront, tierMeta.wallSide, originX, originY, tileW, tileH, 'rgba(0,0,0,0.45)', fullH * 0.36);
  drawIsoBox(ctx, vr1, vc1, vr2, vc2, fullH * 0.2, tierMeta.wallTop, tierMeta.wallFront, tierMeta.wallSide, originX, originY, tileW, tileH, 'rgba(0,0,0,0.45)', fullH * 0.8);
}

function drawIsoFurniture(
  ctx: CanvasRenderingContext2D,
  itemId: FurnitureId,
  rr: number,
  rc: number,
  originX: number,
  originY: number,
  tileW: number,
  tileH: number,
  zoom: number,
  isGhost = false
) {
  const def = FURNITURE_BY_ID[itemId];
  const [cx, cy] = isoToScreen(rr + 0.5, rc + 0.5, originX, originY, tileW, tileH);

  // Soft contact shadow
  if (!isGhost) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.34)';
    ctx.beginPath();
    ctx.ellipse(cx, cy + 1 * zoom, 15 * zoom, 7.5 * zoom, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.save();
    ctx.globalAlpha = 0.6;
  }

  if (itemId.startsWith('chest_')) {
    const bodyColors: Record<string, [string, string, string]> = {
      chest_small: ['#a86f3c', '#7c4d25', '#5c3618'],
      chest_medium: ['#2e856e', '#1e604f', '#144438'],
      chest_large: ['#3b82f6', '#1d4ed8', '#1e3a8a'],
      chest_vault: ['#7c3aed', '#4c1d95', '#311068']
    };
    const [top, left, right] = bodyColors[itemId] || bodyColors.chest_small;
    const h = (itemId === 'chest_vault' ? 18 : itemId === 'chest_large' ? 16 : 13) * zoom;
    drawIsoBox(ctx, rr + 0.22, rc + 0.18, rr + 0.78, rc + 0.82, h, top, left, right, originX, originY, tileW, tileH, 'rgba(0,0,0,0.5)');
    // Gold/iron clasp
    ctx.fillStyle = itemId === 'chest_vault' ? '#fbbf24' : '#e2e8f0';
    ctx.fillRect(cx - 2 * zoom, cy - h * 0.45, 4 * zoom, 4 * zoom);
  } else if (itemId === 'smelter' || itemId === 'advanced_smelter') {
    const isAdv = itemId === 'advanced_smelter';
    drawIsoBox(
      ctx,
      rr + 0.18,
      rc + 0.18,
      rr + 0.82,
      rc + 0.82,
      20 * zoom,
      isAdv ? '#475569' : '#78716c',
      isAdv ? '#334155' : '#57534e',
      isAdv ? '#1e293b' : '#44403c',
      originX,
      originY,
      tileW,
      tileH,
      'rgba(0,0,0,0.5)'
    );
    // Chimney top
    drawIsoBox(
      ctx,
      rr + 0.34,
      rc + 0.34,
      rr + 0.66,
      rc + 0.66,
      10 * zoom,
      '#1c1917',
      '#334155',
      '#1e293b',
      originX,
      originY,
      tileW,
      tileH,
      undefined,
      20 * zoom
    );
    // Glowing forge mouth
    ctx.fillStyle = isAdv ? '#38bdf8' : '#fb923c';
    ctx.beginPath();
    ctx.arc(cx + 3 * zoom, cy - 6 * zoom, 3.6 * zoom, 0, Math.PI * 2);
    ctx.fill();
  } else if (itemId === 'campfire') {
    // Stone ring + glowing flame
    ctx.fillStyle = '#57534e';
    ctx.beginPath();
    ctx.ellipse(cx, cy, 11 * zoom, 6 * zoom, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f97316';
    ctx.beginPath();
    ctx.moveTo(cx - 5 * zoom, cy);
    ctx.lineTo(cx, cy - 13 * zoom);
    ctx.lineTo(cx + 5 * zoom, cy);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.moveTo(cx - 2.5 * zoom, cy);
    ctx.lineTo(cx, cy - 8 * zoom);
    ctx.lineTo(cx + 2.5 * zoom, cy);
    ctx.closePath();
    ctx.fill();
  } else if (itemId === 'spikes') {
    ctx.strokeStyle = '#a16207';
    ctx.lineWidth = Math.max(1.5, 2.3 * zoom);
    const offsets = [
      [-6, -2],
      [0, -4],
      [6, -2],
      [-3, 2],
      [4, 2]
    ];
    for (const [ox, oy] of offsets) {
      ctx.beginPath();
      ctx.moveTo(cx + ox * zoom, cy + oy * zoom);
      ctx.lineTo(cx + (ox + 1.5) * zoom, cy + (oy - 13) * zoom);
      ctx.stroke();
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(cx + (ox + 0.5) * zoom, cy + (oy - 14) * zoom, 2 * zoom, 2 * zoom);
    }
  } else if (itemId === 'bear_trap') {
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = Math.max(1.5, 2 * zoom);
    ctx.fillStyle = '#334155';
    ctx.beginPath();
    ctx.ellipse(cx, cy, 11 * zoom, 5.5 * zoom, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(cx, cy, 2.2 * zoom, 0, Math.PI * 2);
    ctx.fill();
  } else if (itemId === 'well') {
    drawIsoBox(ctx, rr + 0.22, rc + 0.22, rr + 0.78, rc + 0.78, 10 * zoom, '#0284c7', '#64748b', '#475569', originX, originY, tileW, tileH, 'rgba(0,0,0,0.45)');
    drawIsoBox(ctx, rr + 0.24, rc + 0.24, rr + 0.76, rc + 0.76, 5 * zoom, '#854d0e', '#713f12', '#522e0d', originX, originY, tileW, tileH, undefined, 20 * zoom);
  } else if (itemId === 'totem') {
    drawIsoBox(ctx, rr + 0.3, rc + 0.3, rr + 0.7, rc + 0.7, 24 * zoom, '#eab308', '#475569', '#334155', originX, originY, tileW, tileH, 'rgba(0,0,0,0.5)');
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.arc(cx, cy - 16 * zoom, 3 * zoom, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Workbenches / bed / tanning_rack / loom / alchemy_table
    const h = (itemId === 'bed' ? 8 : 14) * zoom;
    drawIsoBox(
      ctx,
      rr + 0.16,
      rc + 0.16,
      rr + 0.84,
      rc + 0.84,
      h,
      def.accentColor,
      '#6b4423',
      '#4f3016',
      originX,
      originY,
      tileW,
      tileH,
      'rgba(0,0,0,0.5)'
    );
    if (itemId === 'alchemy_table') {
      ctx.fillStyle = '#c084fc';
      ctx.beginPath();
      ctx.arc(cx - 3 * zoom, cy - h - 2 * zoom, 2.3 * zoom, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#34d399';
      ctx.beginPath();
      ctx.arc(cx + 3 * zoom, cy - h - 1 * zoom, 2 * zoom, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  if (isGhost) {
    ctx.restore();
  }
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
  // Shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.32)';
  ctx.beginPath();
  ctx.ellipse(x + 4 * s, y + 2 * s, 16 * s, 8 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  // Trunk
  ctx.fillStyle = '#4a2e19';
  ctx.fillRect(x - 2.5 * s, y - 10 * s, 5 * s, 11 * s);
  // 3 Pine foliage tiers
  const layers = [
    { baseY: y - 7 * s, h: 17 * s, w: 15 * s, color: '#1b3b24' },
    { baseY: y - 16 * s, h: 16 * s, w: 12 * s, color: '#224a2c' },
    { baseY: y - 24 * s, h: 14 * s, w: 8.5 * s, color: '#2b5b36' }
  ];
  for (const l of layers) {
    ctx.fillStyle = l.color;
    ctx.beginPath();
    ctx.moveTo(x, l.baseY - l.h);
    ctx.lineTo(x + l.w, l.baseY);
    ctx.lineTo(x - l.w, l.baseY);
    ctx.closePath();
    ctx.fill();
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
  ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
  ctx.beginPath();
  ctx.ellipse(x, y + 2 * s, 11 * s, 5.5 * s, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#4b5563';
  ctx.beginPath();
  ctx.moveTo(x - 9 * s, y);
  ctx.lineTo(x - 4 * s, y - 10 * s);
  ctx.lineTo(x + 5 * s, y - 8 * s);
  ctx.lineTo(x + 9 * s, y + 1 * s);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#6b7280';
  ctx.beginPath();
  ctx.moveTo(x - 4 * s, y - 10 * s);
  ctx.lineTo(x + 5 * s, y - 8 * s);
  ctx.lineTo(x + 1 * s, y - 2 * s);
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
  const { originX, originY, tileW, tileH, cell2D } = getGridOrigin(width, height, size, camera);

  // 1. Forest backdrop
  const bgGrad = ctx.createRadialGradient(
    width * 0.5,
    height * 0.45,
    40,
    width * 0.5,
    height * 0.5,
    Math.max(width, height) * 0.85
  );
  bgGrad.addColorStop(0, '#1f3121');
  bgGrad.addColorStop(1, '#0d1610');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  if (camera.viewMode === '2d') {
    render2DView(ctx, layout, camera, originX, originY, cell2D, hoverTarget, activeTool);
    return;
  }

  // 2. Isometric Ground & Entrance Road
  const pad = 3.2;
  const [gTopX, gTopY] = isoToScreen(-pad, -pad, originX, originY, tileW, tileH);
  const [gRightX, gRightY] = isoToScreen(-pad, size + pad, originX, originY, tileW, tileH);
  const [gBotX, gBotY] = isoToScreen(size + pad, size + pad, originX, originY, tileW, tileH);
  const [gLeftX, gLeftY] = isoToScreen(size + pad, -pad, originX, originY, tileW, tileH);
  ctx.beginPath();
  ctx.moveTo(gTopX, gTopY);
  ctx.lineTo(gRightX, gRightY);
  ctx.lineTo(gBotX, gBotY);
  ctx.lineTo(gLeftX, gLeftY);
  ctx.closePath();
  ctx.fillStyle = '#203320';
  ctx.fill();

  // Dirt path leading to camp gate
  const roadMid = size / 2;
  const [r1x, r1y] = isoToScreen(size, roadMid - 1, originX, originY, tileW, tileH);
  const [r2x, r2y] = isoToScreen(size, roadMid + 1, originX, originY, tileW, tileH);
  const [r3x, r3y] = isoToScreen(size + pad, roadMid + 1.2, originX, originY, tileW, tileH);
  const [r4x, r4y] = isoToScreen(size + pad, roadMid - 1.2, originX, originY, tileW, tileH);
  ctx.beginPath();
  ctx.moveTo(r1x, r1y);
  ctx.lineTo(r2x, r2y);
  ctx.lineTo(r3x, r3y);
  ctx.lineTo(r4x, r4y);
  ctx.closePath();
  ctx.fillStyle = '#4a3b2a';
  ctx.fill();

  // 3. Buildable Base Grid Tiles + Floors
  for (let rr = 0; rr < size; rr++) {
    for (let rc = 0; rc < size; rc++) {
      const [r, c] = unrotateTile(rr, rc, size, camera.rotation);
      const floorTier = layout.floors[`${r},${c}`];
      const isCentralRoad = preset === 'family_4' && (r === 12 || r === 13 || c === 12 || c === 13);

      drawDiamond(ctx, rr, rc, originX, originY, tileW, tileH);
      if (floorTier) {
        const meta = TIER_META[floorTier];
        ctx.fillStyle = (r + c) % 2 === 0 ? meta.floorLight : meta.floorDark;
        ctx.fill();
        ctx.strokeStyle = 'rgba(0,0,0,0.28)';
        ctx.lineWidth = 0.8;
        ctx.stroke();
      } else {
        const grassShade = isCentralRoad
          ? '#324230'
          : (rr + rc) % 2 === 0
            ? 'rgba(38, 61, 38, 0.72)'
            : 'rgba(31, 51, 32, 0.72)';
        ctx.fillStyle = grassShade;
        ctx.fill();
        ctx.strokeStyle = 'rgba(212, 235, 195, 0.1)';
        ctx.lineWidth = 0.6;
        ctx.stroke();
      }
    }
  }

  // Outer buildable plot border highlight
  const [b1x, b1y] = isoToScreen(0, 0, originX, originY, tileW, tileH);
  const [b2x, b2y] = isoToScreen(0, size, originX, originY, tileW, tileH);
  const [b3x, b3y] = isoToScreen(size, size, originX, originY, tileW, tileH);
  const [b4x, b4y] = isoToScreen(size, 0, originX, originY, tileW, tileH);
  ctx.strokeStyle = 'rgba(212, 175, 55, 0.45)';
  ctx.lineWidth = Math.max(1.2, 1.5 * camera.zoom);
  ctx.beginPath();
  ctx.moveTo(b1x, b1y);
  ctx.lineTo(b2x, b2y);
  ctx.lineTo(b3x, b3y);
  ctx.lineTo(b4x, b4y);
  ctx.closePath();
  ctx.stroke();

  // 4. Depth-Sorted Pass: Perimeter Props + Edges + Furniture + Ghost Hologram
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

  // Horizontal & Vertical Edges
  for (const [k, piece] of Object.entries(layout.hWalls)) {
    const coords = parseTileKey(k);
    if (!coords) continue;
    const rot = rotateEdge('h', coords[0], coords[1], size, camera.rotation);
    const depth = rot.axis === 'h' ? rot.r + rot.c + 0.5 : rot.r + 0.5 + rot.c;
    drawList.push({
      depth,
      subOrder: 1,
      draw: () =>
        drawIsoWallSegment(ctx, rot.axis, rot.r, rot.c, piece, camera.wallDisplay, originX, originY, tileW, tileH, camera.zoom)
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
        drawIsoWallSegment(ctx, rot.axis, rot.r, rot.c, piece, camera.wallDisplay, originX, originY, tileW, tileH, camera.zoom)
    });
  }

  // Furniture
  for (const [k, itemId] of Object.entries(layout.furniture)) {
    const coords = parseTileKey(k);
    if (!coords) continue;
    const [rr, rc] = rotateTile(coords[0], coords[1], size, camera.rotation);
    drawList.push({
      depth: rr + rc + 1.0,
      subOrder: 2,
      draw: () => drawIsoFurniture(ctx, itemId, rr, rc, originX, originY, tileW, tileH, camera.zoom)
    });
  }

  // Ghost Hologram Hover
  if (hoverTarget && activeTool.type !== 'pan') {
    const isDelete = activeTool.type === 'erase';
    const isUpgrade = activeTool.type === 'upgrade';
    const ghostFill = isDelete
      ? 'rgba(239, 68, 68, 0.52)'
      : isUpgrade
        ? 'rgba(250, 204, 21, 0.52)'
        : 'rgba(52, 211, 153, 0.52)';

    if (hoverTarget.kind === 'tile') {
      const [rr, rc] = rotateTile(hoverTarget.r, hoverTarget.c, size, camera.rotation);
      drawDiamond(ctx, rr, rc, originX, originY, tileW, tileH);
      ctx.fillStyle = ghostFill;
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.4;
      ctx.stroke();

      if (activeTool.type === 'furniture') {
        drawList.push({
          depth: rr + rc + 1.02,
          subOrder: 3,
          draw: () => drawIsoFurniture(ctx, activeTool.item, rr, rc, originX, originY, tileW, tileH, camera.zoom, true)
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
          drawIsoWallSegment(ctx, rot.axis, rot.r, rot.c, previewPiece, camera.wallDisplay, originX, originY, tileW, tileH, camera.zoom, true, ghostFill)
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
  activeTool: BaseTool
) {
  const { size, preset } = layout;

  // Plot boundary
  ctx.fillStyle = '#18261a';
  ctx.fillRect(originX - 8, originY - 8, size * cell + 16, size * cell + 16);
  ctx.strokeStyle = 'rgba(212, 175, 55, 0.55)';
  ctx.lineWidth = 2;
  ctx.strokeRect(originX, originY, size * cell, size * cell);

  // Tiles & Floors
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
      } else {
        ctx.fillStyle = isCentralRoad ? '#29382a' : (rr + rc) % 2 === 0 ? '#1f3121' : '#1b2b1d';
      }
      ctx.fillRect(x, y, cell, cell);
      ctx.strokeStyle = 'rgba(255,255,255,0.08)';
      ctx.lineWidth = 1;
      ctx.strokeRect(x, y, cell, cell);
    }
  }

  // Edges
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
      // Split wall posts + emerald door bar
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

  // Furniture badges
  for (const [k, itemId] of Object.entries(layout.furniture)) {
    const coords = parseTileKey(k);
    if (!coords) continue;
    const def = FURNITURE_BY_ID[itemId];
    if (!def) continue;
    const [rr, rc] = rotateTile(coords[0], coords[1], size, camera.rotation);
    const x = originX + rc * cell;
    const y = originY + rr * cell;

    ctx.fillStyle = def.accentColor;
    const pad = cell * 0.16;
    ctx.beginPath();
    ctx.roundRect(x + pad, y + pad, cell - pad * 2, cell - pad * 2, 4);
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.65)';
    ctx.lineWidth = 1;
    ctx.stroke();

    if (cell >= 24) {
      ctx.fillStyle = '#ffffff';
      ctx.font = `bold ${Math.max(8, Math.floor(cell * 0.23))}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(def.shortLabel.slice(0, 6), x + cell / 2, y + cell / 2);
    }
  }

  // Hover highlight
  if (hoverTarget && activeTool.type !== 'pan') {
    const hlColor =
      activeTool.type === 'erase'
        ? 'rgba(239, 68, 68, 0.55)'
        : activeTool.type === 'upgrade'
          ? 'rgba(250, 204, 21, 0.55)'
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
  wallDisplay: WallDisplayMode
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
      ? Math.min(1.35, 18 / layout.size)
      : Math.min(1.6, 22 / layout.size);

  renderBaseCanvas(
    ctx,
    width,
    height,
    layout,
    {
      offsetX: 0,
      offsetY: viewMode === 'iso' ? 20 : 0,
      zoom: autoZoom,
      rotation,
      viewMode,
      wallDisplay
    },
    null,
    { type: 'pan' }
  );

  // Title & stats watermark card
  const stats = calculateBaseStats(layout);
  ctx.fillStyle = 'rgba(8, 12, 22, 0.84)';
  ctx.beginPath();
  ctx.roundRect(24, 24, 420, 86, 12);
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
