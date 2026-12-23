import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, RoundedBox, Environment } from '@react-three/drei';

function BookMesh({ position, rotation, color, spineColor, scale = 1, speed = 1 }) {
  const groupRef = useRef();

  useFrame((state) => {
    if (!groupRef.current) return;
    groupRef.current.rotation.y += 0.003 * speed;
    groupRef.current.position.y =
      position[1] + Math.sin(state.clock.elapsedTime * 1.1 * speed + position[0]) * 0.12;
  });

  return (
    <group ref={groupRef} position={position} rotation={rotation} scale={scale}>
      {/* Back cover */}
      <RoundedBox args={[1.4, 1.9, 0.08]} radius={0.03} position={[0, 0, -0.14]}>
        <meshStandardMaterial color={color} roughness={0.35} metalness={0.15} />
      </RoundedBox>
      {/* Pages block */}
      <RoundedBox args={[1.32, 1.82, 0.24]} radius={0.02} position={[0.02, 0, 0]}>
        <meshStandardMaterial color="#f8fafc" roughness={0.8} />
      </RoundedBox>
      {/* Front cover */}
      <RoundedBox args={[1.4, 1.9, 0.08]} radius={0.03} position={[0, 0, 0.14]}>
        <meshStandardMaterial color={color} roughness={0.3} metalness={0.2} />
      </RoundedBox>
      {/* Spine */}
      <RoundedBox args={[0.1, 1.9, 0.36]} radius={0.03} position={[-0.68, 0, 0]}>
        <meshStandardMaterial color={spineColor || color} roughness={0.3} metalness={0.25} />
      </RoundedBox>
      {/* Gold accent band on cover */}
      <RoundedBox args={[0.85, 0.12, 0.02]} radius={0.01} position={[0.05, 0.4, 0.185]}>
        <meshStandardMaterial color="#fbbf24" roughness={0.25} metalness={0.7} />
      </RoundedBox>
    </group>
  );
}

function BookStack() {
  const stackRef = useRef();

  useFrame((state) => {
    if (!stackRef.current) return;
    stackRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.4) * 0.25 + 0.4;
  });

  return (
    <group ref={stackRef} position={[0, -1.15, 0]}>
      <RoundedBox args={[2.1, 0.32, 1.5]} radius={0.06} position={[0, 0, 0]}>
        <meshStandardMaterial color="#1e3a8a" roughness={0.35} metalness={0.15} />
      </RoundedBox>
      <RoundedBox args={[1.9, 0.28, 1.38]} radius={0.06} position={[0.06, 0.31, -0.04]} rotation={[0, 0.12, 0]}>
        <meshStandardMaterial color="#6d28d9" roughness={0.35} metalness={0.15} />
      </RoundedBox>
      <RoundedBox args={[1.7, 0.26, 1.25]} radius={0.06} position={[-0.04, 0.59, 0.05]} rotation={[0, -0.15, 0]}>
        <meshStandardMaterial color="#0284c7" roughness={0.35} metalness={0.15} />
      </RoundedBox>
    </group>
  );
}

function FloatingOrbs() {
  return (
    <>
      <Float speed={2} rotationIntensity={1.2} floatIntensity={1.4}>
        <mesh position={[-2.1, 1.6, -0.8]}>
          <icosahedronGeometry args={[0.28, 0]} />
          <meshStandardMaterial color="#a78bfa" roughness={0.2} metalness={0.6} />
        </mesh>
      </Float>
      <Float speed={1.6} rotationIntensity={1} floatIntensity={1.2}>
        <mesh position={[2.2, -0.6, -0.5]}>
          <octahedronGeometry args={[0.26, 0]} />
          <meshStandardMaterial color="#38bdf8" roughness={0.2} metalness={0.6} />
        </mesh>
      </Float>
      <Float speed={1.8} rotationIntensity={0.8} floatIntensity={1}>
        <mesh position={[1.8, 1.9, -1.2]}>
          <torusGeometry args={[0.24, 0.07, 16, 32]} />
          <meshStandardMaterial color="#fbbf24" roughness={0.25} metalness={0.7} />
        </mesh>
      </Float>
    </>
  );
}

class CanvasErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="w-full h-full flex items-center justify-center p-8 text-center">
          <div className="glass-card p-8 rounded-3xl max-w-sm text-white bg-white/10 border-white/20">
            <p className="text-lg font-bold">Athenaeum 3D Library</p>
            <p className="text-sm text-blue-100 mt-2">
              Modern digital catalog, circulation, and analytics suite.
            </p>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function Login3DScene() {
  return (
    <CanvasErrorBoundary>
      <Canvas camera={{ position: [0, 0.4, 5.4], fov: 45 }} dpr={[1, 2]}>
        <ambientLight intensity={0.75} />
        <directionalLight position={[5, 8, 5]} intensity={1.4} color="#ffffff" />
        <pointLight position={[-4, -2, 3]} intensity={0.8} color="#8B5CF6" />
        <pointLight position={[4, 3, 2]} intensity={0.7} color="#38bdf8" />

        <Float speed={1.4} rotationIntensity={0.3} floatIntensity={0.5}>
          <BookMesh
            position={[-1.15, 0.75, 0.2]}
            rotation={[0.25, 0.5, -0.15]}
            color="#3157D5"
            spineColor="#1e3a8a"
            scale={0.85}
            speed={0.9}
          />
        </Float>

        <Float speed={1.7} rotationIntensity={0.35} floatIntensity={0.6}>
          <BookMesh
            position={[1.2, 0.55, 0.4]}
            rotation={[-0.15, -0.55, 0.18]}
            color="#8B5CF6"
            spineColor="#5b21b6"
            scale={0.8}
            speed={1.1}
          />
        </Float>

        <Float speed={1.2} rotationIntensity={0.25} floatIntensity={0.4}>
          <BookMesh
            position={[0.05, 1.35, -0.6]}
            rotation={[0.35, 0.15, 0.1]}
            color="#0ea5e9"
            spineColor="#0369a1"
            scale={0.68}
            speed={0.8}
          />
        </Float>

        <BookStack />
        <FloatingOrbs />
        <Environment preset="city" />
      </Canvas>
    </CanvasErrorBoundary>
  );
}
