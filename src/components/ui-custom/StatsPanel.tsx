import { useMemo } from 'react';
import { 
  Ruler, 
  GitBranch, 
  Layers,
  MapPin,
  TrendingUp
} from 'lucide-react';
import { useCityStore } from '@/store/useCityStore';
import { ROAD_CONFIGS } from '@/types';

export function StatsPanel() {
  const { roads, showStats } = useCityStore();
  
  const stats = useMemo(() => {
    const totalRoads = roads.length;
    const totalLength = roads.reduce((sum, road) => {
      return sum + road.start.distanceTo(road.end);
    }, 0);
    
    const roadTypeCounts = roads.reduce((acc, road) => {
      acc[road.type] = (acc[road.type] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    
    const avgLength = totalRoads > 0 ? totalLength / totalRoads : 0;
    
    // Calculate total area (rough estimate)
    const totalArea = roads.reduce((sum, road) => {
      const length = road.start.distanceTo(road.end);
      return sum + length * road.width;
    }, 0);
    
    return {
      totalRoads,
      totalLength,
      avgLength,
      totalArea,
      roadTypeCounts
    };
  }, [roads]);
  
  if (!showStats) return null;
  
  return (
    <div className="glass-panel rounded-xl p-4 w-64">
      <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
        <TrendingUp className="w-4 h-4 text-[hsl(var(--primary))]" />
        City Statistics
      </h3>
      
      {/* Main stats */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs text-[hsl(var(--muted-foreground))] flex items-center gap-1.5">
            <GitBranch className="w-3.5 h-3.5" />
            Total Roads
          </span>
          <span className="text-sm font-medium">{stats.totalRoads}</span>
        </div>
        
        <div className="flex items-center justify-between">
          <span className="text-xs text-[hsl(var(--muted-foreground))] flex items-center gap-1.5">
            <Ruler className="w-3.5 h-3.5" />
            Total Length
          </span>
          <span className="text-sm font-medium">{stats.totalLength.toFixed(1)}u</span>
        </div>
        
        <div className="flex items-center justify-between">
          <span className="text-xs text-[hsl(var(--muted-foreground))] flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5" />
            Avg Length
          </span>
          <span className="text-sm font-medium">{stats.avgLength.toFixed(1)}u</span>
        </div>
        
        <div className="flex items-center justify-between">
          <span className="text-xs text-[hsl(var(--muted-foreground))] flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5" />
            Road Area
          </span>
          <span className="text-sm font-medium">{stats.totalArea.toFixed(1)}u²</span>
        </div>
      </div>
      
      {/* Road type breakdown */}
      {stats.totalRoads > 0 && (
        <>
          <div className="h-px bg-[hsl(var(--border))] my-3" />
          
          <h4 className="text-xs font-medium text-[hsl(var(--muted-foreground))] mb-2">
            Road Types
          </h4>
          
          <div className="space-y-1.5">
            {Object.entries(stats.roadTypeCounts).map(([type, count]) => {
              const config = ROAD_CONFIGS[type as keyof typeof ROAD_CONFIGS];
              const percentage = (count / stats.totalRoads) * 100;
              
              return (
                <div key={type} className="flex items-center gap-2">
                  <div 
                    className="w-2 h-2 rounded-full flex-shrink-0"
                    style={{ backgroundColor: config.color }}
                  />
                  <span className="text-xs flex-1">{config.name}</span>
                  <div className="flex items-center gap-2">
                    <div className="w-16 h-1.5 bg-[hsl(var(--secondary))] rounded-full overflow-hidden">
                      <div 
                        className="h-full rounded-full transition-all duration-300"
                        style={{ 
                          width: `${percentage}%`,
                          backgroundColor: config.color
                        }}
                      />
                    </div>
                    <span className="text-xs text-[hsl(var(--muted-foreground))] w-6 text-right">
                      {count}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
