import { useRef, useEffect } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera } from '@react-three/drei';
import { EffectComposer, Bloom, Noise } from '@react-three/postprocessing';
import * as THREE from 'three';
import { BlueprintGrid } from './Grid';
import { RoadNetwork } from './Road';
import { InteractionPlane } from './InteractionPlane';
import { useCityStore } from '@/store/useCityStore';

// Camera controller that syncs with store
function CameraController() {
  const { camera } = useThree();
  const { setCameraPosition, setCameraTarget } = useCityStore();
  const controlsRef = useRef<any>(null);
  
  // Update store when camera moves
  useEffect(() => {
    const handleChange = () => {
      if (controlsRef.current) {
        setCameraPosition(camera.position.clone());
        setCameraTarget(controlsRef.current.target.clone());
      }
    };
    
    if (controlsRef.current) {
      controlsRef.current.addEventListener('change', handleChange);
    }
    
    return () => {
      if (controlsRef.current) {
        controlsRef.current.removeEventListener('change', handleChange);
      }
    };
  }, [camera, setCameraPosition, setCameraTarget]);
  
  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.05}
      minDistance={5}
      maxDistance={150}
      maxPolarAngle={Math.PI / 2 - 0.1}
      enablePan={true}
      panSpeed={1.5}
      zoomSpeed={1.2}
      rotateSpeed={0.8}
    />
  );
}

// Ambient lighting setup
function Lighting() {
  return (
    <>
      {/* Ambient light for base illumination */}
      <ambientLight intensity={0.4} color="#1e3a5f" />
      
      {/* Main directional light (sun) */}
      <directionalLight
        position={[50, 100, 50]}
        intensity={0.8}
        color="#ffffff"
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-far={200}
        shadow-camera-left={-100}
        shadow-camera-right={100}
        shadow-camera-top={100}
        shadow-camera-bottom={-100}
      />
      
      {/* Fill light from opposite side */}
      <directionalLight
        position={[-50, 50, -50]}
        intensity={0.3}
        color="#0ea5e9"
      />
      
      {/* Rim light for edge definition */}
      <spotLight
        position={[0, 80, -80]}
        intensity={0.5}
        color="#06b6d4"
        angle={Math.PI / 4}
        penumbra={0.5}
      />
    </>
  );
}

// Floating particles for atmosphere
function AtmosphereParticles() {
  const particlesRef = useRef<THREE.Points>(null);
  
  const particleCount = 200;
  const positions = new Float32Array(particleCount * 3);
  
  for (let i = 0; i < particleCount; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 150;
    positions[i * 3 + 1] = Math.random() * 30 + 5;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 150;
  }
  
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  
  return (
    <points ref={particlesRef} geometry={geometry}>
      <pointsMaterial
        size={0.3}
        color="#0ea5e9"
        transparent
        opacity={0.6}
        sizeAttenuation
      />
    </points>
  );
}

// Main scene content
function SceneContent() {
  const { cameraPosition } = useCityStore();
  
  return (
    <>
      <PerspectiveCamera
        makeDefault
        position={cameraPosition}
        fov={45}
        near={0.1}
        far={1000}
      />
      
      <CameraController />
      <Lighting />
      
      <BlueprintGrid />
      <RoadNetwork />
      <InteractionPlane />
      <AtmosphereParticles />
      
      {/* Post-processing effects */}
      <EffectComposer>
        <Bloom
          intensity={0.3}
          luminanceThreshold={0.7}
          luminanceSmoothing={0.9}
          height={300}
        />
        <Noise opacity={0.03} />
      </EffectComposer>
    </>
  );
}

// Main Scene component
export function Scene() {
  return (
    <Canvas
      className="canvas-container"
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      }}
      dpr={[1, 2]}
      style={{
        background: 'radial-gradient(ellipse at center, #1a2744 0%, #0f1723 100%)',
      }}
    >
      <SceneContent />
    </Canvas>
  );
}
