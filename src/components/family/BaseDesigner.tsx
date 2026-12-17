import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpCircle,
  Box,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Code2,
  Compass,
  Copy,
  DoorOpen,
  Download,
  Edit2,
  Eraser,
  Eye,
  EyeOff,
  Flame,
  FlipHorizontal2,
  Footprints,
  Grid,
  Hammer,
  Layers,
  Maximize2,
  Minimize2,
  Moon,
  Move,
  Plus,
  RotateCw,
  Shield,
  Sparkles,
  Sun,
  Sunset,
  Swords,
  Trash2,
  Undo2,
  Redo2,
  Users,
  X,
  ZoomIn,
  ZoomOut
} from 'lucide-react';
import {
  BaseGridPreset,
  BaseLayoutData,
  BaseTemplateId,
  BaseTool,
  CameraRotation,
  EdgeKind,
  StructureTier,
  TimeOfDay,
  ViewMode,
  WallDisplayMode
} from '../../types/baseDesigner';
import {
  BASE_TEMPLATES,
  calculateBaseStats,
  decodeBaseLayout,
  encodeBaseLayout,
  FURNITURE_BY_ID,
  FURNITURE_CATALOG,
  GRID_PRESETS,
  TIER_META
} from '../../data/baseDesignerCatalog';
import { KNOWN_MATERIALS } from '../../constants/materials';
import { useBaseDesignerStore } from '../../stores/useBaseDesignerStore';
import { useInventoryStore } from '../../stores/useInventoryStore';
import { simulateRaidBreach } from '../../utils/raidPathfinder';
import { ItemIcon } from '../common/ItemIcon';
import {
  CameraState,
  exportBaseToPngDataUrl,
  HoverTarget,
  pickCanvasTarget,
  preloadStructureSprites,
  renderBaseCanvas,
  renderMinimapCanvas,
  rotateTile,
  subscribeStructureSprites,
  unrotateTile,
  WalkState
} from './baseDesignerRenderer';

type PaletteTab = 'floors' | 'edges' | 'storage' | 'station' | 'defense';

const TIERS: StructureTier[] = [1, 2, 3, 4, 5];

export const BaseDesigner: React.FC = () => {
  const {
    designs,
    activeDesignId,
    past,
    future,
    createDesign,
    selectDesign,
    renameDesign,
    duplicateDesign,
    deleteDesign,
    commitLayoutChange,
    pushUndoSnapshot,
    loadTemplateIntoActive,
    importDesign,
    undo,
    redo
  } = useBaseDesignerStore();

  const inventory = useInventoryStore((s) => s.inventory);

  const activeLayout = useMemo(
    () => designs.find((d) => d.id === activeDesignId) || designs[0],
    [designs, activeDesignId]
  );

  // Camera & View State
  const [viewMode, setViewMode] = useState<ViewMode>('iso');
  const [rotation, setRotation] = useState<CameraRotation>(0);
  const [wallDisplay, setWallDisplay] = useState<WallDisplayMode>('xray');
  const [timeOfDay, setTimeOfDay] = useState<TimeOfDay>('day');
  const [livingFire, setLivingFire] = useState<boolean>(true);
  const [animTimeMs, setAnimTimeMs] = useState<number>(() => Date.now());
  const [showGrid, setShowGrid] = useState<boolean>(true);
  const [showMinimap, setShowMinimap] = useState<boolean>(true);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [zoom, setZoom] = useState<number>(() =>
    activeLayout.size >= 24 ? 0.68 : activeLayout.size >= 16 ? 0.95 : 1.15
  );
  const [offset, setOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  // Interactive Modes: Walk with Viking & Raid Simulation
  const [walkMode, setWalkMode] = useState<boolean>(false);
  const [walkPos, setWalkPos] = useState<WalkState | null>(null);
  const [raidMode, setRaidMode] = useState<boolean>(false);
  const [raidTargetTile, setRaidTargetTile] = useState<[number, number] | null>(null);

  // Active Tool & Build Palette State
  const [paletteTab, setPaletteTab] = useState<PaletteTab>('edges');
  const [selectedTier, setSelectedTier] = useState<StructureTier>(3);
  const [selectedEdgeKind, setSelectedEdgeKind] = useState<EdgeKind>('wall');
  const [activeTool, setActiveTool] = useState<BaseTool>({
    type: 'edge',
    kind: 'wall',
    tier: 3
  });

  // UI & Modals State
  const [editingName, setEditingName] = useState(false);
  const [tempName, setTempName] = useState(activeLayout.name);
  const [showTemplateModal, setShowTemplateModal] = useState(false);
  const [modalPreset, setModalPreset] = useState<BaseGridPreset>(activeLayout.preset);
  const [modalTemplate, setModalTemplate] = useState<BaseTemplateId>('honeycomb-vault');
  const [newDesignName, setNewDesignName] = useState('');

  const [showCodeModal, setShowCodeModal] = useState(false);
  const [importCodeText, setImportCodeText] = useState('');
  const [importError, setImportError] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);

  const [splitByFour, setSplitByFour] = useState(false);
  const [copiedMaterials, setCopiedMaterials] = useState(false);
  const [hoverTarget, setHoverTarget] = useState<HoverTarget | null>(null);

  // Refs for Canvas & Pointer Gestures
  const canvasWrapperRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const minimapCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const canvasSizeRef = useRef<{ width: number; height: number }>({ width: 800, height: 520 });
  const dragModeRef = useRef<'none' | 'paint' | 'pan'>('none');
  const panStartRef = useRef<{ clientX: number; clientY: number; offsetX: number; offsetY: number }>({
    clientX: 0,
    clientY: 0,
    offsetX: 0,
    offsetY: 0
  });
  const strokeUndoPushedRef = useRef<boolean>(false);
  const lastPaintedKeyRef = useRef<string | null>(null);
  const workingLayoutRef = useRef<BaseLayoutData>(activeLayout);
  workingLayoutRef.current = activeLayout;

  const stats = useMemo(() => calculateBaseStats(activeLayout), [activeLayout]);

  const raidResult = useMemo(
    () => (raidMode ? simulateRaidBreach(activeLayout, raidTargetTile ?? undefined) : null),
    [raidMode, activeLayout, raidTargetTile]
  );

  const cameraState: CameraState = useMemo(
    () => ({
      offsetX: offset.x,
      offsetY: offset.y,
      zoom,
      rotation,
      viewMode,
      wallDisplay,
      showGrid,
      timeOfDay,
      animTimeMs: livingFire ? animTimeMs : 0
    }),
    [offset.x, offset.y, zoom, rotation, viewMode, wallDisplay, showGrid, timeOfDay, livingFire, animTimeMs]
  );

  // Recenter camera automatically when switching design size
  const handleCenterCamera = useCallback(
    (targetSize?: number) => {
      const sz = targetSize || activeLayout.size;
      setOffset({ x: 0, y: viewMode === 'iso' ? 12 : 0 });
      setZoom(sz >= 24 ? 0.68 : sz >= 16 ? 0.95 : 1.15);
    },
    [activeLayout.size, viewMode]
  );

  useEffect(() => {
    setTempName(activeLayout.name);
    setRaidTargetTile(null);
    if (walkMode) {
      setWalkPos({
        r: activeLayout.size - 1,
        c: Math.floor(activeLayout.size / 2),
        facingFlip: false
      });
    }
  }, [activeLayout.id, activeLayout.name, activeLayout.size, walkMode]);

  // Subtle ~20fps animation loop for living sparks, smoke & glowing runes
  useEffect(() => {
    if (!livingFire) return;
    const timer = window.setInterval(() => {
      setAnimTimeMs(Date.now());
    }, 55);
    return () => window.clearInterval(timer);
  }, [livingFire]);

  // Draw Canvas whenever layout, camera, hover, walkPos, or raidResult changes
  const redraw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const { width, height } = canvasSizeRef.current;

    if (canvas.width !== Math.floor(width * dpr) || canvas.height !== Math.floor(height * dpr)) {
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
    }

    ctx.save();
    ctx.scale(dpr, dpr);
    renderBaseCanvas(
      ctx,
      width,
      height,
      activeLayout,
      cameraState,
      hoverTarget,
      activeTool,
      walkPos,
      raidResult
    );
    ctx.restore();
  }, [activeLayout, cameraState, hoverTarget, activeTool, walkPos, raidResult]);

  // Draw Circular Minimap Radar
  useEffect(() => {
    if (!showMinimap) return;
    const mc = minimapCanvasRef.current;
    if (!mc) return;
    const ctx = mc.getContext('2d');
    if (!ctx) return;
    renderMinimapCanvas(ctx, 128, activeLayout, rotation, walkPos, raidResult);
  }, [showMinimap, activeLayout, rotation, walkPos, raidResult]);

  // Move Viking in screen-space coordinates (respects camera rotation & walls/doors)
  const moveVikingScreen = useCallback(
    (sDr: number, sDc: number) => {
      setWalkPos((prev) => {
        const cur = prev || { r: activeLayout.size - 1, c: Math.floor(activeLayout.size / 2), facingFlip: false };
        const { size } = activeLayout;
        const [frr, frc] = rotateTile(cur.r, cur.c, size, rotation);
        const nrr = frr + sDr;
        const nrc = frc + sDc;
        if (nrr < 0 || nrr >= size || nrc < 0 || nrc >= size) return cur;
        const [nr, nc] = unrotateTile(nrr, nrc, size, rotation);

        // Check crossing edge between (cur.r, cur.c) and (nr, nc)
        const edge =
          nr === cur.r + 1
            ? activeLayout.hWalls[`${nr},${cur.c}`]
            : nr === cur.r - 1
              ? activeLayout.hWalls[`${cur.r},${cur.c}`]
              : nc === cur.c + 1
                ? activeLayout.vWalls[`${cur.r},${nc}`]
                : activeLayout.vWalls[`${cur.r},${cur.c}`];

        if (edge && edge.kind !== 'door') {
          return cur;
        }
        return {
          r: nr,
          c: nc,
          facingFlip: sDc < 0 ? true : sDc > 0 ? false : cur.facingFlip
        };
      });
    },
    [activeLayout, rotation]
  );

  // Keyboard WASD / Arrow navigation while Walk mode is active
  useEffect(() => {
    if (!walkMode) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'w' || e.key === 'W' || e.key === 'ArrowUp') {
        e.preventDefault();
        moveVikingScreen(-1, 0);
      } else if (e.key === 's' || e.key === 'S' || e.key === 'ArrowDown') {
        e.preventDefault();
        moveVikingScreen(1, 0);
      } else if (e.key === 'a' || e.key === 'A' || e.key === 'ArrowLeft') {
        e.preventDefault();
        moveVikingScreen(0, -1);
      } else if (e.key === 'd' || e.key === 'D' || e.key === 'ArrowRight') {
        e.preventDefault();
        moveVikingScreen(0, 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [walkMode, moveVikingScreen]);

  useEffect(() => {
    redraw();
  }, [redraw]);

  // Preload official Frostborn structure PNGs and redraw as sprites finish decoding
  useEffect(() => {
    preloadStructureSprites();
    return subscribeStructureSprites(() => {
      redraw();
    });
  }, [redraw]);

  // Allow Escape key to exit fullscreen designer mode
  useEffect(() => {
    if (!isFullscreen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsFullscreen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isFullscreen]);

  // ResizeObserver for responsive HiDPI Canvas
  useEffect(() => {
    const el = canvasWrapperRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(280, Math.floor(entry.contentRect.width));
        const h = Math.max(360, Math.floor(entry.contentRect.height));
        canvasSizeRef.current = { width: w, height: h };
        redraw();
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [redraw]);

  // Non-passive wheel listener to zoom canvas without scrolling page
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const delta = e.deltaY < 0 ? 0.1 : -0.1;
      setZoom((z) => Math.max(0.42, Math.min(2.2, Number((z + delta).toFixed(2)))));
    };
    canvas.addEventListener('wheel', onWheel, { passive: false });
    return () => canvas.removeEventListener('wheel', onWheel);
  }, []);

  // Apply Active Tool on Logical Coordinate Target
  const applyToolToTarget = useCallback(
    (target: HoverTarget) => {
      const current = workingLayoutRef.current;
      const targetIdStr =
        target.kind === 'tile'
          ? `tile:${target.r},${target.c}`
          : `edge:${target.axis}:${target.r},${target.c}`;

      if (lastPaintedKeyRef.current === targetIdStr) return;

      let next: BaseLayoutData | null = null;
      const key = `${target.r},${target.c}`;

      if (target.kind === 'tile') {
        if (activeTool.type === 'floor') {
          if (current.floors[key] !== activeTool.tier) {
            next = {
              ...current,
              floors: { ...current.floors, [key]: activeTool.tier }
            };
          }
        } else if (activeTool.type === 'furniture') {
          if (current.furniture[key] === activeTool.item) {
            const nextFlip = { ...(current.furnitureFlip || {}) };
            if (nextFlip[key]) delete nextFlip[key];
            else nextFlip[key] = true;
            next = {
              ...current,
              furnitureFlip: nextFlip
            };
          } else {
            const def = FURNITURE_BY_ID[activeTool.item];
            const needsFloor = def?.requiresFloor ?? true;
            const nextFloors =
              needsFloor && !current.floors[key]
                ? { ...current.floors, [key]: 1 as StructureTier }
                : current.floors;
            const nextFlip = { ...(current.furnitureFlip || {}) };
            delete nextFlip[key];

            next = {
              ...current,
              floors: nextFloors,
              furniture: { ...current.furniture, [key]: activeTool.item },
              furnitureFlip: nextFlip
            };
          }
        } else if (activeTool.type === 'flip') {
          if (current.furniture[key]) {
            const nextFlip = { ...(current.furnitureFlip || {}) };
            if (nextFlip[key]) delete nextFlip[key];
            else nextFlip[key] = true;
            next = {
              ...current,
              furnitureFlip: nextFlip
            };
          }
        } else if (activeTool.type === 'upgrade') {
          const curTier = current.floors[key];
          if (curTier && curTier < 4) {
            next = {
              ...current,
              floors: { ...current.floors, [key]: (curTier + 1) as StructureTier }
            };
          }
        } else if (activeTool.type === 'erase') {
          if (current.furniture[key]) {
            const copyF = { ...current.furniture };
            delete copyF[key];
            const copyFlip = { ...(current.furnitureFlip || {}) };
            delete copyFlip[key];
            next = { ...current, furniture: copyF, furnitureFlip: copyFlip };
          } else if (current.floors[key]) {
            const copyFl = { ...current.floors };
            delete copyFl[key];
            next = { ...current, floors: copyFl };
          }
        }
      } else {
        // Edge target
        const edgeMap = target.axis === 'h' ? current.hWalls : current.vWalls;
        const existing = edgeMap[key];

        if (activeTool.type === 'edge') {
          if (!existing || existing.kind !== activeTool.kind || existing.tier !== activeTool.tier) {
            const updatedEdges = {
              ...edgeMap,
              [key]: { kind: activeTool.kind, tier: activeTool.tier }
            };
            next =
              target.axis === 'h'
                ? { ...current, hWalls: updatedEdges }
                : { ...current, vWalls: updatedEdges };
          }
        } else if (activeTool.type === 'upgrade' && existing && existing.tier < 4) {
          const updatedEdges = {
            ...edgeMap,
            [key]: { ...existing, tier: (existing.tier + 1) as StructureTier }
          };
          next =
            target.axis === 'h'
              ? { ...current, hWalls: updatedEdges }
              : { ...current, vWalls: updatedEdges };
        } else if (activeTool.type === 'erase' && existing) {
          const updatedEdges = { ...edgeMap };
          delete updatedEdges[key];
          next =
            target.axis === 'h'
              ? { ...current, hWalls: updatedEdges }
              : { ...current, vWalls: updatedEdges };
        }
      }

      if (next) {
        lastPaintedKeyRef.current = targetIdStr;
        if (!strokeUndoPushedRef.current) {
          pushUndoSnapshot(current);
          strokeUndoPushedRef.current = true;
        }
        workingLayoutRef.current = next;
        commitLayoutChange(next, false);
      }
    },
    [activeTool, commitLayoutChange, pushUndoSnapshot]
  );

  const getLocalCanvasPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      px: e.clientX - rect.left,
      py: e.clientY - rect.top
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const shouldPan = e.button === 1 || e.button === 2 || e.shiftKey || activeTool.type === 'pan';

    if (shouldPan) {
      dragModeRef.current = 'pan';
      panStartRef.current = {
        clientX: e.clientX,
        clientY: e.clientY,
        offsetX: offset.x,
        offsetY: offset.y
      };
      return;
    }

    dragModeRef.current = 'paint';
    strokeUndoPushedRef.current = false;
    lastPaintedKeyRef.current = null;

    const { px, py } = getLocalCanvasPoint(e);
    const pickTool: BaseTool = walkMode || raidMode ? { type: 'pan' } : activeTool;
    const target = pickCanvasTarget(
      px,
      py,
      canvasSizeRef.current.width,
      canvasSizeRef.current.height,
      activeLayout,
      cameraState,
      pickTool
    );
    setHoverTarget(target);

    if (walkMode && target && target.kind === 'tile') {
      const cur = walkPos || { r: activeLayout.size - 1, c: Math.floor(activeLayout.size / 2) };
      const [crr, crc] = rotateTile(cur.r, cur.c, activeLayout.size, rotation);
      const [trr, trc] = rotateTile(target.r, target.c, activeLayout.size, rotation);
      const dR = trr - crr;
      const dC = trc - crc;
      if (Math.abs(dR) >= Math.abs(dC) && dR !== 0) {
        moveVikingScreen(dR > 0 ? 1 : -1, 0);
      } else if (dC !== 0) {
        moveVikingScreen(0, dC > 0 ? 1 : -1);
      }
      return;
    }

    if (raidMode && target && target.kind === 'tile') {
      setRaidTargetTile([target.r, target.c]);
      return;
    }

    if (target) applyToolToTarget(target);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (dragModeRef.current === 'pan') {
      const dx = e.clientX - panStartRef.current.clientX;
      const dy = e.clientY - panStartRef.current.clientY;
      setOffset({
        x: panStartRef.current.offsetX + dx,
        y: panStartRef.current.offsetY + dy
      });
      return;
    }

    const { px, py } = getLocalCanvasPoint(e);
    const pickTool: BaseTool = walkMode || raidMode ? { type: 'pan' } : activeTool;
    const target = pickCanvasTarget(
      px,
      py,
      canvasSizeRef.current.width,
      canvasSizeRef.current.height,
      workingLayoutRef.current,
      cameraState,
      pickTool
    );
    setHoverTarget(target);

    if (!walkMode && !raidMode && dragModeRef.current === 'paint' && target) {
      applyToolToTarget(target);
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    dragModeRef.current = 'none';
    strokeUndoPushedRef.current = false;
    lastPaintedKeyRef.current = null;
  };

  const handleTierSelect = (tier: StructureTier) => {
    setSelectedTier(tier);
    if (paletteTab === 'floors') {
      setActiveTool({ type: 'floor', tier });
    } else if (paletteTab === 'edges') {
      setActiveTool({ type: 'edge', kind: selectedEdgeKind, tier });
    }
  };

  const handleEdgeKindSelect = (kind: EdgeKind) => {
    setSelectedEdgeKind(kind);
    setPaletteTab('edges');
    setActiveTool({ type: 'edge', kind, tier: selectedTier });
  };

  const handleDownloadPng = () => {
    const dataUrl = exportBaseToPngDataUrl(activeLayout, viewMode, rotation, wallDisplay, false, timeOfDay);
    if (!dataUrl) return;
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = `${activeLayout.name.toLowerCase().replace(/[^a-z0-9]+/gi, '-')}.png`;
    link.click();
  };

  const handleCopyMaterialsList = () => {
    const divisor = splitByFour ? 4 : 1;
    const entries = Object.entries(stats.totalMaterials).sort((a, b) => b[1] - a[1]);
    let text = `🏰 *PLANO DE BASE: ${activeLayout.name} (${activeLayout.size}×${activeLayout.size})*\n`;
    text += `🧱 ${stats.wallCount} muros • 🚪 ${stats.doorCount} puertas • 📦 ${stats.chestCount} cofres\n`;
    text += `━━━━━━━━━━━━━━━━━━━━━\n`;
    text += splitByFour ? `📦 *CUOTA POR INTEGRANTE (1/4):*\n` : `📦 *MATERIALES TOTALES:*\n`;
    for (const [matId, total] of entries) {
      const meta = KNOWN_MATERIALS[matId];
      const name = meta ? meta.name : matId;
      const quota = Math.ceil(total / divisor);
      const have = inventory[matId] || 0;
      text += `• ${name}: ${quota.toLocaleString()}${splitByFour ? ` (Total: ${total.toLocaleString()})` : ''} — En cofre: ${have.toLocaleString()}\n`;
    }
    navigator.clipboard.writeText(text).then(() => {
      setCopiedMaterials(true);
      setTimeout(() => setCopiedMaterials(false), 2200);
    });
  };

  const sortedMaterials = useMemo(
    () => Object.entries(stats.totalMaterials).sort((a, b) => b[1] - a[1]),
    [stats.totalMaterials]
  );

  const shareCode = useMemo(
    () => (showCodeModal ? encodeBaseLayout(activeLayout) : ''),
    [showCodeModal, activeLayout]
  );

  const toolHintText = useMemo(() => {
    if (walkMode) return 'Modo Pasear: Usa WASD / Flechas o la cruceta para caminar (las puertas abren solas)';
    if (raidMode) return 'Simulador Raid: Toca cualquier cofre o sala para calcular la brecha más barata';
    if (activeTool.type === 'pan') return 'Arrastra para mover la cámara';
    if (activeTool.type === 'erase') return 'Toca o arrastra sobre muebles, muros o suelos para demoler';
    if (activeTool.type === 'upgrade') return 'Toca suelos o muros existentes para subir +1 Tier';
    if (activeTool.type === 'flip') return 'Toca cualquier cofre, mesa o defensa para invertir su orientación';
    if (activeTool.type === 'floor') return `Suelo ${TIER_META[activeTool.tier].shortName} — Toca o arrastra sobre casillas`;
    if (activeTool.type === 'edge') {
      const kindLabel = activeTool.kind === 'wall' ? 'Muro' : activeTool.kind === 'door' ? 'Puerta' : 'Ventana';
      return `${kindLabel} ${TIER_META[activeTool.tier].shortName} — Toca o arrastra sobre bordes`;
    }
    return `${FURNITURE_BY_ID[activeTool.item]?.name || 'Objeto'} — Toca una casilla para colocar (toca de nuevo para girar)`;
  }, [activeTool, walkMode, raidMode]);

  return (
    <div className="space-y-5">
      {/* 1. Barra Superior de Gestión de Diseños */}
      <div className="bg-nordic-surface border border-nordic-border rounded-2xl p-4 shadow-xl flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={activeLayout.id}
            onChange={(e) => selectDesign(e.target.value)}
            aria-label="Seleccionar diseño de base"
            className="bg-nordic-card border border-nordic-border rounded-xl px-3 py-2 text-xs sm:text-sm font-semibold text-nordic-text focus:outline-none focus:border-nordic-gold max-w-[220px]"
          >
            {designs.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name} ({d.size}×{d.size})
              </option>
            ))}
          </select>

          {editingName ? (
            <div className="flex items-center gap-1.5">
              <input
                type="text"
                value={tempName}
                onChange={(e) => setTempName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    renameDesign(activeLayout.id, tempName);
                    setEditingName(false);
                  }
                }}
                maxLength={40}
                className="bg-nordic-card border border-nordic-gold rounded-lg px-2.5 py-1.5 text-xs text-nordic-text focus:outline-none w-40"
                autoFocus
              />
              <button
                type="button"
                onClick={() => {
                  renameDesign(activeLayout.id, tempName);
                  setEditingName(false);
                }}
                className="p-1.5 rounded-lg bg-nordic-gold text-black font-bold"
                title="Guardar nombre"
              >
                <Check className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => {
                setTempName(activeLayout.name);
                setEditingName(true);
              }}
              className="p-2 rounded-xl bg-nordic-card border border-nordic-border text-nordic-muted hover:text-nordic-gold transition-colors"
              title="Renombrar diseño"
            >
              <Edit2 className="w-3.5 h-3.5" />
            </button>
          )}

          <span className="text-[11px] font-mono px-2.5 py-1 rounded-lg bg-nordic-gold/10 text-nordic-gold border border-nordic-gold/30">
            {GRID_PRESETS[activeLayout.preset].shortLabel}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setModalPreset(activeLayout.preset);
              setNewDesignName('');
              setShowTemplateModal(true);
            }}
            className="px-3 py-2 rounded-xl bg-nordic-gold text-black font-bold text-xs flex items-center gap-1.5 hover:bg-nordic-gold/90 transition-colors shadow-sm"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Plantillas / Tamaño</span>
          </button>

          <button
            type="button"
            onClick={() => duplicateDesign(activeLayout.id)}
            className="px-2.5 py-2 rounded-xl bg-nordic-card border border-nordic-border text-xs text-nordic-text hover:border-nordic-gold/50 flex items-center gap-1.5"
            title="Duplicar diseño"
          >
            <Copy className="w-3.5 h-3.5 text-nordic-gold" />
            <span className="hidden sm:inline">Duplicar</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadPng}
            className="px-2.5 py-2 rounded-xl bg-nordic-card border border-nordic-border text-xs text-nordic-text hover:border-nordic-gold/50 flex items-center gap-1.5"
            title="Descargar imagen PNG del plano"
          >
            <Download className="w-3.5 h-3.5 text-emerald-400" />
            <span className="hidden sm:inline">PNG</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setImportCodeText('');
              setImportError(null);
              setShowCodeModal(true);
            }}
            className="px-2.5 py-2 rounded-xl bg-nordic-card border border-nordic-border text-xs text-nordic-text hover:border-nordic-gold/50 flex items-center gap-1.5"
            title="Exportar o importar código del plano"
          >
            <Code2 className="w-3.5 h-3.5 text-sky-400" />
            <span className="hidden sm:inline">Código</span>
          </button>

          {designs.length > 1 && (
            <button
              type="button"
              onClick={() => deleteDesign(activeLayout.id)}
              className="p-2 rounded-xl bg-nordic-card border border-nordic-border text-nordic-muted hover:text-rose-400 hover:border-rose-500/40 transition-colors"
              title="Eliminar este diseño"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Contenedor del Lienzo y Paleta (soporta Pantalla Completa estilo juego) */}
      <div
        className={
          isFullscreen
            ? 'fixed inset-0 z-50 bg-[#0b120d] flex flex-col p-2 sm:p-3 gap-2.5'
            : 'space-y-5'
        }
      >
      {/* 2. Lienzo Interactivo estilo Modo Construcción de Frostborn */}
      <div
        className={`relative rounded-2xl border-2 border-[#35485c] bg-[#0c150f] shadow-2xl overflow-hidden ${
          isFullscreen ? 'flex-1 flex flex-col min-h-0' : ''
        }`}
      >
        {/* HUD Superior Flotante estilo Kefir */}
        <div className="absolute top-3 left-3 right-3 z-10 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
          {/* Modo de Vista + Rotación + Rayos X + Ambiente + Pasear + Raid */}
          <div className="flex flex-wrap items-center gap-1.5 pointer-events-auto">
            <div className="flex rounded-xl bg-[#14202c]/90 border border-[#3a4f63] p-1 backdrop-blur-md">
              <button
                type="button"
                onClick={() => setViewMode('iso')}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
                  viewMode === 'iso'
                    ? 'bg-nordic-gold text-black shadow-sm'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <Box className="w-3.5 h-3.5" />
                <span>3D Frostborn</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('2d')}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
                  viewMode === '2d'
                    ? 'bg-nordic-gold text-black shadow-sm'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <Grid className="w-3.5 h-3.5" />
                <span>Plano 2D</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => setRotation((r) => ((r + 1) % 4) as CameraRotation)}
              className="px-2.5 py-1.5 rounded-xl bg-[#14202c]/90 border border-[#3a4f63] text-xs text-slate-100 hover:border-nordic-gold/70 backdrop-blur-md flex items-center gap-1.5"
              title="Rotar cámara 90 grados"
            >
              <RotateCw className="w-3.5 h-3.5 text-nordic-gold" />
              <span className="hidden sm:inline">{rotation * 90}°</span>
            </button>

            {viewMode === 'iso' && (
              <button
                type="button"
                onClick={() =>
                  setWallDisplay((m) => (m === 'xray' ? 'full' : m === 'full' ? 'low' : 'xray'))
                }
                className={`px-2.5 py-1.5 rounded-xl border text-xs backdrop-blur-md flex items-center gap-1.5 transition-colors ${
                  wallDisplay === 'xray'
                    ? 'bg-cyan-950/90 border-cyan-400/60 text-cyan-200'
                    : wallDisplay === 'low'
                      ? 'bg-sky-950/90 border-sky-400/60 text-sky-200'
                      : 'bg-[#14202c]/90 border-[#3a4f63] text-slate-100 hover:border-nordic-gold/70'
                }`}
                title="Cambiar entre Rayos X (muros transparentes cerca del puntero), Muros Altos y Muros Bajos"
              >
                <Layers className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">
                  {wallDisplay === 'xray' ? 'Rayos X' : wallDisplay === 'low' ? 'Muros Bajos' : 'Muros Altos'}
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setShowGrid((g) => !g)}
              className={`px-2.5 py-1.5 rounded-xl border text-xs backdrop-blur-md flex items-center gap-1.5 transition-colors ${
                !showGrid
                  ? 'bg-emerald-950/90 border-emerald-400/60 text-emerald-200'
                  : 'bg-[#14202c]/90 border-[#3a4f63] text-slate-100 hover:border-nordic-gold/70'
              }`}
              title="Ocultar o mostrar la cuadrícula para ver la base como en partida"
            >
              {showGrid ? <Eye className="w-3.5 h-3.5 text-nordic-gold" /> : <EyeOff className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">{showGrid ? 'Cuadrícula' : 'Vista Juego'}</span>
            </button>

            <button
              type="button"
              onClick={() =>
                setTimeOfDay((t) => (t === 'day' ? 'dusk' : t === 'dusk' ? 'night' : 'day'))
              }
              className={`px-2.5 py-1.5 rounded-xl border text-xs backdrop-blur-md flex items-center gap-1.5 transition-colors ${
                timeOfDay === 'night'
                  ? 'bg-indigo-950/90 border-indigo-400/60 text-indigo-200'
                  : timeOfDay === 'dusk'
                    ? 'bg-amber-950/90 border-amber-400/60 text-amber-200'
                    : 'bg-[#14202c]/90 border-[#3a4f63] text-slate-100 hover:border-nordic-gold/70'
              }`}
              title="Cambiar iluminación: Día / Atardecer / Noche de Raid"
            >
              {timeOfDay === 'night' ? (
                <Moon className="w-3.5 h-3.5" />
              ) : timeOfDay === 'dusk' ? (
                <Sunset className="w-3.5 h-3.5" />
              ) : (
                <Sun className="w-3.5 h-3.5 text-nordic-gold" />
              )}
              <span className="hidden md:inline">
                {timeOfDay === 'night' ? 'Noche' : timeOfDay === 'dusk' ? 'Ocaso' : 'Día'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setLivingFire((f) => !f)}
              className={`p-1.5 rounded-xl border text-xs backdrop-blur-md transition-colors ${
                livingFire
                  ? 'bg-orange-950/85 border-orange-400/60 text-orange-300'
                  : 'bg-[#14202c]/90 border-[#3a4f63] text-slate-400'
              }`}
              title="Activar/desactivar chispas de fuego y humo en hornos"
            >
              <Flame className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={() => {
                setWalkMode((w) => {
                  const nextW = !w;
                  if (nextW) {
                    setWalkPos({
                      r: activeLayout.size - 1,
                      c: Math.floor(activeLayout.size / 2),
                      facingFlip: false
                    });
                  } else {
                    setWalkPos(null);
                  }
                  return nextW;
                });
              }}
              className={`px-2.5 py-1.5 rounded-xl border text-xs font-semibold backdrop-blur-md flex items-center gap-1.5 transition-colors ${
                walkMode
                  ? 'bg-amber-500 text-black border-amber-300 shadow-md'
                  : 'bg-[#14202c]/90 border-[#3a4f63] text-amber-200 hover:border-amber-400/60'
              }`}
              title="Caminar con tu vikingo por la base y probar puertas automáticas"
            >
              <Footprints className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Pasear</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setRaidMode((rm) => !rm);
                if (!raidMode) setRaidTargetTile(null);
              }}
              className={`px-2.5 py-1.5 rounded-xl border text-xs font-semibold backdrop-blur-md flex items-center gap-1.5 transition-colors ${
                raidMode
                  ? 'bg-rose-600 text-white border-rose-400 shadow-md'
                  : 'bg-[#14202c]/90 border-[#3a4f63] text-rose-300 hover:border-rose-400/60'
              }`}
              title="Simular ruta más barata de asedio Anti-Raid hasta tus cofres"
            >
              <Swords className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Simular Raid</span>
            </button>
          </div>

          {/* Controles Undo / Redo / Zoom / Centrar / Pantalla Completa */}
          <div className="flex items-center gap-1.5 pointer-events-auto">
            <div className="flex items-center rounded-xl bg-[#14202c]/90 border border-[#3a4f63] p-1 backdrop-blur-md">
              <button
                type="button"
                onClick={undo}
                disabled={past.length === 0}
                className="p-1.5 rounded-lg text-slate-200 hover:text-nordic-gold disabled:opacity-35 disabled:pointer-events-none"
                title="Deshacer"
              >
                <Undo2 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={redo}
                disabled={future.length === 0}
                className="p-1.5 rounded-lg text-slate-200 hover:text-nordic-gold disabled:opacity-35 disabled:pointer-events-none"
                title="Rehacer"
              >
                <Redo2 className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center rounded-xl bg-[#14202c]/90 border border-[#3a4f63] p-1 backdrop-blur-md">
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(0.42, Number((z - 0.14).toFixed(2))))}
                className="p-1.5 rounded-lg text-slate-200 hover:text-nordic-gold"
                title="Alejar zoom"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <span className="text-[11px] font-mono text-slate-300 px-1.5 hidden sm:inline">
                {Math.round(zoom * 100)}%
              </span>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(2.2, Number((z + 0.14).toFixed(2))))}
                className="p-1.5 rounded-lg text-slate-200 hover:text-nordic-gold"
                title="Acercar zoom"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => handleCenterCamera()}
                className="p-1.5 rounded-lg text-slate-200 hover:text-nordic-gold"
                title="Centrar vista"
              >
                <Compass className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setIsFullscreen((f) => !f)}
                className={`p-1.5 rounded-lg transition-colors ${
                  isFullscreen ? 'text-nordic-gold bg-white/10' : 'text-slate-200 hover:text-nordic-gold'
                }`}
                title={isFullscreen ? 'Salir de pantalla completa (Esc)' : 'Pantalla completa'}
              >
                {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Minimapa Circular Nórdico estilo Kefir */}
        <div className="absolute top-14 right-3 z-10 flex flex-col items-end gap-1 pointer-events-auto">
          {showMinimap ? (
            <div className="relative group">
              <canvas
                ref={minimapCanvasRef}
                width={128}
                height={128}
                onClick={() => handleCenterCamera()}
                title="Minimapa de Base (clic para centrar cámara)"
                className="w-[104px] h-[104px] sm:w-[128px] sm:h-[128px] rounded-full shadow-2xl cursor-pointer"
              />
              <button
                type="button"
                onClick={() => setShowMinimap(false)}
                title="Ocultar minimapa"
                className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-[#14202c] border border-[#4a5f74] text-slate-300 hover:text-white flex items-center justify-center text-[10px]"
              >
                ×
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setShowMinimap(true)}
              className="px-2 py-1 rounded-lg bg-[#14202c]/90 border border-[#3a4f63] text-[10px] text-slate-300 hover:text-nordic-gold"
            >
              Radar
            </button>
          )}
        </div>

        {/* Cruceta Táctil Compacta en Modo Pasear */}
        {walkMode && (
          <div className="absolute bottom-3 left-3 z-10 grid grid-cols-3 gap-1 w-28 h-28 pointer-events-auto bg-[#14202c]/80 p-1.5 rounded-2xl border border-[#3a4f63] backdrop-blur-md">
            <div />
            <button
              type="button"
              onClick={() => moveVikingScreen(-1, 0)}
              className="rounded-lg bg-[#203042] hover:bg-nordic-gold hover:text-black text-white flex items-center justify-center active:scale-95"
              title="Arriba (W)"
            >
              <ChevronUp className="w-4 h-4" />
            </button>
            <div />
            <button
              type="button"
              onClick={() => moveVikingScreen(0, -1)}
              className="rounded-lg bg-[#203042] hover:bg-nordic-gold hover:text-black text-white flex items-center justify-center active:scale-95"
              title="Izquierda (A)"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <div className="rounded-lg bg-black/40 flex items-center justify-center text-[10px] text-amber-300 font-bold">
              ⚔️
            </div>
            <button
              type="button"
              onClick={() => moveVikingScreen(0, 1)}
              className="rounded-lg bg-[#203042] hover:bg-nordic-gold hover:text-black text-white flex items-center justify-center active:scale-95"
              title="Derecha (D)"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            <div />
            <button
              type="button"
              onClick={() => moveVikingScreen(1, 0)}
              className="rounded-lg bg-[#203042] hover:bg-nordic-gold hover:text-black text-white flex items-center justify-center active:scale-95"
              title="Abajo (S)"
            >
              <ChevronDown className="w-4 h-4" />
            </button>
            <div />
          </div>
        )}

        {/* Canvas Container */}
        <div
          ref={canvasWrapperRef}
          className={`w-full relative select-none ${
            isFullscreen ? 'flex-1 min-h-0' : 'h-[430px] sm:h-[520px] lg:h-[570px]'
          }`}
        >
          <canvas
            ref={canvasRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onPointerLeave={() => setHoverTarget(null)}
            onContextMenu={(e) => e.preventDefault()}
            style={{ touchAction: 'none' }}
            className={`w-full h-full block ${
              activeTool.type === 'pan' ? 'cursor-grab active:cursor-grabbing' : 'cursor-crosshair'
            }`}
          />
        </div>

        {/* Barra Inferior Flotante de Estado + Reporte Anti-Raid */}
        <div className="bg-[#121c26]/95 border-t border-[#35485c] px-4 py-2 space-y-1.5 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-slate-100 font-medium flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              {toolHintText}
            </span>
            <span className="text-[11px] text-slate-400 font-mono">
              {hoverTarget
                ? hoverTarget.kind === 'tile'
                  ? `Casilla [${hoverTarget.r + 1}, ${hoverTarget.c + 1}]`
                  : `Borde ${hoverTarget.axis === 'h' ? 'H' : 'V'} [${hoverTarget.r + 1}, ${hoverTarget.c + 1}]`
                : 'Clic derecho o "Mover" para desplazar cámara'}
            </span>
          </div>

          {raidMode && (
            <div className="pt-1.5 border-t border-[#29394a] flex flex-wrap items-center justify-between gap-2 text-[11px]">
              {raidResult ? (
                <>
                  <span className="text-rose-300 font-semibold">
                    🎯 Ruta más débil hasta {FURNITURE_BY_ID[raidResult.targetItemId]?.name || 'objetivo'}:
                  </span>
                  {raidResult.bombsNeeded === 0 &&
                  raidResult.sledgehammersNeeded === 0 &&
                  raidResult.basicAxesNeeded === 0 ? (
                    <span className="px-2 py-0.5 rounded bg-rose-950/90 border border-rose-500 text-rose-200 font-bold">
                      ⚠️ ¡Brecha abierta! El atacante entra sin romper muros
                    </span>
                  ) : (
                    <div className="flex flex-wrap items-center gap-2 font-mono">
                      {raidResult.bombsNeeded > 0 && (
                        <span className="px-2 py-0.5 rounded bg-rose-950/80 border border-rose-500/50 text-rose-200">
                          💣 {raidResult.bombsNeeded} Bombas Nórdicas
                        </span>
                      )}
                      {raidResult.sledgehammersNeeded > 0 && (
                        <span className="px-2 py-0.5 rounded bg-amber-950/80 border border-amber-500/50 text-amber-200">
                          🔨 {raidResult.sledgehammersNeeded} Mazos (T3)
                        </span>
                      )}
                      {raidResult.basicAxesNeeded > 0 && (
                        <span className="px-2 py-0.5 rounded bg-slate-800 border border-slate-600 text-slate-200">
                          🪓 {raidResult.basicAxesNeeded} Hachas (T1/T2)
                        </span>
                      )}
                    </div>
                  )}
                </>
              ) : (
                <span className="text-slate-400">
                  Coloca al menos un cofre o toca cualquier casilla para simular un ataque enemigo.
                </span>
              )}
            </div>
          )}
        </div>
      </div>

      {/* 3. Paleta de Construcción estilo Kefir */}
      <div
        className={`bg-[#15202b] border border-[#35485c] rounded-2xl p-4 sm:p-5 shadow-xl space-y-4 ${
          isFullscreen ? 'max-h-[34vh] overflow-y-auto shrink-0' : ''
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Pestañas de Categoría */}
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: 'edges', label: 'Muros / Puertas', icon: DoorOpen },
                { id: 'floors', label: 'Suelos', icon: Grid },
                { id: 'storage', label: 'Cofres', icon: Box },
                { id: 'station', label: 'Estaciones', icon: Hammer },
                { id: 'defense', label: 'Defensas', icon: Shield }
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const isActive =
                paletteTab === tab.id &&
                activeTool.type !== 'erase' &&
                activeTool.type !== 'upgrade' &&
                activeTool.type !== 'flip' &&
                activeTool.type !== 'pan';
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setPaletteTab(tab.id);
                    if (tab.id === 'floors') {
                      setActiveTool({ type: 'floor', tier: selectedTier });
                    } else if (tab.id === 'edges') {
                      setActiveTool({ type: 'edge', kind: selectedEdgeKind, tier: selectedTier });
                    } else {
                      const firstItem = FURNITURE_CATALOG.find((f) => f.category === tab.id);
                      if (firstItem) setActiveTool({ type: 'furniture', item: firstItem.id });
                    }
                  }}
                  className={`px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 border transition-all ${
                    isActive
                      ? 'bg-nordic-gold text-black border-nordic-gold shadow-sm'
                      : 'bg-nordic-card border-nordic-border text-nordic-muted hover:text-nordic-text'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Acciones Rápidas: Mejorar, Girar, Demoler, Mover */}
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setActiveTool({ type: 'upgrade' })}
              className={`px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 border transition-all ${
                activeTool.type === 'upgrade'
                  ? 'bg-amber-500 text-black border-amber-400 shadow-sm'
                  : 'bg-nordic-card border-nordic-border text-amber-300 hover:border-amber-500/50'
              }`}
            >
              <ArrowUpCircle className="w-3.5 h-3.5" />
              <span>Mejorar +1</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTool({ type: 'flip' })}
              className={`px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 border transition-all ${
                activeTool.type === 'flip'
                  ? 'bg-cyan-400 text-black border-cyan-300 shadow-sm'
                  : 'bg-nordic-card border-nordic-border text-cyan-300 hover:border-cyan-500/50'
              }`}
            >
              <FlipHorizontal2 className="w-3.5 h-3.5" />
              <span>Girar</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTool({ type: 'erase' })}
              className={`px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 border transition-all ${
                activeTool.type === 'erase'
                  ? 'bg-rose-500 text-white border-rose-400 shadow-sm'
                  : 'bg-nordic-card border-nordic-border text-rose-300 hover:border-rose-500/50'
              }`}
            >
              <Eraser className="w-3.5 h-3.5" />
              <span>Demoler</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTool({ type: 'pan' })}
              className={`px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 border transition-all ${
                activeTool.type === 'pan'
                  ? 'bg-sky-500 text-black border-sky-400 shadow-sm'
                  : 'bg-nordic-card border-nordic-border text-sky-300 hover:border-sky-500/50'
              }`}
            >
              <Move className="w-3.5 h-3.5" />
              <span>Mover</span>
            </button>
          </div>
        </div>

        {/* Selector de Tier para Suelos y Muros/Puertas */}
        {(paletteTab === 'floors' || paletteTab === 'edges') && (
          <div className="space-y-3 pt-2 border-t border-nordic-border/60">
            {paletteTab === 'edges' && (
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    { kind: 'wall', label: 'Muro Sólido' },
                    { kind: 'door', label: 'Puerta (Esclusa)' },
                    { kind: 'window', label: 'Ventana Reforzada' }
                  ] as const
                ).map((item) => (
                  <button
                    key={item.kind}
                    type="button"
                    onClick={() => handleEdgeKindSelect(item.kind)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                      activeTool.type === 'edge' && activeTool.kind === item.kind
                        ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/60'
                        : 'bg-nordic-card text-nordic-muted border-nordic-border hover:text-nordic-text'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            )}

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
              {TIERS.map((tier) => {
                const meta = TIER_META[tier];
                const isSelected =
                  (activeTool.type === 'floor' && activeTool.tier === tier) ||
                  (activeTool.type === 'edge' && activeTool.tier === tier);
                const unitCost = paletteTab === 'floors' ? meta.floorCost : meta.wallCost;
                const previewSrc =
                  paletteTab === 'floors'
                    ? meta.floorSprite
                    : selectedEdgeKind === 'door'
                      ? meta.doorSprite
                      : selectedEdgeKind === 'window'
                        ? meta.windowSprite
                        : meta.wallSprite;

                return (
                  <button
                    key={tier}
                    type="button"
                    onClick={() => handleTierSelect(tier)}
                    className={`p-3 rounded-xl border text-left transition-all flex items-start gap-2.5 ${
                      isSelected
                        ? 'bg-nordic-card border-2 border-nordic-gold shadow-md'
                        : 'bg-nordic-card/60 border-nordic-border hover:border-nordic-gold/40'
                    }`}
                  >
                    <img
                      src={previewSrc}
                      alt={meta.shortName}
                      className="w-11 h-11 object-contain flex-shrink-0 drop-shadow-md"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="font-runic font-bold text-xs text-nordic-text">
                        {meta.shortName}
                      </div>
                      <p className="text-[10px] text-nordic-muted mb-1.5 leading-tight">{meta.raidNote}</p>
                      <div className="flex flex-wrap gap-1.5">
                        {Object.entries(unitCost).map(([matId, amt]) => {
                          const m = KNOWN_MATERIALS[matId];
                          return (
                            <span
                              key={matId}
                              className="inline-flex items-center gap-1 text-[10px] font-mono text-nordic-text bg-black/35 px-1.5 py-0.5 rounded"
                            >
                              <ItemIcon id={matId} fallbackEmoji={m?.icon || '📦'} size="xs" />
                              x{amt}
                            </span>
                          );
                        })}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Grid de Cofres / Estaciones / Defensas */}
        {paletteTab !== 'floors' && paletteTab !== 'edges' && (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5 pt-2 border-t border-nordic-border/60">
            {FURNITURE_CATALOG.filter((f) => f.category === paletteTab).map((item) => {
              const isSelected = activeTool.type === 'furniture' && activeTool.item === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTool({ type: 'furniture', item: item.id })}
                  className={`p-3 rounded-xl border text-left transition-all flex items-start gap-2.5 ${
                    isSelected
                      ? 'bg-nordic-card border-2 border-nordic-gold shadow-md'
                      : 'bg-nordic-card/60 border-nordic-border hover:border-nordic-gold/40'
                  }`}
                >
                  <img
                    src={item.structureSprite}
                    alt={item.name}
                    className="w-11 h-11 object-contain flex-shrink-0 drop-shadow-md"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="font-semibold text-xs text-nordic-text truncate">
                      {item.name}
                    </div>
                    <div className="text-[10px] text-nordic-muted">
                      {item.requiresFloor ? 'Sobre suelo' : 'Exterior / libre'}
                    </div>
                    <div className="flex flex-wrap gap-1 mt-1.5">
                      {Object.entries(item.costs).map(([matId, qty]) => {
                        const m = KNOWN_MATERIALS[matId];
                        return (
                          <span key={matId} className="text-[10px] font-mono text-nordic-gold/90">
                            {m?.name.split(' ')[0] || matId}×{qty}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
      </div>

      {/* 4. Resumen Defensivo + Coste Real vs Inventario */}
      <div className="bg-nordic-surface border border-nordic-border rounded-2xl p-5 shadow-xl space-y-5">
        {/* KPIs Tácticos */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="bg-nordic-card/80 border border-nordic-border rounded-xl p-3">
            <span className="text-[10px] uppercase tracking-wider text-nordic-muted block">
              Estructura
            </span>
            <strong className="text-sm sm:text-base font-mono text-nordic-text">
              {stats.floorCount} suelos • {stats.wallCount + stats.doorCount + stats.windowCount} muros
            </strong>
          </div>
          <div className="bg-nordic-card/80 border border-nordic-border rounded-xl p-3">
            <span className="text-[10px] uppercase tracking-wider text-nordic-muted block">
              Almacén y Oficio
            </span>
            <strong className="text-sm sm:text-base font-mono text-nordic-gold">
              {stats.chestCount} cofres • {stats.stationCount} mesas
            </strong>
          </div>
          <div className="bg-nordic-card/80 border border-nordic-border rounded-xl p-3">
            <span className="text-[10px] uppercase tracking-wider text-nordic-muted block">
              Resistencia Raid
            </span>
            <strong className="text-sm sm:text-base font-mono text-sky-300">
              {stats.raidEstimate.t5WallsAndDoors} T5 • {stats.raidEstimate.t4WallsAndDoors} T4 ({stats.raidEstimate.t3WallsAndDoors} T3)
            </strong>
          </div>
          <div className="bg-nordic-card/80 border border-nordic-border rounded-xl p-3">
            <span className="text-[10px] uppercase tracking-wider text-nordic-muted block">
              Nivel Defensivo
            </span>
            <strong className="text-sm sm:text-base font-runic text-emerald-300">
              {stats.raidEstimate.defenseTierLabel}
            </strong>
          </div>
        </div>

        {/* Barra de Inventario Real */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-nordic-border/60">
          <div>
            <h3 className="text-base font-runic font-bold text-nordic-text flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-nordic-gold" />
              <span>Coste Real vs Tus Cofres</span>
            </h3>
            <p className="text-xs text-nordic-muted">
              Comparado automáticamente con los materiales que ya registraste en tu Inventario.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSplitByFour(!splitByFour)}
              className={`px-3 py-1.5 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-all ${
                splitByFour
                  ? 'bg-nordic-gold/15 text-nordic-gold border-nordic-gold/50'
                  : 'bg-nordic-card text-nordic-muted border-nordic-border hover:text-nordic-text'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              <span>Dividir entre 4 ({splitByFour ? 'Sí' : 'No'})</span>
            </button>

            {sortedMaterials.length > 0 && (
              <button
                type="button"
                onClick={handleCopyMaterialsList}
                className="px-3 py-1.5 rounded-xl bg-nordic-gold text-black font-bold text-xs flex items-center gap-1.5 hover:bg-nordic-gold/90"
              >
                {copiedMaterials ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedMaterials ? '¡Copiado!' : 'Copiar para Clan'}</span>
              </button>
            )}
          </div>
        </div>

        {sortedMaterials.length === 0 ? (
          <div className="text-center py-8 border border-dashed border-nordic-border rounded-xl text-xs text-nordic-muted">
            Tu terreno está vacío. Selecciona suelos, muros o estaciones arriba para calcular el coste exacto.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {sortedMaterials.map(([matId, totalAmt]) => {
              const meta = KNOWN_MATERIALS[matId];
              const needed = Math.ceil(totalAmt / (splitByFour ? 4 : 1));
              const have = inventory[matId] || 0;
              const missing = Math.max(0, needed - have);
              const pct = needed > 0 ? Math.min(100, Math.round((have / needed) * 100)) : 100;

              return (
                <div
                  key={matId}
                  className="bg-nordic-card/70 border border-nordic-border rounded-xl p-3 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <ItemIcon id={matId} fallbackEmoji={meta?.icon || '📦'} name={meta?.name} size="sm" />
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-nordic-text truncate">
                          {meta ? meta.name : matId}
                        </div>
                        <div className="text-[10px] font-mono text-nordic-muted">
                          Tienes {have.toLocaleString()} / {needed.toLocaleString()}
                        </div>
                      </div>
                    </div>

                    <span
                      className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-md ${
                        missing === 0
                          ? 'bg-emerald-950/60 text-emerald-300 border border-emerald-500/40'
                          : 'bg-rose-950/60 text-rose-300 border border-rose-500/40'
                      }`}
                    >
                      {missing === 0 ? 'Listo' : `Falta ${missing.toLocaleString()}`}
                    </span>
                  </div>

                  <div className="h-1.5 w-full bg-black/50 rounded-full overflow-hidden">
                    <div
                      className={`h-full transition-all ${
                        missing === 0 ? 'bg-emerald-400' : 'bg-nordic-gold'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Modal: Plantillas y Tamaño de Terreno */}
      {showTemplateModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-nordic-surface border border-nordic-gold/50 rounded-2xl max-w-2xl w-full p-5 sm:p-6 space-y-5 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-runic font-bold text-nordic-text">
                Elegir Tamaño de Base y Plantilla
              </h3>
              <button
                type="button"
                onClick={() => setShowTemplateModal(false)}
                className="p-1.5 rounded-lg text-nordic-muted hover:text-nordic-text"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Tamaño */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-nordic-gold uppercase tracking-wider block">
                1. Tamaño del Terreno
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {Object.values(GRID_PRESETS).map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => setModalPreset(preset.id)}
                    className={`p-3 rounded-xl border text-left transition-all ${
                      modalPreset === preset.id
                        ? 'bg-nordic-card border-2 border-nordic-gold'
                        : 'bg-nordic-card/50 border-nordic-border hover:border-nordic-gold/40'
                    }`}
                  >
                    <div className="font-bold text-xs text-nordic-text">{preset.label}</div>
                    <p className="text-[10px] text-nordic-muted mt-1">{preset.description}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* Plantilla */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-nordic-gold uppercase tracking-wider block">
                2. Plantilla Inicial
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {BASE_TEMPLATES.map((tpl) => (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => setModalTemplate(tpl.id)}
                    className={`p-3 rounded-xl border text-left transition-all ${
                      modalTemplate === tpl.id
                        ? 'bg-nordic-card border-2 border-nordic-gold'
                        : 'bg-nordic-card/50 border-nordic-border hover:border-nordic-gold/40'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-xs text-nordic-text">{tpl.name}</span>
                      <span className="text-[10px] px-2 py-0.5 rounded bg-nordic-gold/15 text-nordic-gold">
                        {tpl.tag}
                      </span>
                    </div>
                    <p className="text-[10px] text-nordic-muted mt-1">{tpl.description}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* Nombre opcional */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-nordic-muted block">
                Nombre (opcional al crear nuevo diseño)
              </label>
              <input
                type="text"
                value={newDesignName}
                onChange={(e) => setNewDesignName(e.target.value)}
                placeholder="Ej: Mi Fortaleza Norte"
                maxLength={40}
                className="w-full bg-nordic-card border border-nordic-border rounded-xl px-3 py-2 text-xs text-nordic-text focus:outline-none focus:border-nordic-gold"
              />
            </div>

            <div className="flex flex-wrap justify-end gap-2.5 pt-2 border-t border-nordic-border">
              <button
                type="button"
                onClick={() => {
                  loadTemplateIntoActive(modalTemplate, modalPreset);
                  handleCenterCamera(GRID_PRESETS[modalPreset].size);
                  setShowTemplateModal(false);
                }}
                className="px-4 py-2 rounded-xl bg-nordic-card border border-nordic-gold/50 text-nordic-gold font-semibold text-xs hover:bg-nordic-gold/10"
              >
                Reemplazar Diseño Actual
              </button>
              <button
                type="button"
                onClick={() => {
                  createDesign(newDesignName, modalPreset, modalTemplate);
                  handleCenterCamera(GRID_PRESETS[modalPreset].size);
                  setShowTemplateModal(false);
                }}
                className="px-4 py-2 rounded-xl bg-nordic-gold text-black font-bold text-xs hover:bg-nordic-gold/90"
              >
                Crear Como Nuevo Diseño
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Compartir / Importar Código */}
      {showCodeModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-nordic-surface border border-nordic-gold/50 rounded-2xl max-w-lg w-full p-5 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-runic font-bold text-nordic-text">
                Exportar / Importar Código de Plano
              </h3>
              <button
                type="button"
                onClick={() => setShowCodeModal(false)}
                className="p-1.5 rounded-lg text-nordic-muted hover:text-nordic-text"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-nordic-gold">Tu Código Actual</label>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(shareCode).then(() => {
                      setCopiedCode(true);
                      setTimeout(() => setCopiedCode(false), 2000);
                    });
                  }}
                  className="text-xs text-emerald-300 hover:underline flex items-center gap-1"
                >
                  {copiedCode ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                  {copiedCode ? '¡Copiado!' : 'Copiar Código'}
                </button>
              </div>
              <textarea
                readOnly
                value={shareCode}
                rows={3}
                className="w-full bg-nordic-card border border-nordic-border rounded-xl p-2.5 text-[11px] font-mono text-nordic-muted focus:outline-none"
              />
            </div>

            <div className="space-y-2 pt-2 border-t border-nordic-border">
              <label className="text-xs font-semibold text-nordic-text block">
                Importar Plano de un Compañero
              </label>
              <textarea
                value={importCodeText}
                onChange={(e) => {
                  setImportCodeText(e.target.value);
                  setImportError(null);
                }}
                placeholder="Pega aquí el código FBBASE1:..."
                rows={3}
                className="w-full bg-nordic-card border border-nordic-border rounded-xl p-2.5 text-[11px] font-mono text-nordic-text focus:outline-none focus:border-nordic-gold"
              />
              {importError && <p className="text-xs text-rose-400">{importError}</p>}
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    const decoded = decodeBaseLayout(importCodeText);
                    if (!decoded) {
                      setImportError('El código no es válido o está incompleto.');
                      return;
                    }
                    importDesign(decoded);
                    handleCenterCamera(decoded.size);
                    setShowCodeModal(false);
                  }}
                  className="px-4 py-2 rounded-xl bg-nordic-gold text-black font-bold text-xs hover:bg-nordic-gold/90"
                >
                  Importar Diseño
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
