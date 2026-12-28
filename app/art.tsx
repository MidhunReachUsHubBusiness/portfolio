import { Canvas } from "@react-three/fiber";
import { useEffect, useState } from "react";

export default function Sculpture() {
  const [dark, set] = useState(false);
  useEffect(() => {
    const root = document.querySelector("main")!;
    const sync = () => set(root.dataset.theme === "dark");
    const observer = new MutationObserver(sync);
    sync();
    observer.observe(root, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });
    return () => observer.disconnect();
  }, []);
  return (
    <Canvas
      frameloop="demand"
      dpr={[1, 1.5]}
      camera={{ position: [0, 0, 6], fov: 40 }}
    >
      <ambientLight intensity={0.7} />
      <directionalLight position={[3, 5, 2]} intensity={4} />
      <directionalLight position={[-4, 1, -1]} intensity={6} color="#ff2948" />
      <directionalLight position={[0, -3, 2]} intensity={2} color="#fff3de" />
      <mesh rotation={[0.58, 0.25, -0.68]}>
        <torusKnotGeometry args={[1.03, 0.34, 212, 36, 2, 3]} />
        <meshStandardMaterial
          color={dark ? "#ff344b" : "#d21136"}
          metalness={0.35}
          roughness={0.24}
        />
      </mesh>
    </Canvas>
  );
}
