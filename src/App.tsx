import React, { useEffect, useState } from 'react';
import { ArrowUp, Shield } from 'lucide-react';
import { Navbar } from './components/layout/Navbar';
import { BottomNav } from './components/layout/BottomNav';
import { DistrictCalculator } from './components/district/DistrictCalculator';
import { AltarCalculator } from './components/altar/AltarCalculator';
import { FamilyView } from './components/family/FamilyView';
import { GuidesHub } from './components/guides/GuidesHub';
import { ToolsView } from './components/tools/ToolsView';

export const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<string>('district');
  const [showScrollTop, setShowScrollTop] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setShowScrollTop(window.scrollY > 360);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen text-nordic-text flex flex-col font-sans relative">
      {/* Top Navbar */}
      <Navbar activeTab={activeTab} setActiveTab={handleTabChange} />

      {/* Main Content Area */}
      <main
        key={activeTab}
        className="flex-1 max-w-7xl w-full mx-auto px-3.5 sm:px-6 lg:px-8 pt-4 sm:pt-5 pb-dock md:pb-12 animate-fade-in"
      >
        {activeTab === 'district' && <DistrictCalculator />}
        {activeTab === 'altar' && <AltarCalculator />}
        {activeTab === 'family' && <FamilyView />}
        {activeTab === 'guides' && <GuidesHub />}
        {activeTab === 'tools' && <ToolsView />}
      </main>

      {/* Floating Scroll-to-Top Button */}
      {showScrollTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Volver arriba"
          title="Volver arriba"
          className="fixed bottom-24 md:bottom-6 right-4 z-40 w-10 h-10 rounded-xl bg-[#0e1728]/95 hover:bg-nordic-gold text-nordic-gold hover:text-black border border-nordic-gold/50 shadow-lg flex items-center justify-center backdrop-blur-md transition-all active:scale-95 animate-fade-in"
        >
          <ArrowUp className="w-4 h-4" />
        </button>
      )}

      {/* Floating Native Mobile Dock */}
      <BottomNav activeTab={activeTab} setActiveTab={handleTabChange} />

      {/* Footer (Desktop) */}
      <footer className="hidden md:block border-t border-nordic-border/60 py-5 bg-[#060910]/85 backdrop-blur-md text-xs text-nordic-muted">
        <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="flex items-center gap-2">
            <Shield className="w-3.5 h-3.5 text-nordic-gold" />
            <span>
              <strong className="font-runic text-nordic-text tracking-wide">Frostborn Companion</strong> — Herramienta comunitaria para{' '}
              <span className="text-nordic-gold">Frostborn: Action RPG</span> (Kefir Games).
            </span>
          </p>
          <p className="text-[11px] font-mono text-nordic-muted/80">
            142 Sprites Oficiales • 100% Offline PWA
          </p>
        </div>
      </footer>
    </div>
  );
};

export default App;
