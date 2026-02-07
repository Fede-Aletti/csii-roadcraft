import { useState } from 'react';
import { 
  Car, 
  Route, 
  GitBranch, 
  Minus, 
  Footprints,
  Info,
  ChevronRight
} from 'lucide-react';
import type { RoadType } from '@/types';
import { ROAD_CONFIGS } from '@/types';
import { useCityStore } from '@/store/useCityStore';
import { cn } from '@/lib/utils';

const roadIcons: Record<RoadType, React.FC<{ className?: string }>> = {
  highway: Car,
  arterial: Route,
  collector: GitBranch,
  street: Minus,
  pedestrian: Footprints
};

export function RoadTypeSelector() {
  const { currentRoadType, setRoadType } = useCityStore();
  const [expanded, setExpanded] = useState(true);
  const [hoveredType, setHoveredType] = useState<RoadType | null>(null);
  
  const config = hoveredType ? ROAD_CONFIGS[hoveredType] : null;
  
  return (
    <div className="glass-panel rounded-xl overflow-hidden w-72">
      {/* Header */}
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full px-4 py-3 flex items-center justify-between bg-[hsl(var(--secondary))]/50 hover:bg-[hsl(var(--secondary))] transition-colors"
      >
        <span className="font-semibold text-sm flex items-center gap-2">
          <Route className="w-4 h-4 text-[hsl(var(--primary))]" />
          Road Types
        </span>
        <ChevronRight 
          className={cn(
            "w-4 h-4 transition-transform duration-200",
            expanded && "rotate-90"
          )} 
        />
      </button>
      
      {/* Road type buttons */}
      {expanded && (
        <div className="p-2 space-y-1">
          {(Object.keys(ROAD_CONFIGS) as RoadType[]).map((type) => {
            const Icon = roadIcons[type];
            const isActive = currentRoadType === type;
            const roadConfig = ROAD_CONFIGS[type];
            
            return (
              <button
                key={type}
                onClick={() => setRoadType(type)}
                onMouseEnter={() => setHoveredType(type)}
                onMouseLeave={() => setHoveredType(null)}
                className={cn(
                  "w-full px-3 py-2.5 rounded-lg flex items-center gap-3 transition-all duration-200 btn-tool",
                  isActive 
                    ? "active bg-[hsl(var(--primary))]/20" 
                    : "hover:bg-[hsl(var(--secondary))]/50"
                )}
              >
                {/* Color indicator */}
                <div 
                  className="w-3 h-3 rounded-full flex-shrink-0"
                  style={{ backgroundColor: roadConfig.color }}
                />
                
                {/* Icon */}
                <Icon className={cn(
                  "w-4 h-4 flex-shrink-0",
                  isActive ? "text-[hsl(var(--primary))]" : "text-[hsl(var(--muted-foreground))]"
                )} />
                
                {/* Name */}
                <span className={cn(
                  "text-sm flex-1 text-left",
                  isActive ? "text-[hsl(var(--foreground))]" : "text-[hsl(var(--muted-foreground))]"
                )}>
                  {roadConfig.name}
                </span>
                
                {/* Width indicator */}
                <span className="text-xs text-[hsl(var(--muted-foreground))]">
                  {roadConfig.width}u
                </span>
              </button>
            );
          })}
        </div>
      )}
      
      {/* Info panel */}
      {config && (
        <div className="px-4 py-3 border-t border-[hsl(var(--border))] bg-[hsl(var(--secondary))]/30">
          <div className="flex items-start gap-2">
            <Info className="w-4 h-4 text-[hsl(var(--primary))] mt-0.5 flex-shrink-0" />
            <div>
              <p className="text-xs text-[hsl(var(--muted-foreground))]">
                {config.description}
              </p>
              <div className="mt-2 flex items-center gap-3 text-xs">
                <span className="text-[hsl(var(--muted-foreground))]">
                  Lanes: <span className="text-[hsl(var(--foreground))]">{config.laneCount}</span>
                </span>
                <span className="text-[hsl(var(--muted-foreground))]">
                  Max Slope: <span className="text-[hsl(var(--foreground))]">{(config.maxSlope * 100).toFixed(0)}%</span>
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
