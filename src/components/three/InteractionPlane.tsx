import { useRef, useCallback } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useCityStore } from '@/store/useCityStore';

export function InteractionPlane() {
  const planeRef = useRef<THREE.Mesh>(null);
  const { camera, raycaster, pointer, scene } = useThree();
  const {
    toolMode,
    isDrawing,
    startDrawing,
    updateDrawing,
    endDrawing,
    cancelDrawing,
    selectRoad,
    roads
  } = useCityStore();
  
  // Get intersection point on the ground plane
  const getIntersectionPoint = useCallback((event: { point?: THREE.Vector3 }): THREE.Vector3 | null => {
    if (event.point) {
      const point = event.point.clone();
      point.y = 0;
      return point;
    }
    
    if (!planeRef.current) return null;
    
    raycaster.setFromCamera(pointer, camera);
    const intersects = raycaster.intersectObject(planeRef.current);
    
    if (intersects.length > 0) {
      const point = intersects[0].point.clone();
      point.y = 0;
      return point;
    }
    
    return null;
  }, [raycaster, pointer, camera]);
  
  // Handle pointer down
  const handlePointerDown = useCallback((event: { stopPropagation: () => void; point?: THREE.Vector3 }) => {
    event.stopPropagation();
    
    const point = getIntersectionPoint(event);
    if (!point) return;
    
    if (toolMode === 'draw') {
      startDrawing(point);
    } else if (toolMode === 'select') {
      // Raycast against roads to select
      raycaster.setFromCamera(pointer, camera);
      
      // Find all road meshes
      const roadMeshes: THREE.Object3D[] = [];
      scene.traverse((child) => {
        if (child.userData.isRoad) {
          roadMeshes.push(child);
        }
      });
      
      // Check intersections with roads
      // This is simplified - in a full implementation, we'd check against actual road geometries
      let closestRoad: string | null = null;
      let closestDistance = Infinity;
      
      roads.forEach((road) => {
        const roadCenter = new THREE.Vector3()
          .addVectors(road.start, road.end)
          .multiplyScalar(0.5);
        const distance = point.distanceTo(roadCenter);
        
        if (distance < road.width + 1 && distance < closestDistance) {
          closestDistance = distance;
          closestRoad = road.id;
        }
      });
      
      selectRoad(closestRoad);
    } else if (toolMode === 'erase') {
      // Find and remove road at point
      roads.forEach((road) => {
        const roadCenter = new THREE.Vector3()
          .addVectors(road.start, road.end)
          .multiplyScalar(0.5);
        const distance = point.distanceTo(roadCenter);
        
        if (distance < road.width + 1) {
          useCityStore.getState().removeRoad(road.id);
        }
      });
    }
  }, [toolMode, getIntersectionPoint, startDrawing, raycaster, pointer, camera, scene, roads, selectRoad]);
  
  // Handle pointer move
  const handlePointerMove = useCallback((event: { stopPropagation: () => void; point?: THREE.Vector3 }) => {
    event.stopPropagation();
    
    if (isDrawing && toolMode === 'draw') {
      const point = getIntersectionPoint(event);
      if (point) {
        updateDrawing(point);
      }
    }
  }, [isDrawing, toolMode, getIntersectionPoint, updateDrawing]);
  
  // Handle pointer up
  const handlePointerUp = useCallback((event: { stopPropagation: () => void }) => {
    event.stopPropagation();
    
    if (isDrawing && toolMode === 'draw') {
      endDrawing();
    }
  }, [isDrawing, toolMode, endDrawing]);
  
  // Handle right click to cancel
  const handleContextMenu = useCallback((event: { preventDefault: () => void }) => {
    event.preventDefault();
    if (isDrawing) {
      cancelDrawing();
    }
  }, [isDrawing, cancelDrawing]);
  
  return (
    <mesh
      ref={planeRef}
      rotation={[-Math.PI / 2, 0, 0]}
      position={[0, 0, 0]}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onContextMenu={handleContextMenu}
      visible={false}
    >
      <planeGeometry args={[200, 200]} />
      <meshBasicMaterial transparent opacity={0} />
    </mesh>
  );
}
