import { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import type { Mesh } from 'three';

function SpinningCube() {
  const meshRef = useRef<Mesh>(null);

  useFrame((_, delta) => {
    const mesh = meshRef.current;
    if (!mesh) {
      return;
    }
    mesh.rotation.x += delta * 0.65;
    mesh.rotation.y += delta * 0.9;
  });

  return (
    <mesh ref={meshRef} castShadow receiveShadow>
      <boxGeometry args={[1.6, 1.6, 1.6]} />
      <meshStandardMaterial color="#F4A261" roughness={0.35} metalness={0.1} />
    </mesh>
  );
}

export function DemoCubeCanvas() {
  return (
    <div className="h-72 w-full max-w-md overflow-hidden rounded-2xl border-2 border-ink/15 bg-zone-home shadow-sm">
      <Canvas
        dpr={[1, 2]}
        camera={{ position: [3, 2.5, 4], fov: 45 }}
        aria-label="Spinning 3D cube proof of concept"
      >
        <color attach="background" args={['#FDE9D2']} />
        <ambientLight intensity={0.85} />
        <directionalLight position={[5, 6, 4]} intensity={1.2} />
        <SpinningCube />
      </Canvas>
    </div>
  );
}
