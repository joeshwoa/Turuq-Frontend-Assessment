"use client";

import { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";

/**
 * Decorative, non-interactive 3D "warehouse crates" cluster for the Home
 * hero. Deliberately self-contained: no HDRI/environment maps or textures
 * are fetched from a CDN, so the scene renders identically offline and in
 * production with zero extra network requests. Lighting is a plain
 * three-point setup (ambient + key + fill) instead of `<Environment>`.
 *
 * There is no OrbitControls here on purpose — the brief's target user
 * (a non-technical warehouse moderator) should never feel like this is
 * something they need to "figure out how to use." It only reacts passively
 * to auto-rotation and pointer position.
 */

type CrateSpec = {
  position: [number, number, number];
  size: [number, number, number];
  color: string;
  phase: number;
};

function useCrateLayout(): CrateSpec[] {
  return useMemo(
    () => [
      { position: [-1.6, 0.2, 0], size: [1.1, 1.1, 1.1], color: "#4338ca", phase: 0 },
      { position: [0.1, -0.5, 0.6], size: [1.4, 1, 1.2], color: "#6366f1", phase: 1.1 },
      { position: [1.7, 0.4, -0.4], size: [0.9, 0.9, 0.9], color: "#f59e0b", phase: 2.2 },
      { position: [0.9, 1.1, 0.8], size: [0.7, 0.7, 0.7], color: "#818cf8", phase: 3.3 },
      { position: [-1.1, -1, -0.6], size: [1, 1, 1], color: "#312e81", phase: 4.4 },
      { position: [-0.4, 0.9, -1], size: [0.8, 0.8, 0.8], color: "#fbbf24", phase: 5.5 },
    ],
    []
  );
}

function Crate({ crate }: { crate: CrateSpec }) {
  const ref = useRef<THREE.Mesh>(null);
  const baseY = crate.position[1];

  useFrame(({ clock }) => {
    if (!ref.current) return;
    ref.current.position.y = baseY + Math.sin(clock.elapsedTime * 0.8 + crate.phase) * 0.12;
  });

  return (
    <RoundedBox ref={ref} args={crate.size} radius={0.08} smoothness={4} position={crate.position}>
      <meshStandardMaterial color={crate.color} roughness={0.45} metalness={0.15} />
    </RoundedBox>
  );
}

function CrateCluster({ pointer }: { pointer: React.RefObject<[number, number]> }) {
  const groupRef = useRef<THREE.Group>(null);
  const crates = useCrateLayout();

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    // Slow continuous auto-rotation…
    groupRef.current.rotation.y += delta * 0.12;
    // …plus a gentle lerp toward the pointer for a subtle parallax feel.
    const [px, py] = pointer.current;
    groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, py * 0.2, 0.05);
    groupRef.current.rotation.z = THREE.MathUtils.lerp(groupRef.current.rotation.z, -px * 0.1, 0.05);
  });

  return (
    <group ref={groupRef}>
      {crates.map((crate, i) => (
        <Crate key={i} crate={crate} />
      ))}
    </group>
  );
}

function Lights() {
  return (
    <>
      <ambientLight intensity={0.7} />
      <directionalLight position={[4, 5, 3]} intensity={1.2} />
      <directionalLight position={[-4, -2, -3]} intensity={0.35} color="#818cf8" />
    </>
  );
}

export default function HeroScene({
  frameloop = "always",
}: {
  frameloop?: "always" | "never" | "demand";
}) {
  const pointer = useRef<[number, number]>([0, 0]);

  function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
    const bounds = event.currentTarget.getBoundingClientRect();
    pointer.current = [
      ((event.clientX - bounds.left) / bounds.width) * 2 - 1,
      ((event.clientY - bounds.top) / bounds.height) * 2 - 1,
    ];
  }

  return (
    <div className="size-full" onPointerMove={handlePointerMove}>
      <Canvas
        dpr={[1, 1.5]}
        gl={{ antialias: true, alpha: true }}
        camera={{ position: [0, 0, 6], fov: 42 }}
        frameloop={frameloop}
      >
        <Lights />
        <CrateCluster pointer={pointer} />
      </Canvas>
    </div>
  );
}
