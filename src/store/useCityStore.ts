import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Vector3 } from 'three';
import type { RoadSegment, RoadType, ToolMode } from '@/types';
import { ROAD_CONFIGS } from '@/types';

interface CityState {
  // Road data
  roads: RoadSegment[];
  selectedRoadId: string | null;
  
  // Drawing state
  currentRoadType: RoadType;
  toolMode: ToolMode;
  isDrawing: boolean;
  drawStart: Vector3 | null;
  drawEnd: Vector3 | null;
  snapToGrid: boolean;
  gridSize: number;
  
  // UI state
  showGrid: boolean;
  showStats: boolean;
  
  // Camera
  cameraPosition: Vector3;
  cameraTarget: Vector3;
}

interface CityActions {
  // Road operations
  addRoad: (road: RoadSegment) => void;
  removeRoad: (id: string) => void;
  updateRoad: (id: string, updates: Partial<RoadSegment>) => void;
  clearAllRoads: () => void;
  selectRoad: (id: string | null) => void;
  
  // Drawing operations
  setRoadType: (type: RoadType) => void;
  setToolMode: (mode: ToolMode) => void;
  startDrawing: (point: Vector3) => void;
  updateDrawing: (point: Vector3) => void;
  endDrawing: () => void;
  cancelDrawing: () => void;
  setSnapToGrid: (snap: boolean) => void;
  setGridSize: (size: number) => void;
  
  // UI operations
  toggleGrid: () => void;
  toggleStats: () => void;
  
  // Camera
  setCameraPosition: (position: Vector3) => void;
  setCameraTarget: (target: Vector3) => void;
  resetCamera: () => void;
  
  // Import/Export
  exportBlueprint: () => string;
  importBlueprint: (json: string) => boolean;
}

const initialState: CityState = {
  roads: [],
  selectedRoadId: null,
  currentRoadType: 'street',
  toolMode: 'draw',
  isDrawing: false,
  drawStart: null,
  drawEnd: null,
  snapToGrid: true,
  gridSize: 2,
  showGrid: true,
  showStats: true,
  cameraPosition: new Vector3(50, 50, 50),
  cameraTarget: new Vector3(0, 0, 0),
};

export const useCityStore = create<CityState & CityActions>()(
  persist(
    (set, get) => ({
      ...initialState,
      
      // Road operations
      addRoad: (road) => set((state) => ({ 
        roads: [...state.roads, road] 
      })),
      
      removeRoad: (id) => set((state) => ({ 
        roads: state.roads.filter((r) => r.id !== id),
        selectedRoadId: state.selectedRoadId === id ? null : state.selectedRoadId
      })),
      
      updateRoad: (id, updates) => set((state) => ({
        roads: state.roads.map((r) => 
          r.id === id ? { ...r, ...updates } : r
        )
      })),
      
      clearAllRoads: () => set({ 
        roads: [], 
        selectedRoadId: null 
      }),
      
      selectRoad: (id) => set({ selectedRoadId: id }),
      
      // Drawing operations
      setRoadType: (type) => set({ currentRoadType: type }),
      
      setToolMode: (mode) => set({ 
        toolMode: mode,
        isDrawing: false,
        drawStart: null,
        drawEnd: null
      }),
      
      startDrawing: (point) => {
        const { snapToGrid, gridSize } = get();
        const snapped = snapToGrid 
          ? new Vector3(
              Math.round(point.x / gridSize) * gridSize,
              0,
              Math.round(point.z / gridSize) * gridSize
            )
          : point;
        
        set({ 
          isDrawing: true, 
          drawStart: snapped,
          drawEnd: snapped
        });
      },
      
      updateDrawing: (point) => {
        const { snapToGrid, gridSize } = get();
        const snapped = snapToGrid 
          ? new Vector3(
              Math.round(point.x / gridSize) * gridSize,
              0,
              Math.round(point.z / gridSize) * gridSize
            )
          : point;
        
        set({ drawEnd: snapped });
      },
      
      endDrawing: () => {
        const { drawStart, drawEnd, currentRoadType } = get();
        
        if (drawStart && drawEnd && !drawStart.equals(drawEnd)) {
          const config = ROAD_CONFIGS[currentRoadType];
          const newRoad: RoadSegment = {
            id: `road-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            type: currentRoadType,
            start: drawStart.clone(),
            end: drawEnd.clone(),
            width: config.width,
            createdAt: Date.now()
          };
          
          get().addRoad(newRoad);
        }
        
        set({ 
          isDrawing: false, 
          drawStart: null, 
          drawEnd: null 
        });
      },
      
      cancelDrawing: () => set({ 
        isDrawing: false, 
        drawStart: null, 
        drawEnd: null 
      }),
      
      setSnapToGrid: (snap) => set({ snapToGrid: snap }),
      setGridSize: (size) => set({ gridSize: size }),
      
      // UI operations
      toggleGrid: () => set((state) => ({ showGrid: !state.showGrid })),
      toggleStats: () => set((state) => ({ showStats: !state.showStats })),
      
      // Camera
      setCameraPosition: (position) => set({ cameraPosition: position }),
      setCameraTarget: (target) => set({ cameraTarget: target }),
      resetCamera: () => set({ 
        cameraPosition: new Vector3(50, 50, 50),
        cameraTarget: new Vector3(0, 0, 0)
      }),
      
      // Import/Export
      exportBlueprint: () => {
        const { roads } = get();
        const exportData = {
          version: '1.0',
          createdAt: new Date().toISOString(),
          roads: roads.map(r => ({
            ...r,
            start: { x: r.start.x, y: r.start.y, z: r.start.z },
            end: { x: r.end.x, y: r.end.y, z: r.end.z }
          }))
        };
        return JSON.stringify(exportData, null, 2);
      },
      
      importBlueprint: (json) => {
        try {
          const data = JSON.parse(json);
          if (data.roads && Array.isArray(data.roads)) {
            const importedRoads: RoadSegment[] = data.roads.map((r: any) => ({
              ...r,
              start: new Vector3(r.start.x, r.start.y, r.start.z),
              end: new Vector3(r.end.x, r.end.y, r.end.z)
            }));
            set({ roads: importedRoads });
            return true;
          }
          return false;
        } catch {
          return false;
        }
      }
    }),
    {
      name: 'city-blueprint-storage',
      partialize: (state) => ({ 
        roads: state.roads,
        currentRoadType: state.currentRoadType,
        snapToGrid: state.snapToGrid,
        gridSize: state.gridSize,
        showGrid: state.showGrid
      })
    }
  )
);
