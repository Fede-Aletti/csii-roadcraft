import { useEffect, useCallback } from 'react';
import { Scene } from '@/components/three/Scene';
import { Header } from '@/components/ui-custom/Header';
import { Toolbar } from '@/components/ui-custom/Toolbar';
import { RoadTypeSelector } from '@/components/ui-custom/RoadTypeSelector';
import { StatsPanel } from '@/components/ui-custom/StatsPanel';
import { useCityStore } from '@/store/useCityStore';
import { Toaster } from '@/components/ui/sonner';
import './App.css';

function App() {
  const { 
    toolMode, 
    setToolMode, 
    toggleGrid, 
    snapToGrid, 
    setSnapToGrid,
    selectedRoadId,
    removeRoad,
    cancelDrawing,
    isDrawing
  } = useCityStore();
  
  // Keyboard shortcuts
  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    // Don't trigger shortcuts when typing in inputs
    if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
      return;
    }
    
    switch (e.key.toLowerCase()) {
      case 'v':
        setToolMode('select');
        break;
      case 'd':
        setToolMode('draw');
        break;
      case 'e':
        setToolMode('erase');
        break;
      case 'h':
        setToolMode('move');
        break;
      case 'g':
        toggleGrid();
        break;
      case 's':
        if (!e.ctrlKey && !e.metaKey) {
          setSnapToGrid(!snapToGrid);
        }
        break;
      case 'delete':
      case 'backspace':
        if (selectedRoadId) {
          removeRoad(selectedRoadId);
        }
        break;
      case 'escape':
        if (isDrawing) {
          cancelDrawing();
        }
        break;
    }
  }, [toolMode, setToolMode, toggleGrid, snapToGrid, setSnapToGrid, selectedRoadId, removeRoad, isDrawing, cancelDrawing]);
  
  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);
  
  return (
    <div className="relative w-full h-full overflow-hidden">
      {/* 3D Scene */}
      <div className="absolute inset-0">
        <Scene />
      </div>
      
      {/* Header */}
      <Header />
      
      {/* Left sidebar - Toolbar */}
      <div className="absolute left-4 top-1/2 -translate-y-1/2 z-10">
        <Toolbar />
      </div>
      
      {/* Right sidebar - Road types and stats */}
      <div className="absolute right-4 top-20 bottom-4 z-10 flex flex-col gap-4 overflow-y-auto">
        <RoadTypeSelector />
        <StatsPanel />
      </div>
      
      {/* Bottom status bar */}
      <div className="absolute bottom-4 left-4 right-4 z-10">
        <div className="glass-panel rounded-lg px-4 py-2 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <span className="text-xs text-[hsl(var(--muted-foreground))]">
              Tool: <span className="text-[hsl(var(--foreground))] capitalize">{toolMode}</span>
            </span>
            <span className="text-xs text-[hsl(var(--muted-foreground))]">
              Grid: <span className="text-[hsl(var(--foreground))]">{snapToGrid ? 'On' : 'Off'}</span>
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-[hsl(var(--muted-foreground))]">
              Left Click: Draw/Select
            </span>
            <span className="text-xs text-[hsl(var(--muted-foreground))]">
              Right Click: Pan
            </span>
            <span className="text-xs text-[hsl(var(--muted-foreground))]">
              Scroll: Zoom
            </span>
          </div>
        </div>
      </div>
      
      {/* Toast notifications */}
      <Toaster 
        position="bottom-right"
        toastOptions={{
          style: {
            background: 'hsl(var(--card))',
            border: '1px solid hsl(var(--border))',
            color: 'hsl(var(--foreground))',
          },
        }}
      />
    </div>
  );
}

export default App;
