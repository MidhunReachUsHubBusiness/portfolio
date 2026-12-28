import { Canvas } from "@react-three/fiber";
import { DoubleSide } from "three";

export default function Art({ index }: { index: number }) {
  return (
    <Canvas
      frameloop="demand"
      dpr={[1, 1.5]}
      camera={{ position: [0, 0, 6], fov: 40 }}
    >
      <ambientLight intensity={1.4} />
      <directionalLight position={[4, 6, 4]} intensity={3} />
      <group rotation={[0.45, 0.55, index * 0.8 - 0.45]}>
        {Array.from({ length: 19 }, (_, i) => (
          <mesh
            key={i}
            position={[0, 0, (i - 9) * 0.14]}
            rotation={[0, 0, i * (index + 1) * 0.046]}
          >
            <boxGeometry args={[2.2, 2.2, 0.052]} />
            <meshStandardMaterial
              side={DoubleSide}
              color={i === 15 ? "#ff723c" : i % 4 === 0 ? "#eef0ff" : "#3054dc"}
            />
          </mesh>
        ))}
      </group>
    </Canvas>
  );
}
