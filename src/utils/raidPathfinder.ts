import {
  BaseLayoutData,
  EdgeKind,
  EdgePiece,
  FurnitureId,
  StructureTier
} from '../types/baseDesigner';
import { parseTileKey } from '../data/baseDesignerCatalog';

export interface RaidBreachedEdge {
  axis: 'h' | 'v';
  r: number;
  c: number;
  tier: StructureTier;
  kind: EdgeKind;
}

export interface RaidBreachResult {
  targetKey: string;
  targetItemId: FurnitureId;
  pathTiles: Array<[number, number]>;
  breachedEdges: RaidBreachedEdge[];
  bombsNeeded: number;
  sledgehammersNeeded: number;
  basicAxesNeeded: number;
  totalCost: number;
}

const CHEST_PRIORITY: Partial<Record<FurnitureId, number>> = {
  chest_vault: 4,
  chest_large: 3,
  chest_medium: 2,
  chest_small: 1
};

const TIER_BREACH_COST: Record<StructureTier, number> = {
  1: 1,
  2: 3,
  3: 12,
  4: 60,
  5: 300
};

function getCrossingEdge(
  layout: BaseLayoutData,
  r1: number,
  c1: number,
  r2: number,
  c2: number
): { axis: 'h' | 'v'; r: number; c: number; piece?: EdgePiece } {
  const { size } = layout;
  if (r2 === r1 + 1) {
    const valid = r2 >= 0 && r2 <= size && c1 >= 0 && c1 < size;
    return {
      axis: 'h',
      r: r2,
      c: c1,
      piece: valid ? layout.hWalls[`${r2},${c1}`] : undefined
    };
  }
  if (r2 === r1 - 1) {
    const valid = r1 >= 0 && r1 <= size && c1 >= 0 && c1 < size;
    return {
      axis: 'h',
      r: r1,
      c: c1,
      piece: valid ? layout.hWalls[`${r1},${c1}`] : undefined
    };
  }
  if (c2 === c1 + 1) {
    const valid = r1 >= 0 && r1 < size && c2 >= 0 && c2 <= size;
    return {
      axis: 'v',
      r: r1,
      c: c2,
      piece: valid ? layout.vWalls[`${r1},${c2}`] : undefined
    };
  }
  const valid = r1 >= 0 && r1 < size && c1 >= 0 && c1 <= size;
  return {
    axis: 'v',
    r: r1,
    c: c1,
    piece: valid ? layout.vWalls[`${r1},${c1}`] : undefined
  };
}

export function simulateRaidBreach(
  layout: BaseLayoutData,
  preferredTarget?: [number, number]
): RaidBreachResult | null {
  const { size } = layout;
  let targetCoords: [number, number] | null = null;
  let targetKey = '';
  let targetItemId: FurnitureId = 'chest_vault';

  if (preferredTarget) {
    const [pr, pc] = preferredTarget;
    if (pr >= 0 && pr < size && pc >= 0 && pc < size) {
      targetCoords = [pr, pc];
      targetKey = `${pr},${pc}`;
      targetItemId = layout.furniture[targetKey] || 'chest_vault';
    }
  }

  if (!targetCoords) {
    let bestScore = -1;
    for (const [k, itemId] of Object.entries(layout.furniture)) {
      const score = CHEST_PRIORITY[itemId] || 0;
      if (score > bestScore) {
        const coords = parseTileKey(k);
        if (coords) {
          bestScore = score;
          targetCoords = coords;
          targetKey = k;
          targetItemId = itemId;
        }
      }
    }
  }

  if (!targetCoords) return null;

  // Grid spans [-1 .. size] so index offset is +1 and side is size + 2
  const span = size + 2;
  const totalNodes = span * span;
  const idxOf = (r: number, c: number) => (r + 1) * span + (c + 1);
  const coordsOf = (idx: number): [number, number] => [
    Math.floor(idx / span) - 1,
    (idx % span) - 1
  ];

  const dist = new Float64Array(totalNodes).fill(Infinity);
  const prev = new Int32Array(totalNodes).fill(-1);
  const visited = new Uint8Array(totalNodes);

  // Simple binary heap priority queue
  const heapIdx: number[] = [];
  const heapDist: number[] = [];
  const push = (node: number, d: number) => {
    heapIdx.push(node);
    heapDist.push(d);
    let i = heapIdx.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (heapDist[p] <= heapDist[i]) break;
      [heapIdx[p], heapIdx[i]] = [heapIdx[i], heapIdx[p]];
      [heapDist[p], heapDist[i]] = [heapDist[i], heapDist[p]];
      i = p;
    }
  };
  const pop = (): [number, number] => {
    const topNode = heapIdx[0];
    const topD = heapDist[0];
    const lastN = heapIdx.pop()!;
    const lastD = heapDist.pop()!;
    if (heapIdx.length > 0) {
      heapIdx[0] = lastN;
      heapDist[0] = lastD;
      let i = 0;
      const n = heapIdx.length;
      while (true) {
        let smallest = i;
        const l = 2 * i + 1;
        const r = 2 * i + 2;
        if (l < n && heapDist[l] < heapDist[smallest]) smallest = l;
        if (r < n && heapDist[r] < heapDist[smallest]) smallest = r;
        if (smallest === i) break;
        [heapIdx[i], heapIdx[smallest]] = [heapIdx[smallest], heapIdx[i]];
        [heapDist[i], heapDist[smallest]] = [heapDist[smallest], heapDist[i]];
        i = smallest;
      }
    }
    return [topNode, topD];
  };

  // Seed exterior ring (-1 or size)
  for (let r = -1; r <= size; r++) {
    for (let c = -1; c <= size; c++) {
      if (r === -1 || r === size || c === -1 || c === size) {
        const id = idxOf(r, c);
        dist[id] = 0;
        push(id, 0);
      }
    }
  }

  const goalId = idxOf(targetCoords[0], targetCoords[1]);
  const dirs = [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1]
  ];

  while (heapIdx.length > 0) {
    const [u, d] = pop();
    if (visited[u]) continue;
    visited[u] = 1;
    if (u === goalId) break;

    const [ur, uc] = coordsOf(u);
    for (const [dr, dc] of dirs) {
      const vr = ur + dr;
      const vc = uc + dc;
      if (vr < -1 || vr > size || vc < -1 || vc > size) continue;
      const v = idxOf(vr, vc);
      if (visited[v]) continue;

      const edge = getCrossingEdge(layout, ur, uc, vr, vc);
      const stepCost = edge.piece ? TIER_BREACH_COST[edge.piece.tier] : 0.05;
      const nd = d + stepCost;
      if (nd < dist[v]) {
        dist[v] = nd;
        prev[v] = u;
        push(v, nd);
      }
    }
  }

  if (!Number.isFinite(dist[goalId])) return null;

  const pathTiles: Array<[number, number]> = [];
  const breachedEdges: RaidBreachedEdge[] = [];
  let cur = goalId;

  while (cur !== -1) {
    const [cr, cc] = coordsOf(cur);
    pathTiles.push([cr, cc]);
    const p = prev[cur];
    if (p !== -1) {
      const [pr, pc] = coordsOf(p);
      const edge = getCrossingEdge(layout, pr, pc, cr, cc);
      if (edge.piece) {
        breachedEdges.push({
          axis: edge.axis,
          r: edge.r,
          c: edge.c,
          tier: edge.piece.tier,
          kind: edge.piece.kind
        });
      }
    }
    cur = p;
  }

  pathTiles.reverse();
  breachedEdges.reverse();

  let bombsNeeded = 0;
  let sledgehammersNeeded = 0;
  let basicAxesNeeded = 0;

  for (const e of breachedEdges) {
    if (e.tier === 5) bombsNeeded += 5;
    else if (e.tier === 4) bombsNeeded += 1;
    else if (e.tier === 3) sledgehammersNeeded += 1;
    else basicAxesNeeded += 1;
  }

  return {
    targetKey,
    targetItemId,
    pathTiles,
    breachedEdges,
    bombsNeeded,
    sledgehammersNeeded,
    basicAxesNeeded,
    totalCost: Math.round(dist[goalId] * 10) / 10
  };
}
