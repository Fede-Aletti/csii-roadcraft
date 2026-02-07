import { 
  MousePointer2, 
  Pencil, 
  Eraser, 
  Hand,
  Grid3X3,
  Magnet,
  Download,
  Upload,
  Trash2,
  RotateCcw
} from 'lucide-react';
import type { ToolMode } from '@/types';
import { useCityStore } from '@/store/useCityStore';
import { cn } from '@/lib/utils';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';

const tools: { mode: ToolMode; icon: React.FC<{ className?: string }>; label: string; shortcut?: string }[] = [
  { mode: 'select', icon: MousePointer2, label: 'Select', shortcut: 'V' },
  { mode: 'draw', icon: Pencil, label: 'Draw Road', shortcut: 'D' },
  { mode: 'erase', icon: Eraser, label: 'Erase', shortcut: 'E' },
  { mode: 'move', icon: Hand, label: 'Pan View', shortcut: 'H' },
];

export function Toolbar() {
  const { 
    toolMode, 
    setToolMode, 
    snapToGrid, 
    setSnapToGrid, 
    showGrid, 
    toggleGrid,
    clearAllRoads,
    exportBlueprint,
    importBlueprint,
    resetCamera
  } = useCityStore();
  
  const handleExport = () => {
    const data = exportBlueprint();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `city-blueprint-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };
  
  const handleImport = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (event) => {
          const content = event.target?.result as string;
          const success = importBlueprint(content);
          if (success) {
            alert('Blueprint loaded successfully!');
          } else {
            alert('Failed to load blueprint. Invalid file format.');
          }
        };
        reader.readAsText(file);
      }
    };
    input.click();
  };
  
  return (
    <TooltipProvider delayDuration={200}>
      <div className="glass-panel rounded-xl p-2 flex flex-col gap-2">
        {/* Tool buttons */}
        <div className="flex flex-col gap-1">
          {tools.map(({ mode, icon: Icon, label, shortcut }) => (
            <Tooltip key={mode}>
              <TooltipTrigger asChild>
                <button
                  onClick={() => setToolMode(mode)}
                  className={cn(
                    "p-2.5 rounded-lg transition-all duration-200 btn-tool flex items-center justify-center",
                    toolMode === mode 
                      ? "active bg-[hsl(var(--primary))]/20 text-[hsl(var(--primary))]" 
                      : "text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))] hover:bg-[hsl(var(--secondary))]/50"
                  )}
                >
                  <Icon className="w-5 h-5" />
                </button>
              </TooltipTrigger>
              <TooltipContent side="right" className="flex items-center gap-2">
                <span>{label}</span>
                {shortcut && (
                  <kbd className="px-1.5 py-0.5 text-xs bg-[hsl(var(--secondary))] rounded">
                    {shortcut}
                  </kbd>
                )}
              </TooltipContent>
            </Tooltip>
          ))}
        </div>
        
        {/* Divider */}
        <div className="h-px bg-[hsl(var(--border))] my-1" />
        
        {/* Toggle options */}
        <div className="flex flex-col gap-1">
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                onClick={() => setSnapToGrid(!snapToGrid)}
                className={cn(
                  "p-2.5 rounded-lg transition-all duration-200 flex items-center justify-center",
                  snapToGrid 
                    ? "bg-[hsl(var(--primary))]/20 text-[hsl(var(--primary))]" 
                    : "text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))] hover:bg-[hsl(var(--secondary))]/50"
                )}
              >
                <Magnet className="w-5 h-5" />
              </button>
            </TooltipTrigger>
            <TooltipContent side="right">
              Snap to Grid
            </TooltipContent>
          </Tooltip>
          
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                onClick={toggleGrid}
                className={cn(
                  "p-2.5 rounded-lg transition-all duration-200 flex items-center justify-center",
                  showGrid 
                    ? "bg-[hsl(var(--primary))]/20 text-[hsl(var(--primary))]" 
                    : "text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))] hover:bg-[hsl(var(--secondary))]/50"
                )}
              >
                <Grid3X3 className="w-5 h-5" />
              </button>
            </TooltipTrigger>
            <TooltipContent side="right">
              Toggle Grid
            </TooltipContent>
          </Tooltip>
        </div>
        
        {/* Divider */}
        <div className="h-px bg-[hsl(var(--border))] my-1" />
        
        {/* File operations */}
        <div className="flex flex-col gap-1">
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                onClick={handleExport}
                className="p-2.5 rounded-lg transition-all duration-200 text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))] hover:bg-[hsl(var(--secondary))]/50 flex items-center justify-center"
              >
                <Download className="w-5 h-5" />
              </button>
            </TooltipTrigger>
            <TooltipContent side="right">
              Export Blueprint
            </TooltipContent>
          </Tooltip>
          
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                onClick={handleImport}
                className="p-2.5 rounded-lg transition-all duration-200 text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))] hover:bg-[hsl(var(--secondary))]/50 flex items-center justify-center"
              >
                <Upload className="w-5 h-5" />
              </button>
            </TooltipTrigger>
            <TooltipContent side="right">
              Import Blueprint
            </TooltipContent>
          </Tooltip>
        </div>
        
        {/* Divider */}
        <div className="h-px bg-[hsl(var(--border))] my-1" />
        
        {/* Reset/Clear */}
        <div className="flex flex-col gap-1">
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                onClick={resetCamera}
                className="p-2.5 rounded-lg transition-all duration-200 text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))] hover:bg-[hsl(var(--secondary))]/50 flex items-center justify-center"
              >
                <RotateCcw className="w-5 h-5" />
              </button>
            </TooltipTrigger>
            <TooltipContent side="right">
              Reset Camera
            </TooltipContent>
          </Tooltip>
          
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                onClick={() => {
                  if (confirm('Are you sure you want to clear all roads?')) {
                    clearAllRoads();
                  }
                }}
                className="p-2.5 rounded-lg transition-all duration-200 text-[hsl(var(--destructive))] hover:bg-[hsl(var(--destructive))]/20 flex items-center justify-center"
              >
                <Trash2 className="w-5 h-5" />
              </button>
            </TooltipTrigger>
            <TooltipContent side="right">
              Clear All Roads
            </TooltipContent>
          </Tooltip>
        </div>
      </div>
    </TooltipProvider>
  );
}
