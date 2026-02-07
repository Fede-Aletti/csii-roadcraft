import { useRef, useMemo, type ReactElement } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { RoadSegment } from '@/types';
import { ROAD_CONFIGS } from '@/types';
import { useCityStore } from '@/store/useCityStore';

interface RoadProps {
  road: RoadSegment;
  isPreview?: boolean;
  isSelected?: boolean;
}

export function RoadSegmentMesh({ road, isPreview = false, isSelected = false }: RoadProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const config = ROAD_CONFIGS[road.type];
  
  // Calculate road geometry
  const { position, rotation, scale } = useMemo(() => {
    const start = road.start;
    const end = road.end;
    
    // Calculate center position
    const center = new THREE.Vector3()
      .addVectors(start, end)
      .multiplyScalar(0.5);
    
    // Calculate length
    const length = start.distanceTo(end);
    
    // Calculate rotation
    const direction = new THREE.Vector3()
      .subVectors(end, start)
      .normalize();
    const angle = Math.atan2(direction.x, direction.z);
    
    return {
      position: center,
      rotation: angle,
      scale: { length, width: road.width }
    };
  }, [road.start, road.end, road.width]);
  
  // Glow animation for selected roads
  useFrame(({ clock }) => {
    if (meshRef.current && isSelected) {
      const material = meshRef.current.material as THREE.MeshStandardMaterial;
      if (material) {
        material.emissiveIntensity = 0.3 + Math.sin(clock.getElapsedTime() * 3) * 0.2;
      }
    }
  });
  
  // Create road geometry with lanes
  const roadGeometry = useMemo(() => {
    const shape = new THREE.Shape();
    const halfWidth = scale.width / 2;
    const length = scale.length;
    
    // Main road body
    shape.moveTo(-halfWidth, -length / 2);
    shape.lineTo(halfWidth, -length / 2);
    shape.lineTo(halfWidth, length / 2);
    shape.lineTo(-halfWidth, length / 2);
    shape.closePath();
    
    return new THREE.ShapeGeometry(shape);
  }, [scale.width, scale.length]);
  
  // Lane markings
  const laneMarkings = useMemo(() => {
    if (config.laneCount <= 1) return null;
    
    const markings: ReactElement[] = [];
    const laneWidth = scale.width / config.laneCount;
    const length = scale.length;
    
    for (let i = 1; i < config.laneCount; i++) {
      const offset = -scale.width / 2 + i * laneWidth;
      
      const points = new Float32Array([0, 0, -length / 2, 0, 0, length / 2]);
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute('position', new THREE.BufferAttribute(points, 3));
      
      markings.push(
        <lineSegments key={i} position={[offset, 0.02, 0]} geometry={geometry}>
          <lineBasicMaterial 
            color="#ffffff" 
            transparent 
            opacity={0.6}
            linewidth={1}
          />
        </lineSegments>
      );
    }
    
    return markings;
  }, [config.laneCount, scale.width, scale.length]);
  
  // Border highlight for selected roads
  const borderGeometry = useMemo(() => {
    const shape = new THREE.Shape();
    const halfWidth = scale.width / 2 + 0.1;
    const length = scale.length + 0.2;
    
    shape.moveTo(-halfWidth, -length / 2);
    shape.lineTo(halfWidth, -length / 2);
    shape.lineTo(halfWidth, length / 2);
    shape.lineTo(-halfWidth, length / 2);
    shape.closePath();
    
    return new THREE.ShapeGeometry(shape);
  }, [scale.width, scale.length]);
  
  return (
    <group 
      position={position} 
      rotation={[0, rotation, 0]}
    >
      {/* Selection border */}
      {isSelected && (
        <mesh geometry={borderGeometry} position={[0, -0.01, 0]}>
          <meshBasicMaterial 
            color="#fbbf24" 
            transparent 
            opacity={0.5}
            side={THREE.DoubleSide}
          />
        </mesh>
      )}
      
      {/* Main road mesh */}
      <mesh 
        ref={meshRef}
        geometry={roadGeometry}
        position={[0, 0.01, 0]}
      >
        <meshStandardMaterial
          color={config.color}
          transparent={isPreview}
          opacity={isPreview ? 0.6 : 1}
          roughness={0.8}
          metalness={0.2}
          emissive={isSelected ? config.color : '#000000'}
          emissiveIntensity={isSelected ? 0.3 : 0}
          side={THREE.DoubleSide}
        />
      </mesh>
      
      {/* Lane markings */}
      {laneMarkings}
      
      {/* Road caps (rounded ends) */}
      <mesh position={[0, 0.01, -scale.length / 2]}>
        <cylinderGeometry args={[scale.width / 2, scale.width / 2, 0.02, 16]} />
        <meshStandardMaterial
          color={config.color}
          transparent={isPreview}
          opacity={isPreview ? 0.6 : 1}
          roughness={0.8}
        />
      </mesh>
      
      <mesh position={[0, 0.01, scale.length / 2]}>
        <cylinderGeometry args={[scale.width / 2, scale.width / 2, 0.02, 16]} />
        <meshStandardMaterial
          color={config.color}
          transparent={isPreview}
          opacity={isPreview ? 0.6 : 1}
          roughness={0.8}
        />
      </mesh>
    </group>
  );
}

// Component to render all roads
export function RoadNetwork() {
  const { roads, selectedRoadId, isDrawing, drawStart, drawEnd, currentRoadType } = useCityStore();
  
  return (
    <group>
      {/* Existing roads */}
      {roads.map((road) => (
        <RoadSegmentMesh 
          key={road.id} 
          road={road} 
          isSelected={road.id === selectedRoadId}
        />
      ))}
      
      {/* Preview road while drawing */}
      {isDrawing && drawStart && drawEnd && (
        <RoadSegmentMesh 
          road={{
            id: 'preview',
            type: currentRoadType,
            start: drawStart,
            end: drawEnd,
            width: ROAD_CONFIGS[currentRoadType].width,
            createdAt: Date.now()
          }}
          isPreview={true}
        />
      )}
    </group>
  );
}
