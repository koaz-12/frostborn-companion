import React from 'react';
import { ItemIcon } from '../common/ItemIcon';

interface BottomNavProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({ activeTab, setActiveTab }) => {
  const tabs = [
    { id: 'district', label: 'Distrito', spriteId: 'influencePoints', fallback: '🏛️' },
    { id: 'altar', label: 'Altar', spriteId: 'mastery_points', fallback: '⚔️' },
    { id: 'family', label: 'Familia', spriteId: 'strong_shield_sword', fallback: '🏰' },
    { id: 'guides', label: 'Guías', spriteId: 'rune_of_power', fallback: '📖' },
    { id: 'tools', label: 'Ajustes', spriteId: 'pliers', fallback: '⚙️' }
  ];

  return (
    <nav
      aria-label="Navegación móvil"
      className="fixed bottom-3 left-3 right-3 z-40 md:hidden rounded-2xl bg-[#0a111e]/92 backdrop-blur-xl border border-nordic-gold/25 shadow-[0_14px_36px_rgba(0,0,0,0.85),inset_0_1px_0_rgba(248,215,132,0.16)] px-1.5 py-1.5"
    >
      <div className="grid grid-cols-5 gap-1">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`relative flex flex-col items-center justify-center py-1.5 px-1 rounded-xl transition-all active:scale-95 ${
                isActive
                  ? 'bg-gradient-to-b from-nordic-gold/25 to-nordic-gold/10 text-nordic-gold-light border border-nordic-gold/45 shadow-[0_0_16px_-4px_rgba(224,179,84,0.5)]'
                  : 'text-nordic-muted hover:text-nordic-text border border-transparent'
              }`}
            >
              {isActive && (
                <span className="absolute -top-[1px] left-3 right-3 h-[2px] bg-gradient-to-r from-transparent via-nordic-gold-light to-transparent rounded-full" />
              )}
              <ItemIcon
                id={tab.spriteId}
                fallbackEmoji={tab.fallback}
                name={tab.label}
                size="sm"
                className={`mb-0.5 transition-transform ${
                  isActive ? 'scale-110' : 'opacity-75'
                }`}
              />
              <span
                className={`text-[10px] leading-tight tracking-tight ${
                  isActive ? 'font-bold text-nordic-gold-light' : 'font-medium'
                }`}
              >
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
