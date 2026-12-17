import React from 'react';
import { Shield, WifiOff } from 'lucide-react';
import { useInventoryStore } from '../../stores/useInventoryStore';
import { ItemIcon } from '../common/ItemIcon';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ activeTab, setActiveTab }) => {
  const { districtCurrentLevel, districtTargetLevel } = useInventoryStore();

  const navItems = [
    { id: 'district', label: 'Distrito', spriteId: 'influencePoints', fallback: '🏛️' },
    { id: 'altar', label: 'Altar de Odín', spriteId: 'mastery_points', fallback: '⚔️' },
    { id: 'family', label: 'Familia', spriteId: 'strong_shield_sword', fallback: '🏰' },
    { id: 'guides', label: 'Guías & Recursos', spriteId: 'rune_of_power', fallback: '📖' },
    { id: 'tools', label: 'Utilidades', spriteId: 'pliers', fallback: '⚙️' }
  ];

  return (
    <header className="sticky top-0 z-40 bg-[#070b12]/88 backdrop-blur-xl border-b border-nordic-border/75 shadow-[0_8px_30px_rgba(0,0,0,0.55)]">
      {/* Subtle forged gold top hairline */}
      <div className="h-[2px] w-full bg-gradient-to-r from-transparent via-nordic-gold/70 to-transparent" />

      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-3">
          {/* Brand Emblem & Title */}
          <button
            type="button"
            onClick={() => setActiveTab('district')}
            className="flex items-center gap-3 text-left group focus:outline-none"
          >
            <span className="rpg-slot-frame rpg-slot-frame-gold group-hover:scale-105 transition-transform">
              <span className="rpg-slot w-10 h-10">
                <Shield className="w-5 h-5 text-nordic-gold drop-shadow-[0_0_6px_rgba(224,179,84,0.65)]" />
              </span>
            </span>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-runic font-extrabold text-base sm:text-lg tracking-wider bg-gradient-to-b from-[#fff3d1] via-[#e8be66] to-[#b58732] bg-clip-text text-transparent">
                  FROSTBORN
                </span>
                <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-nordic-gold/15 text-nordic-gold-light border border-nordic-gold/35 font-mono font-bold tracking-wider">
                  COMPANION
                </span>
              </div>
              <p className="text-[11px] text-nordic-muted hidden sm:block leading-tight">
                Hub del Guerrero Nórdico • v1.35
              </p>
            </div>
          </button>

          {/* Desktop Navigation Rail (Zero Emojis — Official Frostborn Sprites) */}
          <nav
            aria-label="Navegación principal"
            className="hidden md:flex items-center gap-1 p-1 rounded-2xl nordic-tab-rail"
          >
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`relative px-3.5 py-2 rounded-xl text-xs lg:text-sm font-semibold transition-all flex items-center gap-2 ${
                    isActive
                      ? 'bg-gradient-to-b from-nordic-gold/25 to-nordic-gold/10 text-nordic-gold-light border border-nordic-gold/50 shadow-[0_0_16px_-4px_rgba(224,179,84,0.45)]'
                      : 'text-nordic-muted hover:text-nordic-text hover:bg-white/[0.04] border border-transparent'
                  }`}
                >
                  <ItemIcon
                    id={item.spriteId}
                    fallbackEmoji={item.fallback}
                    name={item.label}
                    size="sm"
                    className={`transition-transform ${isActive ? 'scale-110' : 'opacity-85'}`}
                  />
                  <span>{item.label}</span>
                  {isActive && (
                    <span className="absolute -bottom-[5px] left-3 right-3 h-[2px] rounded-full bg-gradient-to-r from-transparent via-nordic-gold to-transparent" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Compact Live Status Pills */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('district')}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-nordic-surface/90 hover:bg-nordic-card border border-nordic-gold/30 text-[11px] font-mono text-nordic-text transition-colors"
              title="Tu progreso actual en el Distrito"
            >
              <ItemIcon id="influencePoints" fallbackEmoji="🏛️" size="xs" />
              <span className="text-nordic-muted hidden sm:inline">Nvl</span>
              <strong className="text-nordic-gold">{districtCurrentLevel}</strong>
              <span className="text-nordic-muted">→</span>
              <strong className="text-nordic-ice">{districtTargetLevel}</strong>
            </button>

            <div
              className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-emerald-950/45 border border-emerald-500/35 text-emerald-300 text-[11px] font-semibold"
              title="Todos los datos y 140 sprites funcionan 100% sin conexión"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <WifiOff className="w-3 h-3 text-emerald-400" />
              <span>Offline</span>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};
