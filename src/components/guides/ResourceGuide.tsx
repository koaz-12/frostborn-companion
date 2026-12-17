import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { RESOURCE_GUIDES } from '../../data/resourceGuides';
import districtsDataRaw from '../../data/districts.json';
import itemsDataRaw from '../../data/items.json';
import { KNOWN_MATERIALS, RARITY_COLORS } from '../../constants/materials';
import { useInventoryStore } from '../../stores/useInventoryStore';
import {
  DistrictLevel,
  ItemDonation,
  Rarity,
  ResourceGuideCategory,
  ResourceGuideEntry,
  ResourcePriority,
  ResourceUseTag
} from '../../types';
import { ItemIcon, ItemSlot, ItemSlotTone } from '../common/ItemIcon';
import {
  Search,
  X,
  Copy,
  Check,
  MapPin,
  Sparkles,
  ShieldAlert,
  Hammer,
  Castle,
  Swords,
  FlaskConical,
  Skull,
  ArrowLeftRight,
  Home,
  SlidersHorizontal,
  PackageCheck,
  Flame,
  Crown,
  Zap,
  AlertTriangle,
  LayoutGrid,
  List,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';

const districtsData = (districtsDataRaw.levels as unknown) as DistrictLevel[];
const itemsData = itemsDataRaw.items as ItemDonation[];

const RESOURCE_BY_ID: Record<string, ResourceGuideEntry> = Object.fromEntries(
  RESOURCE_GUIDES.map((r) => [r.id, r])
);

const RARITY_LABELS_ES: Record<Rarity, string> = {
  common: 'Común',
  uncommon: 'Verde',
  rare: 'Azul',
  epic: 'Morado',
  legendary: 'Legendario'
};

interface DistrictUsageSummary {
  totalAllLevels: number;
  levelCount: number;
  minLevel: number | null;
  maxLevel: number | null;
  neededForGoal: number;
}

interface MasteryCraftMatch {
  item: ItemDonation;
  resourceQty: number;
  pointsPerResource: number;
}

const EFFICIENCY_ORDER: Record<ItemDonation['efficiencyRating'], number> = {
  top: 0,
  high: 1,
  medium: 2,
  low: 3
};

const CATEGORY_LABELS: Record<
  ResourceGuideCategory | 'all',
  { label: string; spriteId?: string; emoji: string }
> = {
  all: { label: 'Todos', emoji: '📦' },
  cloth: { label: 'Tela y Cuero', spriteId: 'rope', emoji: '🪢' },
  metal: { label: 'Metales', spriteId: 'chain', emoji: '⛓️' },
  wood: { label: 'Maderas', spriteId: 'planks', emoji: '🪵' },
  stone: { label: 'Piedra', spriteId: 'stone_blocks', emoji: '🪨' },
  rare: { label: 'Alquimia y Raros', spriteId: 'sealing_wax', emoji: '🧪' },
  consumable: { label: 'Curación', spriteId: 'bandage', emoji: '🩹' },
  dungeon: { label: 'Odín', spriteId: 'gold_pendant', emoji: '🏛️' },
  special: { label: 'Especiales', spriteId: 'influencePoints', emoji: '🎖️' }
};

const getResourceSlotTone = (res: ResourceGuideEntry): ItemSlotTone => {
  if (res.priority === 'high_value') return 'gold';
  if (res.category === 'dungeon') return 'epic';
  if (res.category === 'rare') return 'rare';
  if (res.priority === 'keep_always') return 'uncommon';
  return 'common';
};

const PRIORITY_META: Record<
  ResourcePriority,
  { label: string; shortLabel: string; badgeClass: string; desc: string }
> = {
  keep_always: {
    label: 'Guardar Siempre',
    shortLabel: 'Guardar',
    badgeClass: 'bg-emerald-950/70 text-emerald-300 border-emerald-500/50',
    desc: 'Se consume constantemente en crafteo, base o Distrito. Nunca lo tires.'
  },
  high_value: {
    label: 'Alto Valor / Escaso',
    shortLabel: 'Escaso',
    badgeClass: 'bg-amber-950/70 text-amber-300 border-amber-500/50',
    desc: 'Difícil de conseguir. Protégelo en tus cofres más seguros contra raids.'
  },
  craft_on_demand: {
    label: 'Fabricar bajo demanda',
    shortLabel: 'Demanda',
    badgeClass: 'bg-sky-950/70 text-sky-300 border-sky-500/50',
    desc: 'Conviene mantener su materia prima y fabricarlo solo cuando lo vayas a usar.'
  },
  common_farm: {
    label: 'Común / Fácil de farmear',
    shortLabel: 'Común',
    badgeClass: 'bg-slate-800/80 text-slate-300 border-slate-600/60',
    desc: 'Abundante en zonas iniciales. Procésalo en mesas para ahorrar espacio en cofres.'
  }
};

const USE_TAG_META: Record<
  ResourceUseTag,
  { label: string; badgeClass: string; icon: React.ReactNode }
> = {
  craft: {
    label: 'Crafteo',
    badgeClass: 'bg-blue-950/60 text-blue-300 border-blue-700/50',
    icon: <Hammer className="w-3 h-3" />
  },
  base: {
    label: 'Base',
    badgeClass: 'bg-emerald-950/60 text-emerald-300 border-emerald-700/50',
    icon: <Home className="w-3 h-3" />
  },
  district: {
    label: 'Distrito',
    badgeClass: 'bg-amber-950/60 text-amber-300 border-amber-700/50',
    icon: <Castle className="w-3 h-3" />
  },
  raid: {
    label: 'Raids / PvP',
    badgeClass: 'bg-red-950/60 text-red-300 border-red-700/50',
    icon: <Swords className="w-3 h-3" />
  },
  alchemy: {
    label: 'Alquimia',
    badgeClass: 'bg-purple-950/60 text-purple-300 border-purple-700/50',
    icon: <FlaskConical className="w-3 h-3" />
  },
  dungeon: {
    label: 'Odín / Mazmorras',
    badgeClass: 'bg-indigo-950/60 text-indigo-300 border-indigo-700/50',
    icon: <Skull className="w-3 h-3" />
  },
  trade: {
    label: 'Trueque',
    badgeClass: 'bg-teal-950/60 text-teal-300 border-teal-700/50',
    icon: <ArrowLeftRight className="w-3 h-3" />
  }
};

const QUICK_FEATURED_IDS = [
  'rope',
  'chain',
  'forged_fasteners',
  'bone_fastener',
  'nails',
  'leather_strips',
  'thick_fabric',
  'resin',
  'pliers'
];

export const ResourceGuide: React.FC = () => {
  const { districtCurrentLevel, districtTargetLevel, inventory, skippedLevels } =
    useInventoryStore();

  const topAnchorRef = useRef<HTMLDivElement>(null);
  const modalBodyRef = useRef<HTMLDivElement>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<ResourceGuideCategory | 'all'>('all');
  const [selectedUseTag, setSelectedUseTag] = useState<ResourceUseTag | 'all'>('all');
  const [selectedPriority, setSelectedPriority] = useState<ResourcePriority | 'all'>('all');
  const [onlyMasteryCraftables, setOnlyMasteryCraftables] = useState(false);
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [viewMode, setViewMode] = useState<'compact' | 'detailed'>('compact');
  const [currentPage, setCurrentPage] = useState(1);

  const [selectedResource, setSelectedResource] = useState<ResourceGuideEntry | null>(null);
  const [modalTab, setModalTab] = useState<'mastery' | 'uses' | 'source'>('mastery');
  const [altarMultiplier, setAltarMultiplier] = useState<1 | 2>(1);
  const [modalRarityFilter, setModalRarityFilter] = useState<Rarity | 'all'>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Reset to page 1 when filters or viewMode change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, selectedCategory, selectedUseTag, selectedPriority, onlyMasteryCraftables, viewMode]);

  // Lock background page scroll & support Escape key when modal is open
  useEffect(() => {
    if (!selectedResource) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedResource(null);
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [selectedResource]);

  // Precalculate Mastery-Point craftables for every resource directly from items.json
  const masteryCraftsByResource = useMemo(() => {
    const map: Record<string, MasteryCraftMatch[]> = {};

    for (const item of itemsData) {
      if (!item.craftRecipe || item.masteryPoints <= 0) continue;
      for (const [matId, qty] of Object.entries(item.craftRecipe)) {
        if (!qty || qty <= 0) continue;
        if (!map[matId]) map[matId] = [];
        map[matId].push({
          item,
          resourceQty: qty,
          pointsPerResource: item.masteryPoints / qty
        });
      }
    }

    for (const list of Object.values(map)) {
      list.sort((a, b) => {
        const effDiff =
          EFFICIENCY_ORDER[a.item.efficiencyRating] - EFFICIENCY_ORDER[b.item.efficiencyRating];
        if (effDiff !== 0) return effDiff;
        return b.pointsPerResource - a.pointsPerResource;
      });
    }

    return map;
  }, []);

  // Precalculate live District usage for every resource across levels 1-184 and user's current goal
  const districtUsageMap = useMemo(() => {
    const map: Record<string, DistrictUsageSummary> = {};

    const ensure = (id: string) => {
      if (!map[id]) {
        map[id] = {
          totalAllLevels: 0,
          levelCount: 0,
          minLevel: null,
          maxLevel: null,
          neededForGoal: 0
        };
      }
      return map[id];
    };

    for (const lvl of districtsData) {
      const inGoalRange =
        lvl.level > districtCurrentLevel &&
        lvl.level <= districtTargetLevel &&
        !skippedLevels.includes(lvl.level);

      for (const [matId, qty] of Object.entries(lvl.requirements.materials || {})) {
        if (!qty || qty <= 0) continue;
        const entry = ensure(matId);
        entry.totalAllLevels += qty;
        entry.levelCount += 1;
        entry.minLevel = entry.minLevel === null ? lvl.level : Math.min(entry.minLevel, lvl.level);
        entry.maxLevel = entry.maxLevel === null ? lvl.level : Math.max(entry.maxLevel, lvl.level);
        if (inGoalRange) {
          entry.neededForGoal += qty;
        }
      }

      if (lvl.requirements.influencePoints > 0) {
        const entry = ensure('influencePoints');
        entry.totalAllLevels += lvl.requirements.influencePoints;
        entry.levelCount += 1;
        entry.minLevel = entry.minLevel === null ? lvl.level : Math.min(entry.minLevel, lvl.level);
        entry.maxLevel = entry.maxLevel === null ? lvl.level : Math.max(entry.maxLevel, lvl.level);
        if (inGoalRange) {
          entry.neededForGoal += lvl.requirements.influencePoints;
        }
      }
    }

    return map;
  }, [districtCurrentLevel, districtTargetLevel, skippedLevels]);

  const openResourceModal = (res: ResourceGuideEntry) => {
    const hasMastery = (masteryCraftsByResource[res.id] || []).length > 0;
    setSelectedResource(res);
    setModalTab(hasMastery ? 'mastery' : 'uses');
    setModalRarityFilter('all');
    requestAnimationFrame(() => {
      if (modalBodyRef.current) modalBodyRef.current.scrollTop = 0;
    });
  };

  // Filtered resource list
  const filteredResources = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return RESOURCE_GUIDES.filter((res) => {
      const masteryMatches = masteryCraftsByResource[res.id] || [];
      if (onlyMasteryCraftables && masteryMatches.length === 0) return false;
      if (selectedCategory !== 'all' && res.category !== selectedCategory) return false;
      if (selectedPriority !== 'all' && res.priority !== selectedPriority) return false;
      if (selectedUseTag !== 'all' && !res.uses.some((u) => u.tag === selectedUseTag)) {
        return false;
      }

      if (q) {
        const matchName = res.name.toLowerCase().includes(q);
        const matchEn = res.nameEn ? res.nameEn.toLowerCase().includes(q) : false;
        const matchSummary = res.summary.toLowerCase().includes(q);
        const matchUses = res.uses.some(
          (u) => u.title.toLowerCase().includes(q) || u.detail.toLowerCase().includes(q)
        );
        const matchHow = res.howToGet.some((h) => h.toLowerCase().includes(q));
        const matchMasteryItem = masteryMatches.some(
          (m) =>
            m.item.name.toLowerCase().includes(q) || m.item.nameEn.toLowerCase().includes(q)
        );
        if (
          !matchName &&
          !matchEn &&
          !matchSummary &&
          !matchUses &&
          !matchHow &&
          !matchMasteryItem
        ) {
          return false;
        }
      }

      return true;
    });
  }, [
    searchQuery,
    selectedCategory,
    selectedUseTag,
    selectedPriority,
    onlyMasteryCraftables,
    masteryCraftsByResource
  ]);

  // Tight page size so grid + pagination are immediately visible without long scrolling
  const pageSize = viewMode === 'compact' ? 12 : 8;
  const totalPages = Math.max(1, Math.ceil(filteredResources.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedResources = filteredResources.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize
  );

  const changePage = (nextPage: number) => {
    setCurrentPage(Math.max(1, Math.min(totalPages, nextPage)));
    topAnchorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const featuredResources = useMemo(
    () =>
      QUICK_FEATURED_IDS.map((id) => RESOURCE_GUIDES.find((r) => r.id === id)).filter(
        Boolean
      ) as ResourceGuideEntry[],
    []
  );

  const totalMasteryResourcesCount = useMemo(
    () => RESOURCE_GUIDES.filter((r) => (masteryCraftsByResource[r.id] || []).length > 0).length,
    [masteryCraftsByResource]
  );

  const handleCopyGuide = async (res: ResourceGuideEntry) => {
    const dist = districtUsageMap[res.id];
    const prio = PRIORITY_META[res.priority];
    const masteryList = masteryCraftsByResource[res.id] || [];

    const lines = [
      `📦 ${res.name.toUpperCase()}${res.nameEn ? ` (${res.nameEn})` : ''} — Guía Frostborn`,
      `🔖 Prioridad: ${prio.label}`,
      `💡 Resumen: ${res.summary}`,
      ...(masteryList.length > 0
        ? [
            '',
            `🔥 CRAFTEOS QUE DAN PUNTOS DE MAESTRÍA (Altar Nvl ${altarMultiplier}):`,
            ...masteryList.map((m) => {
              const pts = m.item.masteryPoints * altarMultiplier;
              const ratio = (pts / m.resourceQty).toFixed(1);
              return `• ${m.item.name} [${RARITY_LABELS_ES[m.item.rarity]}]: ${pts} pts (usa ${m.resourceQty} ${res.name} → ${ratio} pts/un.)`;
            })
          ]
        : []),
      '',
      '🛠️ TODAS SUS UTILIDADES:',
      ...res.uses.map((u) => `• [${USE_TAG_META[u.tag].label}] ${u.title}: ${u.detail}`),
      '',
      '📍 DÓNDE CONSEGUIRLO:',
      ...res.howToGet.map((h) => `• ${h}`),
      ...(dist
        ? [
            '',
            `🏰 DISTRITO (NUEVO HEIM): Pide ${dist.totalAllLevels.toLocaleString()} un. en total (${dist.levelCount} niveles, del Nvl ${dist.minLevel} al ${dist.maxLevel}).`
          ]
        : []),
      '',
      `🔥 Consejo Pro: ${res.proTip}`
    ];

    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopiedId(res.id);
      setTimeout(() => setCopiedId(null), 2500);
    } catch {
      // Fallback silencioso
    }
  };

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('all');
    setSelectedUseTag('all');
    setSelectedPriority('all');
    setOnlyMasteryCraftables(false);
  };

  const advancedFilterCount =
    (selectedPriority !== 'all' ? 1 : 0) + (selectedUseTag !== 'all' ? 1 : 0);

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    selectedCategory !== 'all' ||
    advancedFilterCount > 0 ||
    onlyMasteryCraftables;

  const selectedMasteryCrafts = selectedResource
    ? masteryCraftsByResource[selectedResource.id] || []
    : [];

  const filteredModalMasteryCrafts = selectedMasteryCrafts.filter(
    (m) => modalRarityFilter === 'all' || m.item.rarity === modalRarityFilter
  );

  // Compute visible compact page buttons (max 5 page numbers around current)
  const visiblePageNumbers = useMemo(() => {
    const pages: number[] = [];
    const start = Math.max(1, safePage - 2);
    const end = Math.min(totalPages, start + 4);
    const adjustedStart = Math.max(1, end - 4);
    for (let i = adjustedStart; i <= end; i++) pages.push(i);
    return pages;
  }, [safePage, totalPages]);

  const modalContent = selectedResource
    ? createPortal(
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center p-2.5 sm:p-4 bg-black/80 backdrop-blur-sm overscroll-contain"
          onClick={() => setSelectedResource(null)}
          role="dialog"
          aria-modal="true"
          aria-label={`Ficha de ${selectedResource.name}`}
        >
          <div
            className="bg-nordic-surface border-2 border-nordic-gold/60 rounded-2xl max-w-2xl w-full shadow-2xl relative flex flex-col max-h-[86vh] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Cabecera fija del Modal (no se mueve al scrollear) */}
            <div className="p-4 sm:p-5 pb-3 border-b border-nordic-border bg-[#0c1422] flex-shrink-0 space-y-3">
              <div className="flex items-start justify-between gap-2.5">
                <div className="flex items-center gap-3 min-w-0">
                  <ItemSlot
                    id={selectedResource.id}
                    fallbackEmoji={selectedResource.icon}
                    name={selectedResource.name}
                    size="lg"
                    tone={getResourceSlotTone(selectedResource)}
                  />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <h3 className="text-base sm:text-xl font-runic font-bold text-nordic-text truncate">
                        {selectedResource.name}
                      </h3>
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded-full border font-semibold ${
                          PRIORITY_META[selectedResource.priority].badgeClass
                        }`}
                      >
                        {PRIORITY_META[selectedResource.priority].shortLabel}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-nordic-muted mt-0.5">
                      {selectedResource.nameEn && (
                        <span className="font-mono">{selectedResource.nameEn}</span>
                      )}
                      <span>•</span>
                      <span>{CATEGORY_LABELS[selectedResource.category].label}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 flex-shrink-0">
                  <button
                    onClick={() => handleCopyGuide(selectedResource)}
                    className="px-2.5 py-1.5 rounded-lg bg-nordic-card hover:bg-nordic-border border border-nordic-border text-xs text-nordic-text flex items-center gap-1.5 transition-colors"
                    title="Copiar guía para compartir en Discord o WhatsApp"
                  >
                    {copiedId === selectedResource.id ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        <span className="text-emerald-400 font-semibold hidden sm:inline">Copiado</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5 text-nordic-gold" />
                        <span className="hidden sm:inline">Copiar</span>
                      </>
                    )}
                  </button>
                  <button
                    onClick={() => setSelectedResource(null)}
                    className="p-1.5 rounded-lg bg-nordic-card hover:bg-nordic-border text-nordic-muted hover:text-nordic-text transition-colors"
                    aria-label="Cerrar ficha"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Pestañas internas del Modal (eliminan el scroll largo dentro de la ficha) */}
              <div className="grid grid-cols-3 gap-1 p-1 rounded-xl nordic-tab-rail">
                <button
                  type="button"
                  onClick={() => {
                    setModalTab('mastery');
                    if (modalBodyRef.current) modalBodyRef.current.scrollTop = 0;
                  }}
                  className={`py-1.5 px-2 rounded-lg text-[11px] sm:text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
                    modalTab === 'mastery'
                      ? 'nordic-tab-active'
                      : 'text-nordic-muted hover:text-nordic-text'
                  }`}
                >
                  <ItemIcon id="mastery_points" fallbackEmoji="🔥" size="xs" />
                  <span>Maestría ({selectedMasteryCrafts.length})</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setModalTab('uses');
                    if (modalBodyRef.current) modalBodyRef.current.scrollTop = 0;
                  }}
                  className={`py-1.5 px-2 rounded-lg text-[11px] sm:text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
                    modalTab === 'uses'
                      ? 'nordic-tab-active'
                      : 'text-nordic-muted hover:text-nordic-text'
                  }`}
                >
                  <Hammer className="w-3.5 h-3.5" />
                  <span>Usos ({selectedResource.uses.length})</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setModalTab('source');
                    if (modalBodyRef.current) modalBodyRef.current.scrollTop = 0;
                  }}
                  className={`py-1.5 px-2 rounded-lg text-[11px] sm:text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
                    modalTab === 'source'
                      ? 'nordic-tab-active'
                      : 'text-nordic-muted hover:text-nordic-text'
                  }`}
                >
                  <MapPin className="w-3.5 h-3.5" />
                  <span>Dónde hallar</span>
                </button>
              </div>
            </div>

            {/* Cuerpo scrolleable independiente del Modal */}
            <div
              ref={modalBodyRef}
              className="p-4 sm:p-5 overflow-y-auto overscroll-contain space-y-3.5 flex-1"
            >
              {/* TAB 1: CRAFTEOS DE PUNTOS DE MAESTRÍA */}
              {modalTab === 'mastery' && (
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs text-nordic-muted">
                      Equipo crafteable para el Altar de Odín (100% durabilidad):
                    </span>
                    {selectedMasteryCrafts.length > 0 && (
                      <div className="flex items-center gap-1 bg-nordic-card p-1 rounded-xl border border-nordic-border">
                        <button
                          onClick={() => setAltarMultiplier(1)}
                          className={`px-2 py-0.5 rounded-lg text-[11px] font-bold transition-colors ${
                            altarMultiplier === 1
                              ? 'bg-nordic-gold text-black'
                              : 'text-nordic-muted hover:text-nordic-text'
                          }`}
                        >
                          Altar Nvl 1 (×1)
                        </button>
                        <button
                          onClick={() => setAltarMultiplier(2)}
                          className={`px-2 py-0.5 rounded-lg text-[11px] font-bold transition-colors ${
                            altarMultiplier === 2
                              ? 'bg-nordic-gold text-black'
                              : 'text-nordic-muted hover:text-nordic-text'
                          }`}
                        >
                          Altar Nvl 2 (×2)
                        </button>
                      </div>
                    )}
                  </div>

                  {selectedMasteryCrafts.length === 0 ? (
                    <div className="text-xs text-nordic-muted bg-nordic-card/60 rounded-xl p-4 border border-nordic-border/70 flex items-center gap-2.5">
                      <Flame className="w-4 h-4 text-nordic-muted flex-shrink-0" />
                      <span>
                        Este recurso no se usa directamente para fabricar armas/armaduras de Puntos de Maestría. Revisa la pestaña <strong>Usos</strong> para ver dónde sí brilla.
                      </span>
                    </div>
                  ) : (
                    <>
                      {new Set(selectedMasteryCrafts.map((m) => m.item.rarity)).size > 1 && (
                        <div className="flex flex-wrap gap-1.5">
                          <button
                            onClick={() => setModalRarityFilter('all')}
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors ${
                              modalRarityFilter === 'all'
                                ? 'bg-nordic-gold text-black border-nordic-gold'
                                : 'bg-nordic-card text-nordic-muted border-nordic-border hover:text-nordic-text'
                            }`}
                          >
                            Todas ({selectedMasteryCrafts.length})
                          </button>
                          {(['common', 'uncommon', 'rare', 'epic'] as Rarity[]).map((rar) => {
                            const count = selectedMasteryCrafts.filter(
                              (m) => m.item.rarity === rar
                            ).length;
                            if (count === 0) return null;
                            const active = modalRarityFilter === rar;
                            return (
                              <button
                                key={rar}
                                onClick={() => setModalRarityFilter(rar)}
                                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors ${
                                  active
                                    ? 'bg-nordic-gold text-black border-nordic-gold'
                                    : 'bg-nordic-card text-nordic-muted border-nordic-border hover:text-nordic-text'
                                }`}
                              >
                                {RARITY_LABELS_ES[rar]} ({count})
                              </button>
                            );
                          })}
                        </div>
                      )}

                      <div className="space-y-2">
                        {filteredModalMasteryCrafts.map(({ item, resourceQty }) => {
                          const rarityStyle = RARITY_COLORS[item.rarity] || RARITY_COLORS.common;
                          const effectivePts = item.masteryPoints * altarMultiplier;
                          const ptsPerUnit = (effectivePts / resourceQty).toFixed(1);
                          const inStock = inventory[selectedResource.id] || 0;
                          const craftableFromStock = Math.floor(inStock / resourceQty);

                          return (
                            <div
                              key={item.id}
                              className={`rounded-xl border p-3 space-y-2 ${
                                item.efficiencyRating === 'top'
                                  ? 'bg-nordic-card/90 border-amber-500/60'
                                  : 'bg-nordic-card/65 border-nordic-border'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <div className="flex items-center gap-2.5 min-w-0">
                                  <ItemSlot
                                    id={item.id}
                                    fallbackEmoji={item.icon || '⚔️'}
                                    name={item.name}
                                    size="sm"
                                    tone={item.rarity}
                                  />
                                  <div className="min-w-0">
                                    <div className="flex flex-wrap items-center gap-1.5">
                                      <span className="font-bold text-xs sm:text-sm text-nordic-text truncate">
                                        {item.name}
                                      </span>
                                      <span
                                        className={`text-[9px] px-1.5 py-0.5 rounded font-semibold uppercase ${rarityStyle.badge}`}
                                      >
                                        {RARITY_LABELS_ES[item.rarity]}
                                      </span>
                                      {item.efficiencyRating === 'top' && (
                                        <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/50 font-semibold flex items-center gap-0.5">
                                          <Crown className="w-2.5 h-2.5" /> TOP
                                        </span>
                                      )}
                                      {item.efficiencyRating === 'high' && (
                                        <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/40 font-semibold flex items-center gap-0.5">
                                          <Zap className="w-2.5 h-2.5" /> Rentable
                                        </span>
                                      )}
                                      {item.efficiencyRating === 'low' && (
                                        <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-red-950/40 text-red-300 border border-red-800/40 font-semibold flex items-center gap-0.5">
                                          <AlertTriangle className="w-2.5 h-2.5" /> Caro
                                        </span>
                                      )}
                                    </div>
                                    <div className="text-[11px] text-nordic-muted">
                                      Pide <strong className="text-nordic-gold font-mono">{resourceQty}</strong> →{' '}
                                      <strong className="text-emerald-300 font-mono">{ptsPerUnit} pts</strong>/un.
                                      {craftableFromStock > 0 && (
                                        <span className="ml-1.5 text-emerald-400 font-mono">
                                          (Stock: {craftableFromStock} un.)
                                        </span>
                                      )}
                                    </div>
                                  </div>
                                </div>

                                <span className="font-runic font-bold text-sm sm:text-base text-nordic-gold flex items-center gap-1 flex-shrink-0">
                                  <ItemIcon id="mastery_points" fallbackEmoji="🔥" size="xs" />
                                  <span>{effectivePts.toLocaleString()}</span>
                                </span>
                              </div>

                              {item.craftRecipe && (
                                <div className="flex flex-wrap items-center gap-1 pt-1.5 border-t border-nordic-border/50">
                                  {Object.entries(item.craftRecipe).map(([matId, qty]) => {
                                    const isCurrent = matId === selectedResource.id;
                                    const linkedRes = RESOURCE_BY_ID[matId];
                                    const fallbackMeta = KNOWN_MATERIALS[matId];
                                    const label = linkedRes?.name || fallbackMeta?.name || matId;
                                    const emoji = linkedRes?.icon || fallbackMeta?.icon || '📦';

                                    return (
                                      <button
                                        key={matId}
                                        type="button"
                                        disabled={isCurrent || !linkedRes}
                                        onClick={() => linkedRes && openResourceModal(linkedRes)}
                                        title={
                                          isCurrent
                                            ? 'Recurso actual'
                                            : linkedRes
                                            ? `Ver ficha de ${label}`
                                            : label
                                        }
                                        className={`px-1.5 py-0.5 rounded text-[10px] font-mono border flex items-center gap-1 transition-colors ${
                                          isCurrent
                                            ? 'bg-amber-500/20 text-nordic-gold border-amber-500/60 font-bold cursor-default'
                                            : linkedRes
                                            ? 'bg-nordic-surface text-nordic-text border-nordic-border hover:border-nordic-ice/70 hover:text-nordic-ice cursor-pointer'
                                            : 'bg-nordic-surface text-nordic-muted border-nordic-border cursor-default'
                                        }`}
                                      >
                                        <ItemIcon id={matId} fallbackEmoji={emoji} name={label} size="xs" />
                                        <span>{label}:</span>
                                        <strong>{qty}</strong>
                                      </button>
                                    );
                                  })}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </>
                  )}
                </div>
              )}

              {/* TAB 2: UTILIDADES + DISTRITO & COFRES */}
              {modalTab === 'uses' && (
                <div className="space-y-3">
                  <div className="bg-nordic-card/70 rounded-xl p-3 border border-nordic-border space-y-1">
                    <p className="text-xs sm:text-sm text-nordic-text leading-relaxed">
                      {selectedResource.summary}
                    </p>
                    <p className="text-[11px] text-nordic-muted flex items-center gap-1.5">
                      <ShieldAlert className="w-3.5 h-3.5 text-nordic-gold flex-shrink-0" />
                      <span>
                        <strong>Veredicto:</strong> {PRIORITY_META[selectedResource.priority].desc}
                      </span>
                    </p>
                  </div>

                  {(() => {
                    const dist = districtUsageMap[selectedResource.id];
                    const tracksStock = Boolean(KNOWN_MATERIALS[selectedResource.id]);
                    const inStock = inventory[selectedResource.id] || 0;
                    if (!dist && !tracksStock) return null;

                    return (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {dist && (
                          <div className="bg-amber-950/20 border border-amber-700/40 rounded-xl p-3 space-y-0.5">
                            <span className="text-[10px] uppercase font-bold text-amber-300 tracking-wider flex items-center gap-1.5">
                              <Castle className="w-3.5 h-3.5" />
                              Distrito (Nuevo Heim)
                            </span>
                            <div className="text-xs text-nordic-text">
                              Total Nvl 1–184:{' '}
                              <strong className="text-nordic-gold font-mono">
                                {dist.totalAllLevels.toLocaleString()}
                              </strong>{' '}
                              ({dist.levelCount} nvls)
                            </div>
                            <div className="text-[11px] text-nordic-muted">
                              Meta ({districtCurrentLevel}→{districtTargetLevel}):{' '}
                              <strong className="text-nordic-ice font-mono">
                                {dist.neededForGoal.toLocaleString()} un.
                              </strong>
                            </div>
                          </div>
                        )}

                        {tracksStock && (
                          <div className="bg-emerald-950/20 border border-emerald-700/40 rounded-xl p-3 flex flex-col justify-center space-y-0.5">
                            <span className="text-[10px] uppercase font-bold text-emerald-300 tracking-wider flex items-center gap-1.5">
                              <PackageCheck className="w-3.5 h-3.5" />
                              Tu Stock en Cofres
                            </span>
                            <div className="text-sm font-mono font-bold text-emerald-400">
                              {inStock.toLocaleString()} unidades
                            </div>
                            {dist && dist.neededForGoal > 0 && (
                              <div className="text-[11px] text-nordic-muted">
                                {inStock >= dist.neededForGoal
                                  ? 'Meta del Distrito cubierta'
                                  : `Faltan ${(dist.neededForGoal - inStock).toLocaleString()} para tu meta`}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })()}

                  <div className="space-y-2">
                    {selectedResource.uses.map((use, idx) => {
                      const tagMeta = USE_TAG_META[use.tag];
                      return (
                        <div
                          key={idx}
                          className="bg-nordic-card/60 rounded-xl p-3 border border-nordic-border/80 flex flex-col gap-1"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-bold text-xs sm:text-sm text-nordic-text">
                              {use.title}
                            </span>
                            <span
                              className={`text-[10px] px-2 py-0.5 rounded border font-semibold flex items-center gap-1 ${tagMeta.badgeClass}`}
                            >
                              {tagMeta.icon}
                              <span>{tagMeta.label}</span>
                            </span>
                          </div>
                          <p className="text-xs text-nordic-muted leading-relaxed">{use.detail}</p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* TAB 3: DÓNDE CONSEGUIRLO + CONSEJO PRO */}
              {modalTab === 'source' && (
                <div className="space-y-3">
                  <div className="space-y-2">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-nordic-ice flex items-center gap-1.5">
                      <MapPin className="w-4 h-4" />
                      Dónde Conseguirlo / Cómo Fabricarlo
                    </h4>
                    <ul className="bg-nordic-card/60 rounded-xl p-3.5 border border-nordic-border/80 space-y-2">
                      {selectedResource.howToGet.map((src, idx) => (
                        <li key={idx} className="text-xs sm:text-sm text-nordic-text flex items-start gap-2">
                          <span className="text-nordic-ice font-bold">•</span>
                          <span>{src}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="bg-gradient-to-r from-amber-950/35 to-nordic-card border border-amber-500/40 rounded-xl p-3.5">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-amber-300 block mb-1">
                      Consejo de Veterano
                    </span>
                    <p className="text-xs sm:text-sm text-amber-100/90 leading-relaxed">
                      {selectedResource.proTip}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>,
        document.body
      )
    : null;

  return (
    <div ref={topAnchorRef} className="space-y-3 scroll-mt-20">
      {/* Barra Unificada Compacta */}
      <div className="nordic-panel rounded-2xl p-3 space-y-2.5">
        {/* Fila 1: Buscador + Botones de acción */}
        <div className="flex flex-col sm:flex-row gap-2">
          <div className="flex-1 relative">
            <Search className="w-4 h-4 text-nordic-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar recurso, arma o uso (ej: Cuerda, Cadena, Bomba)..."
              aria-label="Buscar recurso o utilidad"
              className="w-full bg-nordic-card border border-nordic-border rounded-xl pl-9 pr-8 py-2 text-xs sm:text-sm text-nordic-text placeholder:text-nordic-muted/70 focus:outline-none focus:border-nordic-gold transition-colors"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-nordic-muted hover:text-nordic-text"
                aria-label="Limpiar búsqueda"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setOnlyMasteryCraftables(!onlyMasteryCraftables)}
              className={`flex-1 sm:flex-initial px-3 py-2 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-all whitespace-nowrap ${
                onlyMasteryCraftables
                  ? 'nordic-tab-active border-nordic-gold'
                  : 'bg-amber-950/30 hover:bg-amber-950/50 text-amber-300 border-amber-500/40'
              }`}
              title="Mostrar solo recursos que craftean armas/armaduras de Puntos de Maestría"
            >
              <ItemIcon id="mastery_points" fallbackEmoji="🔥" size="xs" />
              <span>Maestría ({totalMasteryResourcesCount})</span>
            </button>

            <button
              onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
              className={`px-3 py-2 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                showAdvancedFilters || advancedFilterCount > 0
                  ? 'bg-nordic-ice/15 text-nordic-ice border-nordic-ice/50'
                  : 'bg-nordic-card text-nordic-muted hover:text-nordic-text border-nordic-border'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Filtros</span>
              {advancedFilterCount > 0 && (
                <span className="px-1.5 py-0.2 rounded-full bg-nordic-ice text-black text-[10px] font-bold">
                  {advancedFilterCount}
                </span>
              )}
            </button>

            {/* Toggle Vista Compacta vs Detallada */}
            <div className="flex items-center p-0.5 rounded-xl bg-nordic-card border border-nordic-border">
              <button
                type="button"
                onClick={() => setViewMode('compact')}
                className={`p-1.5 rounded-lg transition-colors ${
                  viewMode === 'compact'
                    ? 'bg-nordic-gold text-black'
                    : 'text-nordic-muted hover:text-nordic-text'
                }`}
                title="Vista compacta tipo inventario"
                aria-label="Vista compacta"
              >
                <LayoutGrid className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('detailed')}
                className={`p-1.5 rounded-lg transition-colors ${
                  viewMode === 'detailed'
                    ? 'bg-nordic-gold text-black'
                    : 'text-nordic-muted hover:text-nordic-text'
                }`}
                title="Vista detallada"
                aria-label="Vista detallada"
              >
                <List className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Fila 2: Categorías en una sola fila deslizable */}
        <div className="flex overflow-x-auto gap-1.5 scrollbar-none pb-0.5">
          {(Object.keys(CATEGORY_LABELS) as (ResourceGuideCategory | 'all')[]).map((catKey) => {
            const meta = CATEGORY_LABELS[catKey];
            const isActive = selectedCategory === catKey;
            return (
              <button
                key={catKey}
                onClick={() => setSelectedCategory(catKey)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap flex items-center gap-1.5 transition-all border ${
                  isActive
                    ? 'nordic-tab-active border-nordic-gold'
                    : 'bg-nordic-card/80 text-nordic-muted hover:text-nordic-text border-nordic-border'
                }`}
              >
                {meta.spriteId ? (
                  <ItemIcon id={meta.spriteId} fallbackEmoji={meta.emoji} size="xs" />
                ) : (
                  <Sparkles className="w-3.5 h-3.5" />
                )}
                <span>{meta.label}</span>
              </button>
            );
          })}
        </div>

        {/* Fila 3: Accesos rápidos populares */}
        <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none pt-1.5 border-t border-nordic-border/50">
          <span className="text-[10px] uppercase tracking-wider font-semibold text-nordic-muted whitespace-nowrap mr-0.5">
            Populares:
          </span>
          {featuredResources.map((res) => (
            <button
              key={res.id}
              onClick={() => openResourceModal(res)}
              className="px-2 py-1 rounded-lg bg-nordic-card/70 hover:bg-nordic-card border border-nordic-border/80 hover:border-nordic-gold/60 text-[11px] text-nordic-text font-medium flex items-center gap-1 whitespace-nowrap transition-colors"
            >
              <ItemIcon id={res.id} fallbackEmoji={res.icon} name={res.name} size="xs" />
              <span>{res.name}</span>
            </button>
          ))}
        </div>

        {/* Panel plegable de filtros avanzados */}
        {showAdvancedFilters && (
          <div className="pt-2.5 border-t border-nordic-border/60 space-y-2.5 animate-fade-in">
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={selectedPriority}
                onChange={(e) => setSelectedPriority(e.target.value as ResourcePriority | 'all')}
                aria-label="Filtrar por prioridad de guardado"
                className="bg-nordic-card border border-nordic-border rounded-lg px-2.5 py-1.5 text-xs text-nordic-text focus:outline-none focus:border-nordic-gold"
              >
                <option value="all">Todas las prioridades</option>
                <option value="keep_always">Guardar Siempre</option>
                <option value="high_value">Alto Valor / Escaso</option>
                <option value="craft_on_demand">Fabricar bajo demanda</option>
                <option value="common_farm">Común / Fácil farmeo</option>
              </select>

              {hasActiveFilters && (
                <button
                  onClick={resetFilters}
                  className="px-2.5 py-1.5 rounded-lg bg-nordic-card hover:bg-nordic-border border border-nordic-border text-xs text-nordic-gold font-semibold"
                >
                  Limpiar todos los filtros
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                onClick={() => setSelectedUseTag('all')}
                className={`px-2 py-1 rounded-md text-[11px] font-medium border transition-colors ${
                  selectedUseTag === 'all'
                    ? 'bg-nordic-ice/20 text-nordic-ice border-nordic-ice/60 font-bold'
                    : 'bg-nordic-card text-nordic-muted hover:text-nordic-text border-nordic-border'
                }`}
              >
                Todos los usos
              </button>
              {(Object.keys(USE_TAG_META) as ResourceUseTag[]).map((tagKey) => {
                const meta = USE_TAG_META[tagKey];
                const isActive = selectedUseTag === tagKey;
                return (
                  <button
                    key={tagKey}
                    onClick={() => setSelectedUseTag(isActive ? 'all' : tagKey)}
                    className={`px-2 py-1 rounded-md text-[11px] font-medium border flex items-center gap-1 transition-colors ${
                      isActive
                        ? 'bg-nordic-gold/20 text-nordic-gold border-nordic-gold font-bold'
                        : 'bg-nordic-card text-nordic-muted hover:text-nordic-text border-nordic-border'
                    }`}
                  >
                    {meta.icon}
                    <span>{meta.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Barra de estado + paginación visible de inmediato arriba */}
      <div className="flex items-center justify-between gap-2 text-xs text-nordic-muted px-1">
        <div className="flex items-center gap-2">
          <span>
            <strong className="text-nordic-text">{filteredResources.length}</strong> recursos
            {totalPages > 1 && (
              <span className="ml-1 font-mono text-[11px] text-nordic-gold">
                • Pág. {safePage}/{totalPages}
              </span>
            )}
          </span>
          {hasActiveFilters && (
            <button
              onClick={resetFilters}
              className="text-[11px] text-nordic-gold hover:underline font-medium"
            >
              Resetear
            </button>
          )}
        </div>

        {totalPages > 1 && (
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => changePage(safePage - 1)}
              disabled={safePage <= 1}
              className="p-1.5 rounded-lg bg-nordic-surface border border-nordic-border text-nordic-text disabled:opacity-35 hover:border-nordic-gold/60 transition-colors"
              aria-label="Página anterior"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <span className="px-2 font-mono text-[11px] text-nordic-gold font-bold">
              {safePage} / {totalPages}
            </span>
            <button
              type="button"
              onClick={() => changePage(safePage + 1)}
              disabled={safePage >= totalPages}
              className="p-1.5 rounded-lg bg-nordic-surface border border-nordic-border text-nordic-text disabled:opacity-35 hover:border-nordic-gold/60 transition-colors"
              aria-label="Página siguiente"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* Cuadrícula de Recursos (12 por página en compacta = cabe en 1 pantalla) */}
      {paginatedResources.length === 0 ? (
        <div className="nordic-panel rounded-2xl p-8 text-center space-y-3">
          <p className="text-sm text-nordic-muted">
            No encontramos ningún recurso que coincida con tu búsqueda o filtros.
          </p>
          <button
            onClick={resetFilters}
            className="px-4 py-2 rounded-xl nordic-tab-active text-xs"
          >
            Mostrar todos los recursos
          </button>
        </div>
      ) : viewMode === 'compact' ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
          {paginatedResources.map((res) => {
            const prio = PRIORITY_META[res.priority];
            const dist = districtUsageMap[res.id];
            const masteryMatches = masteryCraftsByResource[res.id] || [];
            const inStock = inventory[res.id] || 0;
            const tracksStock = Boolean(KNOWN_MATERIALS[res.id]);

            return (
              <button
                key={res.id}
                type="button"
                onClick={() => openResourceModal(res)}
                className="group nordic-panel hover:border-nordic-gold/65 rounded-xl p-2.5 transition-all hover:-translate-y-0.5 hover:shadow-nordic-gold flex flex-col items-center text-center gap-1.5 relative"
              >
                <span
                  className={`absolute top-1.5 right-1.5 text-[9px] px-1.5 py-0.2 rounded border font-semibold ${prio.badgeClass}`}
                >
                  {prio.shortLabel}
                </span>

                <ItemSlot
                  id={res.id}
                  fallbackEmoji={res.icon}
                  name={res.name}
                  size="md"
                  tone={getResourceSlotTone(res)}
                  className="mt-1 group-hover:scale-105 transition-transform"
                />

                <div className="w-full min-w-0">
                  <h3
                    className="font-bold text-xs text-nordic-text group-hover:text-nordic-gold transition-colors truncate"
                    title={res.name}
                  >
                    {res.name}
                  </h3>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-1 w-full">
                  {masteryMatches.length > 0 && (
                    <span
                      className="text-[10px] font-mono px-1.5 py-0.5 rounded-md bg-amber-950/50 text-amber-300 border border-amber-500/40 flex items-center gap-1"
                      title={`${masteryMatches.length} recetas de Puntos de Maestría`}
                    >
                      <ItemIcon id="mastery_points" fallbackEmoji="🔥" size="xs" />
                      <span>{masteryMatches.length}</span>
                    </span>
                  )}
                  {dist && (
                    <span
                      className="text-[10px] font-mono px-1.5 py-0.5 rounded-md bg-nordic-card text-nordic-gold border border-nordic-border flex items-center gap-0.5"
                      title={`El Distrito pide ${dist.totalAllLevels.toLocaleString()} en total`}
                    >
                      <Castle className="w-2.5 h-2.5" />
                      <span>
                        {dist.totalAllLevels >= 1000
                          ? `${(dist.totalAllLevels / 1000).toFixed(1)}k`
                          : dist.totalAllLevels}
                      </span>
                    </span>
                  )}
                  {tracksStock && inStock > 0 && (
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded-md bg-emerald-950/50 text-emerald-400 border border-emerald-700/50">
                      ×{inStock}
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {paginatedResources.map((res) => {
            const prio = PRIORITY_META[res.priority];
            const dist = districtUsageMap[res.id];
            const masteryMatches = masteryCraftsByResource[res.id] || [];
            const uniqueTags = Array.from(new Set(res.uses.map((u) => u.tag)));
            const inStock = inventory[res.id] || 0;
            const tracksStock = Boolean(KNOWN_MATERIALS[res.id]);

            return (
              <div
                key={res.id}
                onClick={() => openResourceModal(res)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    openResourceModal(res);
                  }
                }}
                className="group nordic-panel hover:border-nordic-gold/60 rounded-2xl p-3.5 cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow-nordic-gold flex flex-col justify-between gap-2.5 text-left"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <ItemSlot
                        id={res.id}
                        fallbackEmoji={res.icon}
                        name={res.name}
                        size="md"
                        tone={getResourceSlotTone(res)}
                        className="group-hover:scale-105 transition-transform"
                      />
                      <div className="min-w-0">
                        <h3 className="font-bold text-sm text-nordic-text group-hover:text-nordic-gold transition-colors truncate">
                          {res.name}
                        </h3>
                        {res.nameEn && (
                          <span className="text-[10px] text-nordic-muted font-mono block truncate">
                            {res.nameEn}
                          </span>
                        )}
                      </div>
                    </div>

                    <span
                      className={`text-[10px] px-2 py-0.5 rounded-full border font-semibold whitespace-nowrap flex-shrink-0 ${prio.badgeClass}`}
                    >
                      {prio.shortLabel}
                    </span>
                  </div>

                  {masteryMatches.length > 0 && (
                    <div className="flex items-center justify-between gap-2 px-2.5 py-1 rounded-lg bg-amber-950/35 border border-amber-500/40 text-[11px]">
                      <span className="text-amber-200 font-semibold flex items-center gap-1.5 truncate">
                        <ItemIcon id="mastery_points" fallbackEmoji="🔥" size="xs" />
                        <span>{masteryMatches.length} crafteos Maestría</span>
                      </span>
                      <span className="font-mono text-nordic-gold font-bold whitespace-nowrap">
                        hasta {Math.max(...masteryMatches.map((m) => m.item.masteryPoints))} pts
                      </span>
                    </div>
                  )}

                  <p className="text-xs text-nordic-muted line-clamp-2 leading-relaxed">
                    {res.summary}
                  </p>

                  <div className="flex flex-wrap gap-1">
                    {uniqueTags.map((tag) => {
                      const tagMeta = USE_TAG_META[tag];
                      return (
                        <span
                          key={tag}
                          className={`text-[10px] px-1.5 py-0.5 rounded border font-medium flex items-center gap-1 ${tagMeta.badgeClass}`}
                        >
                          {tagMeta.icon}
                          <span>{tagMeta.label}</span>
                        </span>
                      );
                    })}
                  </div>
                </div>

                <div className="pt-2 border-t border-nordic-border/60 flex items-center justify-between gap-2 text-[11px]">
                  <div className="flex items-center gap-2 min-w-0">
                    {dist ? (
                      <span className="text-nordic-gold font-mono font-semibold truncate flex items-center gap-1">
                        <Castle className="w-3 h-3" />
                        <span>{dist.totalAllLevels.toLocaleString()}</span>
                      </span>
                    ) : (
                      <span className="text-nordic-muted">{res.uses.length} usos clave</span>
                    )}
                  </div>

                  <div className="flex items-center gap-2 flex-shrink-0">
                    {tracksStock && inStock > 0 && (
                      <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950/50 border border-emerald-700/50 px-1.5 py-0.5 rounded">
                        Cofres: {inStock.toLocaleString()}
                      </span>
                    )}
                    <span className="text-nordic-ice font-semibold">Ver ficha →</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Paginación inferior compacta */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-1.5 pt-2">
          <button
            type="button"
            onClick={() => changePage(safePage - 1)}
            disabled={safePage <= 1}
            className="px-2.5 py-1.5 rounded-xl bg-nordic-surface border border-nordic-border text-xs font-semibold text-nordic-text disabled:opacity-35 hover:border-nordic-gold/60 flex items-center gap-1 transition-colors"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Anterior</span>
          </button>

          <div className="flex items-center gap-1">
            {visiblePageNumbers.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => changePage(p)}
                className={`w-8 h-8 rounded-xl text-xs font-mono font-bold transition-all ${
                  p === safePage
                    ? 'nordic-tab-active'
                    : 'bg-nordic-surface border border-nordic-border text-nordic-muted hover:text-nordic-text'
                }`}
              >
                {p}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => changePage(safePage + 1)}
            disabled={safePage >= totalPages}
            className="px-2.5 py-1.5 rounded-xl bg-nordic-surface border border-nordic-border text-xs font-semibold text-nordic-text disabled:opacity-35 hover:border-nordic-gold/60 flex items-center gap-1 transition-colors"
          >
            <span className="hidden sm:inline">Siguiente</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Modal renderizado en document.body mediante Portal */}
      {modalContent}
    </div>
  );
};
