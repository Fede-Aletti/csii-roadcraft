import { useState } from 'react';
import { 
  Building2, 
  Info, 
  Keyboard,
  X
} from 'lucide-react';

export function Header() {
  const [showShortcuts, setShowShortcuts] = useState(false);
  const [showAbout, setShowAbout] = useState(false);
  
  const shortcuts = [
    { key: 'V', description: 'Select tool' },
    { key: 'D', description: 'Draw road tool' },
    { key: 'E', description: 'Erase tool' },
    { key: 'H', description: 'Pan view tool' },
    { key: 'G', description: 'Toggle grid' },
    { key: 'S', description: 'Toggle snap' },
    { key: 'Del', description: 'Delete selected road' },
    { key: 'Esc', description: 'Cancel drawing' },
    { key: 'Ctrl + Z', description: 'Undo (coming soon)' },
    { key: 'Mouse Wheel', description: 'Zoom in/out' },
    { key: 'Right Click + Drag', description: 'Pan view' },
    { key: 'Left Click + Drag', description: 'Rotate view' },
  ];
  
  return (
    <>
      {/* Main header */}
      <header className="absolute top-0 left-0 right-0 z-10 p-4">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <div className="glass-panel rounded-xl px-4 py-2.5 flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[hsl(var(--primary))] to-[hsl(195,100%,40%)] flex items-center justify-center">
              <Building2 className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="font-bold text-sm tracking-tight">
                Cities: Skylines II
              </h1>
              <p className="text-xs text-[hsl(var(--muted-foreground))]">
                Blueprint Planner
              </p>
            </div>
          </div>
          
          {/* Action buttons */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowShortcuts(true)}
              className="glass-panel rounded-lg p-2.5 text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))] hover:bg-[hsl(var(--secondary))]/50 transition-all duration-200"
            >
              <Keyboard className="w-5 h-5" />
            </button>
            <button
              onClick={() => setShowAbout(true)}
              className="glass-panel rounded-lg p-2.5 text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))] hover:bg-[hsl(var(--secondary))]/50 transition-all duration-200"
            >
              <Info className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>
      
      {/* Shortcuts modal */}
      {showShortcuts && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="glass-panel rounded-xl p-6 w-96 max-w-[90vw]">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold flex items-center gap-2">
                <Keyboard className="w-5 h-5 text-[hsl(var(--primary))]" />
                Keyboard Shortcuts
              </h2>
              <button
                onClick={() => setShowShortcuts(false)}
                className="p-1.5 rounded-lg hover:bg-[hsl(var(--secondary))] transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="space-y-2">
              {shortcuts.map(({ key, description }) => (
                <div 
                  key={key}
                  className="flex items-center justify-between py-2 border-b border-[hsl(var(--border))] last:border-0"
                >
                  <span className="text-sm text-[hsl(var(--muted-foreground))]">
                    {description}
                  </span>
                  <kbd className="px-2 py-1 text-xs font-mono bg-[hsl(var(--secondary))] rounded border border-[hsl(var(--border))]">
                    {key}
                  </kbd>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
      
      {/* About modal */}
      {showAbout && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="glass-panel rounded-xl p-6 w-96 max-w-[90vw]">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold flex items-center gap-2">
                <Info className="w-5 h-5 text-[hsl(var(--primary))]" />
                About
              </h2>
              <button
                onClick={() => setShowAbout(false)}
                className="p-1.5 rounded-lg hover:bg-[hsl(var(--secondary))] transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-[hsl(var(--primary))] to-[hsl(195,100%,40%)] flex items-center justify-center">
                  <Building2 className="w-8 h-8 text-white" />
                </div>
                <div>
                  <h3 className="font-bold">Cities: Skylines II</h3>
                  <p className="text-sm text-[hsl(var(--muted-foreground))]">
                    Blueprint Planner v1.0
                  </p>
                </div>
              </div>
              
              <p className="text-sm text-[hsl(var(--muted-foreground))]">
                A 3D city planning tool inspired by Cities: Skylines II. 
                Design road networks, plan your city layout, and export your 
                blueprints for reference while building in-game.
              </p>
              
              <div className="pt-4 border-t border-[hsl(var(--border))]">
                <p className="text-xs text-[hsl(var(--muted-foreground))]">
                  Made with love for city builders everywhere.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
