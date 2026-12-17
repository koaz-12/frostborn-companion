import React, { useState } from 'react';
import { Shield } from 'lucide-react';
import { Navbar } from './components/layout/Navbar';
import { BottomNav } from './components/layout/BottomNav';
import { DistrictCalculator } from './components/district/DistrictCalculator';
import { AltarCalculator } from './components/altar/AltarCalculator';
import { FamilyView } from './components/family/FamilyView';
import { GuidesHub } from './components/guides/GuidesHub';
import { ToolsView } from './components/tools/ToolsView';

export const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<string>('district');

  return (
    <div className="min-h-screen text-nordic-text flex flex-col font-sans relative">
      {/* Top Navbar */}
      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} />

      {/* Main Content Area */}
      <main
        key={activeTab}
        className="flex-1 max-w-7xl w-full mx-auto px-3.5 sm:px-6 lg:px-8 pt-5 sm:pt-6 pb-dock md:pb-12 animate-fade-in"
      >
        {activeTab === 'district' && <DistrictCalculator />}
        {activeTab === 'altar' && <AltarCalculator />}
        {activeTab === 'family' && <FamilyView />}
        {activeTab === 'guides' && <GuidesHub />}
        {activeTab === 'tools' && <ToolsView />}
      </main>

      {/* Floating Native Mobile Dock */}
      <BottomNav activeTab={activeTab} setActiveTab={setActiveTab} />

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
