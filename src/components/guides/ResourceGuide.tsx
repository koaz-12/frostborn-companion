import React, { useMemo, useState } from 'react';
import { RESOURCE_GUIDES } from '../../data/resourceGuides';
import districtsDataRaw from '../../data/districts.json';
import { KNOWN_MATERIALS } from '../../constants/materials';
import { useInventoryStore } from '../../stores/useInventoryStore';
import {
  DistrictLevel,
  ResourceGuideCategory,
  ResourceGuideEntry,
  ResourcePriority,
  ResourceUseTag
} from '../../types';
import { ItemIcon } from '../common/ItemIcon';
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
  Filter,
  PackageCheck
} from 'lucide-react';

const districtsData = (districtsDataRaw.levels as unknown) as DistrictLevel[];

interface DistrictUsageSummary {
  totalAllLevels: number;
  levelCount: number;
  minLevel: number | null;
  maxLevel: number | null;
  neededForGoal: number;
}

const CATEGORY_LABELS: Record<ResourceGuideCategory | 'all', { label: string; emoji: string }> = {
  all: { label: 'Todos', emoji: '📦' },
  cloth: { label: 'Tela y Cuero', emoji: '🪢' },
  metal: { label: 'Metales y Piezas', emoji: '⛓️' },
  wood: { label: 'Maderas', emoji: '🪵' },
  stone: { label: 'Piedra', emoji: '🪨' },
  rare: { label: 'Alquimia y Raros', emoji: '🧪' },
  consumable: { label: 'Comida y Curación', emoji: '🩹' },
  dungeon: { label: 'Odín y Mazmorras', emoji: '🏛️' },
  special: { label: 'Especiales', emoji: '🎖️' }
};

const PRIORITY_META: Record<
  ResourcePriority,
  { label: string; shortLabel: string; badgeClass: string; desc: string }
> = {
  keep_always: {
    label: 'Guardar Siempre',
    shortLabel: 'Guardar Siempre',
    badgeClass: 'bg-emerald-950/70 text-emerald-300 border-emerald-500/50',
    desc: 'Se consume constantemente en crafteo, base o Distrito. Nunca lo tires.'
  },
  high_value: {
    label: 'Alto Valor / Escaso',
    shortLabel: 'Alto Valor',
    badgeClass: 'bg-amber-950/70 text-amber-300 border-amber-500/50',
    desc: 'Difícil de conseguir. Protégelo en tus cofres más seguros contra raids.'
  },
  craft_on_demand: {
    label: 'Fabricar bajo demanda',
    shortLabel: 'Bajo demanda',
    badgeClass: 'bg-sky-950/70 text-sky-300 border-sky-500/50',
    desc: 'Conviene mantener su materia prima y fabricarlo solo cuando lo vayas a usar.'
  },
  common_farm: {
    label: 'Común / Fácil de farmear',
    shortLabel: 'Fácil farmeo',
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
    label: 'Base y Estaciones',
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
    label: 'Comercio / Trueque',
    badgeClass: 'bg-teal-950/60 text-teal-300 border-teal-700/50',
    icon: <ArrowLeftRight className="w-3 h-3" />
  }
};

const QUICK_FEATURED_IDS = [
  'rope',
  'chain',
  'forged_fasteners',
  'sealing_wax',
  'resin',
  'pliers',
  'oil',
  'spirits',
  'silver_pendant'
];

export const ResourceGuide: React.FC = () => {
  const { districtCurrentLevel, districtTargetLevel, inventory, skippedLevels } =
    useInventoryStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<ResourceGuideCategory | 'all'>('all');
  const [selectedUseTag, setSelectedUseTag] = useState<ResourceUseTag | 'all'>('all');
  const [selectedPriority, setSelectedPriority] = useState<ResourcePriority | 'all'>('all');
  const [selectedResource, setSelectedResource] = useState<ResourceGuideEntry | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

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

  // Filtered resource list
  const filteredResources = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return RESOURCE_GUIDES.filter((res) => {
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
        if (!matchName && !matchEn && !matchSummary && !matchUses && !matchHow) return false;
      }

      return true;
    });
  }, [searchQuery, selectedCategory, selectedUseTag, selectedPriority]);

  const featuredResources = useMemo(
    () =>
      QUICK_FEATURED_IDS.map((id) => RESOURCE_GUIDES.find((r) => r.id === id)).filter(
        Boolean
      ) as ResourceGuideEntry[],
    []
  );

  const handleCopyGuide = async (res: ResourceGuideEntry) => {
    const dist = districtUsageMap[res.id];
    const prio = PRIORITY_META[res.priority];
    const lines = [
      `📦 ${res.name.toUpperCase()}${res.nameEn ? ` (${res.nameEn})` : ''} — Guía Frostborn`,
      `🔖 Prioridad: ${prio.label}`,
      `💡 Resumen: ${res.summary}`,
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
      // Fallback silencioso si el navegador bloquea el portapapeles
    }
  };

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('all');
    setSelectedUseTag('all');
    setSelectedPriority('all');
  };

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    selectedCategory !== 'all' ||
    selectedUseTag !== 'all' ||
    selectedPriority !== 'all';

  return (
    <div className="space-y-5">
      {/* Intro & Accesos Rápidos */}
      <div className="bg-nordic-surface rounded-2xl border border-nordic-border p-5 shadow-lg space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h2 className="font-runic font-bold text-lg sm:text-xl text-nordic-text flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-nordic-gold" />
              Enciclopedia de Utilidades de Recursos
            </h2>
            <p className="text-xs sm:text-sm text-nordic-muted mt-0.5">
              Descubre para qué sirve cada material en Frostborn (crafteos, base, raids, alquimia, mazmorras y Distrito). Puedes buscar por el <strong>nombre del recurso</strong> o por <strong>lo que quieres fabricar</strong> (ej. &ldquo;bomba&rdquo;, &ldquo;vendaje&rdquo;, &ldquo;poción&rdquo;).
            </p>
          </div>
          <span className="self-start md:self-center px-3 py-1.5 rounded-xl bg-nordic-card border border-nordic-gold/40 text-nordic-gold text-xs font-mono font-bold whitespace-nowrap">
            {RESOURCE_GUIDES.length} Recursos Documentados
          </span>
        </div>

        {/* Accesos rápidos a los recursos más consultados */}
        <div className="space-y-2">
          <span className="text-[11px] uppercase tracking-wider font-semibold text-nordic-muted block">
            Consultas rápidas populares:
          </span>
          <div className="flex flex-wrap gap-2">
            {featuredResources.map((res) => (
              <button
                key={res.id}
                onClick={() => setSelectedResource(res)}
                className="px-2.5 py-1.5 rounded-xl bg-nordic-card hover:bg-nordic-border/70 border border-nordic-border hover:border-nordic-gold/60 text-xs text-nordic-text font-medium flex items-center gap-1.5 transition-all"
              >
                <ItemIcon id={res.id} fallbackEmoji={res.icon} name={res.name} size="sm" />
                <span>{res.name}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Buscador y Filtros */}
      <div className="bg-nordic-surface rounded-2xl border border-nordic-border p-4 shadow-md space-y-3.5">
        {/* Barra de búsqueda + Filtro de Prioridad */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="md:col-span-2 relative">
            <Search className="w-4 h-4 text-nordic-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar recurso o uso (ej: Cuerda, Cadena, Bomba, Poción, Banco de Trabajo)..."
              aria-label="Buscar recurso o utilidad"
              className="w-full bg-nordic-card border border-nordic-border rounded-xl pl-10 pr-9 py-2.5 text-sm text-nordic-text placeholder:text-nordic-muted/70 focus:outline-none focus:border-nordic-gold transition-colors"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-nordic-muted hover:text-nordic-text"
                aria-label="Limpiar búsqueda"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <select
              value={selectedPriority}
              onChange={(e) => setSelectedPriority(e.target.value as ResourcePriority | 'all')}
              aria-label="Filtrar por prioridad de guardado"
              className="flex-1 bg-nordic-card border border-nordic-border rounded-xl px-3 py-2.5 text-xs sm:text-sm text-nordic-text focus:outline-none focus:border-nordic-gold"
            >
              <option value="all">Todas las prioridades</option>
              <option value="keep_always">🔒 Guardar Siempre</option>
              <option value="high_value">💎 Alto Valor / Escaso</option>
              <option value="craft_on_demand">🛠️ Fabricar bajo demanda</option>
              <option value="common_farm">🌿 Común / Fácil farmeo</option>
            </select>
            {hasActiveFilters && (
              <button
                onClick={resetFilters}
                className="px-3 py-2.5 rounded-xl bg-nordic-card hover:bg-nordic-border border border-nordic-border text-xs text-nordic-gold font-semibold whitespace-nowrap transition-colors"
              >
                Limpiar
              </button>
            )}
          </div>
        </div>

        {/* Filtros de Categoría */}
        <div className="flex flex-wrap gap-1.5">
          {(Object.keys(CATEGORY_LABELS) as (ResourceGuideCategory | 'all')[]).map((catKey) => {
            const meta = CATEGORY_LABELS[catKey];
            const isActive = selectedCategory === catKey;
            return (
              <button
                key={catKey}
                onClick={() => setSelectedCategory(catKey)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-all border ${
                  isActive
                    ? 'bg-nordic-gold text-black font-bold border-nordic-gold shadow-sm'
                    : 'bg-nordic-card text-nordic-muted hover:text-nordic-text border-nordic-border'
                }`}
              >
                <span>{meta.emoji}</span>
                <span>{meta.label}</span>
              </button>
            );
          })}
        </div>

        {/* Filtros por Tipo de Utilidad */}
        <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-nordic-border/60">
          <span className="text-[11px] text-nordic-muted font-semibold flex items-center gap-1 mr-1">
            <Filter className="w-3 h-3" />
            Filtrar por utilidad:
          </span>
          <button
            onClick={() => setSelectedUseTag('all')}
            className={`px-2.5 py-1 rounded-md text-[11px] font-medium border transition-colors ${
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
                className={`px-2.5 py-1 rounded-md text-[11px] font-medium border flex items-center gap-1 transition-colors ${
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

      {/* Contador de resultados */}
      <div className="flex items-center justify-between text-xs text-nordic-muted px-1">
        <span>
          Mostrando <strong className="text-nordic-text">{filteredResources.length}</strong> de{' '}
          {RESOURCE_GUIDES.length} recursos
        </span>
        <span className="hidden sm:inline">
          Toca cualquier tarjeta para ver todas sus recetas, usos y consejos
        </span>
      </div>

      {/* Cuadrícula de Recursos */}
      {filteredResources.length === 0 ? (
        <div className="bg-nordic-surface rounded-2xl border border-nordic-border p-10 text-center space-y-3">
          <p className="text-sm text-nordic-muted">
            🔍 No encontramos ningún recurso que coincida con tu búsqueda o filtros.
          </p>
          <button
            onClick={resetFilters}
            className="px-4 py-2 rounded-xl bg-nordic-gold text-black font-bold text-xs"
          >
            Mostrar todos los recursos
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {filteredResources.map((res) => {
            const prio = PRIORITY_META[res.priority];
            const dist = districtUsageMap[res.id];
            const uniqueTags = Array.from(new Set(res.uses.map((u) => u.tag)));
            const inStock = inventory[res.id] || 0;
            const tracksStock = Boolean(KNOWN_MATERIALS[res.id]);

            return (
              <div
                key={res.id}
                onClick={() => setSelectedResource(res)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedResource(res);
                  }
                }}
                className="group bg-nordic-surface hover:bg-nordic-card/80 rounded-2xl border border-nordic-border hover:border-nordic-gold/60 p-4 cursor-pointer transition-all shadow-sm hover:shadow-lg flex flex-col justify-between gap-3 text-left"
              >
                <div className="space-y-2.5">
                  {/* Header */}
                  <div className="flex items-start justify-between gap-2.5">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="p-2 rounded-xl bg-nordic-card border border-nordic-border/80 group-hover:border-nordic-gold/50 flex items-center justify-center min-w-[48px] min-h-[48px] transition-colors">
                        <ItemIcon id={res.id} fallbackEmoji={res.icon} name={res.name} size="md" />
                      </span>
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

                  {/* Resumen */}
                  <p className="text-xs text-nordic-muted line-clamp-2 leading-relaxed">
                    {res.summary}
                  </p>

                  {/* Etiquetas de usos */}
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

                {/* Footer de tarjeta: Distrito + Stock + Total de usos */}
                <div className="pt-2.5 border-t border-nordic-border/60 flex items-center justify-between gap-2 text-[11px]">
                  <div className="flex items-center gap-2 min-w-0">
                    {dist ? (
                      <span
                        className="text-nordic-gold font-mono font-semibold truncate"
                        title={`El Distrito pide ${dist.totalAllLevels.toLocaleString()} en total`}
                      >
                        🏰 {dist.totalAllLevels.toLocaleString()} en Distrito
                      </span>
                    ) : (
                      <span className="text-nordic-muted">
                        {res.uses.length} {res.uses.length === 1 ? 'uso clave' : 'usos clave'}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2 flex-shrink-0">
                    {tracksStock && inStock > 0 && (
                      <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950/50 border border-emerald-700/50 px-1.5 py-0.5 rounded">
                        Cofres: {inStock.toLocaleString()}
                      </span>
                    )}
                    <span className="text-nordic-ice font-semibold group-hover:translate-x-0.5 transition-transform">
                      Ver ficha →
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ================================================================= */}
      {/* MODAL FICHA COMPLETA DEL RECURSO                                   */}
      {/* ================================================================= */}
      {selectedResource && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-sm animate-fade-in"
          onClick={() => setSelectedResource(null)}
        >
          <div
            className="bg-nordic-surface border-2 border-nordic-gold/60 rounded-2xl max-w-2xl w-full p-5 sm:p-6 shadow-2xl relative space-y-5 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Cabecera del Modal */}
            <div className="flex items-start justify-between gap-3 pb-4 border-b border-nordic-border">
              <div className="flex items-center gap-3.5">
                <span className="p-2.5 rounded-2xl bg-nordic-card border border-nordic-gold/40 shadow-inner flex items-center justify-center min-w-[64px] min-h-[64px]">
                  <ItemIcon
                    id={selectedResource.id}
                    fallbackEmoji={selectedResource.icon}
                    name={selectedResource.name}
                    size="lg"
                  />
                </span>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-lg sm:text-xl font-runic font-bold text-nordic-text">
                      {selectedResource.name}
                    </h3>
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded-full border font-semibold ${
                        PRIORITY_META[selectedResource.priority].badgeClass
                      }`}
                    >
                      {PRIORITY_META[selectedResource.priority].label}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-nordic-muted mt-0.5">
                    {selectedResource.nameEn && (
                      <span className="font-mono">{selectedResource.nameEn}</span>
                    )}
                    <span>•</span>
                    <span>
                      {CATEGORY_LABELS[selectedResource.category].emoji}{' '}
                      {CATEGORY_LABELS[selectedResource.category].label}
                    </span>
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
                      <span className="text-emerald-400 font-semibold">Copiado</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 text-nordic-gold" />
                      <span className="hidden sm:inline">Copiar Ficha</span>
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

            {/* Resumen y veredicto de almacenamiento */}
            <div className="bg-nordic-card/70 rounded-xl p-3.5 border border-nordic-border space-y-1.5">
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

            {/* Panel LIVE de Distrito & Cofres (si el Distrito lo pide o está en inventario) */}
            {(() => {
              const dist = districtUsageMap[selectedResource.id];
              const tracksStock = Boolean(KNOWN_MATERIALS[selectedResource.id]);
              const inStock = inventory[selectedResource.id] || 0;

              if (!dist && !tracksStock) return null;

              return (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {dist && (
                    <div className="bg-amber-950/20 border border-amber-700/40 rounded-xl p-3.5 space-y-1">
                      <span className="text-[10px] uppercase font-bold text-amber-300 tracking-wider flex items-center gap-1.5">
                        <Castle className="w-3.5 h-3.5" />
                        Requisito Real del Distrito (Nuevo Heim)
                      </span>
                      <div className="text-xs text-nordic-text">
                        Total (Nvl 1–184):{' '}
                        <strong className="text-nordic-gold font-mono">
                          {dist.totalAllLevels.toLocaleString()}
                        </strong>{' '}
                        un. ({dist.levelCount} niveles, Nvl {dist.minLevel}–{dist.maxLevel})
                      </div>
                      <div className="text-[11px] text-nordic-muted">
                        Para tu meta actual (Nvl {districtCurrentLevel} → {districtTargetLevel}):{' '}
                        <strong className="text-nordic-ice font-mono">
                          {dist.neededForGoal.toLocaleString()} un.
                        </strong>
                      </div>
                    </div>
                  )}

                  {tracksStock && (
                    <div className="bg-emerald-950/20 border border-emerald-700/40 rounded-xl p-3.5 flex flex-col justify-center space-y-1">
                      <span className="text-[10px] uppercase font-bold text-emerald-300 tracking-wider flex items-center gap-1.5">
                        <PackageCheck className="w-3.5 h-3.5" />
                        Tu Stock en Cofres
                      </span>
                      <div className="text-sm font-mono font-bold text-emerald-400">
                        {inStock.toLocaleString()} unidades registradas
                      </div>
                      {dist && dist.neededForGoal > 0 && (
                        <div className="text-[11px] text-nordic-muted">
                          {inStock >= dist.neededForGoal
                            ? '✅ Ya cubres tu meta actual del Distrito'
                            : `Te faltan ${(dist.neededForGoal - inStock).toLocaleString()} para tu meta del Distrito`}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })()}

            {/* Todas sus Utilidades */}
            <div className="space-y-2.5">
              <h4 className="text-xs font-bold uppercase tracking-wider text-nordic-gold flex items-center gap-1.5">
                <Hammer className="w-4 h-4" />
                Todas las Utilidades de {selectedResource.name} ({selectedResource.uses.length})
              </h4>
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

            {/* Dónde Conseguirlo */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-nordic-ice flex items-center gap-1.5">
                <MapPin className="w-4 h-4" />
                Dónde Conseguirlo / Cómo Fabricarlo
              </h4>
              <ul className="bg-nordic-card/50 rounded-xl p-3.5 border border-nordic-border/70 space-y-1.5">
                {selectedResource.howToGet.map((src, idx) => (
                  <li key={idx} className="text-xs text-nordic-text flex items-start gap-2">
                    <span className="text-nordic-ice font-bold">•</span>
                    <span>{src}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Consejo Pro */}
            <div className="bg-gradient-to-r from-amber-950/35 to-nordic-card border border-amber-500/40 rounded-xl p-3.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-amber-300 block mb-1">
                💡 Consejo de Veterano
              </span>
              <p className="text-xs text-amber-100/90 leading-relaxed">
                {selectedResource.proTip}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
