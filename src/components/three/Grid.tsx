import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useCityStore } from '@/store/useCityStore';

export function BlueprintGrid() {
  const minorLinesRef = useRef<THREE.LineSegments>(null);
  const majorLinesRef = useRef<THREE.LineSegments>(null);
  const { showGrid, gridSize } = useCityStore();
  
  // Create grid lines
  const { minorGeometry, majorGeometry } = useMemo(() => {
    const size = 200;
    const divisions = Math.floor(size / gridSize);
    const halfSize = size / 2;
    
    const minorPoints: number[] = [];
    const majorPoints: number[] = [];
    
    // Minor grid lines
    for (let i = 0; i <= divisions; i++) {
      const pos = -halfSize + i * gridSize;
      minorPoints.push(-halfSize, 0, pos, halfSize, 0, pos);
      minorPoints.push(pos, 0, -halfSize, pos, 0, halfSize);
    }
    
    // Major grid lines (every 5 units)
    const majorGridSize = gridSize * 5;
    const majorDivisions = Math.floor(size / majorGridSize);
    for (let i = 0; i <= majorDivisions; i++) {
      const pos = -halfSize + i * majorGridSize;
      majorPoints.push(-halfSize, 0, pos, halfSize, 0, pos);
      majorPoints.push(pos, 0, -halfSize, pos, 0, halfSize);
    }
    
    const minorGeo = new THREE.BufferGeometry();
    minorGeo.setAttribute('position', new THREE.Float32BufferAttribute(minorPoints, 3));
    
    const majorGeo = new THREE.BufferGeometry();
    majorGeo.setAttribute('position', new THREE.Float32BufferAttribute(majorPoints, 3));
    
    return { minorGeometry: minorGeo, majorGeometry: majorGeo };
  }, [gridSize]);
  
  // Subtle pulse animation
  useFrame(({ clock }) => {
    if (minorLinesRef.current) {
      const material = minorLinesRef.current.material as THREE.LineBasicMaterial;
      if (material) {
        material.opacity = 0.15 + Math.sin(clock.getElapsedTime() * 0.5) * 0.05;
      }
    }
  });
  
  if (!showGrid) return null;
  
  return (
    <group>
      {/* Minor grid lines */}
      <lineSegments ref={minorLinesRef} geometry={minorGeometry}>
        <lineBasicMaterial 
          color="#0ea5e9" 
          transparent 
          opacity={0.1} 
          linewidth={1}
        />
      </lineSegments>
      
      {/* Major grid lines */}
      <lineSegments ref={majorLinesRef} geometry={majorGeometry}>
        <lineBasicMaterial 
          color="#0ea5e9" 
          transparent 
          opacity={0.25} 
          linewidth={2}
        />
      </lineSegments>
      
      {/* Ground plane for raycasting */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]} visible={false}>
        <planeGeometry args={[200, 200]} />
        <meshBasicMaterial transparent opacity={0} />
      </mesh>
    </group>
  );
}
