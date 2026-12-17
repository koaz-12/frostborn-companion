import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { BaseGridPreset, BaseLayoutData, BaseTemplateId } from '../types/baseDesigner';
import { buildBaseTemplate } from '../data/baseDesignerCatalog';

const MAX_HISTORY = 40;

function cloneLayout(layout: BaseLayoutData): BaseLayoutData {
  return {
    ...layout,
    floors: { ...layout.floors },
    hWalls: Object.fromEntries(Object.entries(layout.hWalls).map(([k, v]) => [k, { ...v }])),
    vWalls: Object.fromEntries(Object.entries(layout.vWalls).map(([k, v]) => [k, { ...v }])),
    furniture: { ...layout.furniture },
    furnitureFlip: layout.furnitureFlip ? { ...layout.furnitureFlip } : {}
  };
}

interface BaseDesignerState {
  designs: BaseLayoutData[];
  activeDesignId: string;
  past: BaseLayoutData[];
  future: BaseLayoutData[];

  createDesign: (name: string, preset: BaseGridPreset, templateId: BaseTemplateId) => void;
  selectDesign: (id: string) => void;
  renameDesign: (id: string, name: string) => void;
  duplicateDesign: (id: string) => void;
  deleteDesign: (id: string) => void;
  commitLayoutChange: (nextLayout: BaseLayoutData, pushHistory?: boolean) => void;
  pushUndoSnapshot: (snapshotLayout: BaseLayoutData) => void;
  loadTemplateIntoActive: (templateId: BaseTemplateId, preset?: BaseGridPreset) => void;
  importDesign: (layout: BaseLayoutData) => void;
  undo: () => void;
  redo: () => void;
  clearHistory: () => void;
}

const initialDesign = buildBaseTemplate('honeycomb-vault', 'official_16', 'Fortaleza Principal');

export const useBaseDesignerStore = create<BaseDesignerState>()(
  persist(
    (set, get) => ({
      designs: [initialDesign],
      activeDesignId: initialDesign.id,
      past: [],
      future: [],

      createDesign: (name, preset, templateId) => {
        const created = buildBaseTemplate(templateId, preset, name);
        set((state) => ({
          designs: [created, ...state.designs],
          activeDesignId: created.id,
          past: [],
          future: []
        }));
      },

      selectDesign: (id) => {
        const exists = get().designs.some((d) => d.id === id);
        if (!exists) return;
        set({ activeDesignId: id, past: [], future: [] });
      },

      renameDesign: (id, name) => {
        const trimmed = name.trim();
        if (!trimmed) return;
        set((state) => ({
          designs: state.designs.map((d) =>
            d.id === id ? { ...d, name: trimmed.slice(0, 40), updatedAt: Date.now() } : d
          )
        }));
      },

      duplicateDesign: (id) => {
        const target = get().designs.find((d) => d.id === id);
        if (!target) return;
        const copy = cloneLayout(target);
        copy.id = `base_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
        copy.name = `${target.name} (Copia)`.slice(0, 40);
        copy.updatedAt = Date.now();
        set((state) => ({
          designs: [copy, ...state.designs],
          activeDesignId: copy.id,
          past: [],
          future: []
        }));
      },

      deleteDesign: (id) => {
        set((state) => {
          const remaining = state.designs.filter((d) => d.id !== id);
          if (remaining.length === 0) {
            const fallback = buildBaseTemplate('empty', 'official_16', 'Nueva Base');
            return {
              designs: [fallback],
              activeDesignId: fallback.id,
              past: [],
              future: []
            };
          }
          const nextActive =
            state.activeDesignId === id ? remaining[0].id : state.activeDesignId;
          return {
            designs: remaining,
            activeDesignId: nextActive,
            past: state.activeDesignId === id ? [] : state.past,
            future: state.activeDesignId === id ? [] : state.future
          };
        });
      },

      pushUndoSnapshot: (snapshotLayout) => {
        set((state) => ({
          past: [...state.past.slice(-(MAX_HISTORY - 1)), cloneLayout(snapshotLayout)],
          future: []
        }));
      },

      commitLayoutChange: (nextLayout, pushHistory = true) => {
        set((state) => {
          const current = state.designs.find((d) => d.id === state.activeDesignId);
          const updated: BaseLayoutData = { ...nextLayout, updatedAt: Date.now() };
          return {
            designs: state.designs.map((d) => (d.id === updated.id ? updated : d)),
            past:
              pushHistory && current
                ? [...state.past.slice(-(MAX_HISTORY - 1)), cloneLayout(current)]
                : state.past,
            future: pushHistory ? [] : state.future
          };
        });
      },

      loadTemplateIntoActive: (templateId, preset) => {
        const current = get().designs.find((d) => d.id === get().activeDesignId);
        if (!current) return;
        const targetPreset = preset || current.preset;
        const built = buildBaseTemplate(templateId, targetPreset, current.name);
        built.id = current.id;
        set((state) => ({
          designs: state.designs.map((d) => (d.id === current.id ? built : d)),
          past: [...state.past.slice(-(MAX_HISTORY - 1)), cloneLayout(current)],
          future: []
        }));
      },

      importDesign: (layout) => {
        const imported = cloneLayout(layout);
        set((state) => ({
          designs: [imported, ...state.designs],
          activeDesignId: imported.id,
          past: [],
          future: []
        }));
      },

      undo: () => {
        set((state) => {
          if (state.past.length === 0) return state;
          const previous = state.past[state.past.length - 1];
          const current = state.designs.find((d) => d.id === state.activeDesignId);
          const restored: BaseLayoutData = {
            ...cloneLayout(previous),
            id: state.activeDesignId,
            updatedAt: Date.now()
          };
          return {
            designs: state.designs.map((d) => (d.id === state.activeDesignId ? restored : d)),
            past: state.past.slice(0, -1),
            future: current ? [cloneLayout(current), ...state.future].slice(0, MAX_HISTORY) : state.future
          };
        });
      },

      redo: () => {
        set((state) => {
          if (state.future.length === 0) return state;
          const next = state.future[0];
          const current = state.designs.find((d) => d.id === state.activeDesignId);
          const restored: BaseLayoutData = {
            ...cloneLayout(next),
            id: state.activeDesignId,
            updatedAt: Date.now()
          };
          return {
            designs: state.designs.map((d) => (d.id === state.activeDesignId ? restored : d)),
            past: current ? [...state.past, cloneLayout(current)].slice(-MAX_HISTORY) : state.past,
            future: state.future.slice(1)
          };
        });
      },

      clearHistory: () => set({ past: [], future: [] })
    }),
    {
      name: 'frostborn_base_designer_store',
      partialize: (state) => ({
        designs: state.designs,
        activeDesignId: state.activeDesignId
      })
    }
  )
);
