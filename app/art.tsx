import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import {
  Group,
  MathUtils,
  SphereGeometry,
  CatmullRomCurve3,
  Vector3,
} from "three";
import { expressions, type ActorProps } from "./ember";

type Point = [number, number, number];
const gold = "#ffab2f",
  coal = "#241924",
  red = "#ec1625",
  vanilla = "#ffedb5";
function Bead({
  at,
  size,
  tint,
  glow = 0,
  turn = 0,
}: {
  at: Point;
  size: Point;
  tint: string;
  glow?: number;
  turn?: number;
}) {
  return (
    <mesh position={at} scale={size} rotation-z={turn}>
      <sphereGeometry args={[1, 18, 12]} />
      <meshStandardMaterial
        color={tint}
        roughness={0.36}
        emissive={tint}
        emissiveIntensity={glow}
      />
    </mesh>
  );
}
// Taper a sphere along a curling centreline. The base stays rounded.
function Flame({
  at,
  size,
  turn = 0,
  tint = red,
  curl = 0.45,
}: {
  at: Point;
  size: Point;
  turn?: number;
  tint?: string;
  curl?: number;
}) {
  const geometry = useMemo(() => {
    const g = new SphereGeometry(1, 24, 20),
      p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i),
        t = (y + 1) / 2,
        k = 1.33 - 1.14 * t;
      p.setXYZ(
        i,
        p.getX(i) * k + curl * (t ** 3 * 2 - Math.sin(t * 5) * 0.33),
        y,
        p.getZ(i) * k,
      );
    }
    g.computeVertexNormals();
    return g;
  }, [curl]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return (
    <mesh geometry={geometry} scale={size} position={at} rotation-z={turn}>
      <meshStandardMaterial
        color={tint}
        emissive={tint}
        emissiveIntensity={0.24}
      />
    </mesh>
  );
}
function Arc({
  points,
  width,
  tint,
}: {
  points: Point[];
  width: number;
  tint: string;
}) {
  const path = new CatmullRomCurve3(points.map((p) => new Vector3(...p)));
  return (
    <mesh>
      <tubeGeometry args={[path, 14, width, 8, false]} />
      <meshBasicMaterial color={tint} />
    </mesh>
  );
}
function Spirit({ mood, motion, beat }: ActorProps) {
  const body = useRef<Group>(null!),
    head = useRef<Group>(null!),
    fire = useRef<Group>(null!),
    arms = useRef<Group>(null!),
    sparks = useRef<Group>(null!);
  const start = useRef(0);
  const invalidate = useThree((s) => s.invalidate);
  const [roll, yaw, smile, pitch, lift] = expressions[mood];
  const angry = mood === "angry",
    sad = mood === "sad",
    happy = mood === "happy",
    confused = mood === "puzzled" || mood === "subject";
  useEffect(() => {
    start.current = performance.now();
    invalidate();
  }, [mood, beat, invalidate]);
  useEffect(() => {
    if (!motion) return;
    const id = setInterval(() => invalidate(), 70);
    return () => clearInterval(id);
  }, [motion, invalidate]);
  useFrame(({ clock }, delta) => {
    const t = clock.elapsedTime,
      age = (performance.now() - start.current) / 1000;
    const impulse = motion ? Math.exp(-age * 3.2) * Math.sin(age * 16) : 0;
    const wave = motion ? Math.sin(2.4 * t) : 0;
    const mix = (a: number, b: number) =>
      motion ? MathUtils.damp(a, b, 9, Math.min(delta, 0.12)) : b;
    body.current.position.y = mix(body.current.position.y, lift) + wave * 0.002;
    body.current.position.x = angry ? impulse * 0.24 : 0;
    body.current.rotation.y = happy ? impulse * 0.6 : 0;
    body.current.scale.setScalar(1 + (happy ? 0.16 : 0.045) * impulse);
    const h = head.current;
    h.rotation.z =
      mix(h.rotation.z, roll + wave * 0.025) +
      impulse * (confused ? 0.13 : 0.024);
    h.rotation.y = mix(h.rotation.y, yaw) + (angry ? 0.26 : 0.02) * impulse;
    h.rotation.x = mix(h.rotation.x, pitch) + (sad ? 0.2 : 0.035) * impulse;
    h.position.y = 0.26 + wave * 0.025 + (happy ? 0.28 : 0.06) * impulse;
    fire.current.scale.y =
      mix(fire.current.scale.y, angry ? 1.27 : sad ? 0.72 : 1) + wave * 0.007;
    fire.current.rotation.z = 0.05 * wave;
    sparks.current.children.forEach((spark, i) => {
      const f = ((motion ? t * (angry ? 0.78 : 0.36) : 0) + i * 0.618) % 1;
      spark.position.set(
        (i % 2 ? 1 : -1) * (1.08 + 0.36 * Math.sin(i + f * 2.5)),
        f * 3.3 - 1.52,
        -0.22,
      );
      spark.scale.setScalar(0.047 * Math.sin(Math.PI * f));
    });
    arms.current.children.forEach((arm, i) => {
      const raised =
        happy || angry || (mood === "name" && i === 1) || (confused && i === 0);
      const angle = raised
        ? 2.13
        : sad
          ? 0.03
          : mood === "message"
            ? 0.62
            : 0.26;
      arm.rotation.z =
        (i ? 1 : -1) *
        mix(
          Math.abs(arm.rotation.z),
          angle + wave * 0.09 + (raised ? 0.48 : 0.15) * impulse,
        );
    });
    if (motion && age < 1.4) invalidate();
  });
  return (
    <group ref={body}>
      <group position={[0, -0.42, -0.35]}>
        {[-1, 1].map((s) => (
          <group key={s}>
            <Flame
              at={[s * 0.86, 0.12, 0]}
              size={[0.42, 0.95, 0.35]}
              turn={-s * 0.65}
              curl={s * 0.4}
            />
            <Flame
              at={[s * 0.91, 0.12, 0.22]}
              size={[0.24, 0.66, 0.21]}
              turn={-s * 0.65}
              tint={gold}
              curl={s * 0.4}
            />
            <Bead
              at={[s * 0.29, -0.84, 0.23]}
              size={[0.22, 0.26, 0.3]}
              tint={coal}
              turn={s * 0.25}
            />
            <Bead
              at={[s * 0.3, -0.86, 0.44]}
              size={[0.18, 0.12, 0.11]}
              tint={red}
            />
          </group>
        ))}
      </group>
      <Bead at={[0, -0.73, 0]} size={[0.56, 0.62, 0.47]} tint={coal} />
      <Bead at={[0, -0.85, 0.3]} size={[0.36, 0.39, 0.21]} tint="#57212b" />
      <group ref={arms}>
        {[-1, 1].map((s) => (
          <group key={s} position={[0.49 * s, -0.53, 0.44]}>
            <Bead at={[0, -0.25, 0]} size={[0.17, 0.3, 0.19]} tint={coal} />
            <Bead at={[0, -0.4, 0.02]} size={[0.19, 0.085, 0.2]} tint={gold} />
            <Bead at={[0, -0.54, 0.04]} size={[0.205, 0.19, 0.2]} tint={red} />
            <Bead
              at={[-s * 0.135, -0.5, 0.16]}
              size={[0.09, 0.11, 0.1]}
              tint="#ff5525"
            />
          </group>
        ))}
      </group>
      <Bead
        at={[0, -0.45, 0.15]}
        size={[0.69, 0.19, 0.56]}
        tint={red}
        turn={-0.09}
      />
      <Bead
        at={[0, -0.6, 0.28]}
        size={[0.56, 0.13, 0.38]}
        tint="#9b1024"
        turn={0.1}
      />
      <Flame
        at={[0, -0.72, 0.61]}
        size={[0.13, 0.18, 0.1]}
        tint={gold}
        curl={0.2}
      />
      <group ref={head}>
        <group ref={fire} position={[0, 0.47, -0.1]}>
          <Flame
            at={[-0.22, 0.28, 0]}
            size={[0.52, 0.65, 0.42]}
            curl={0.37}
            turn={0.18}
          />
          <Flame
            at={[0.24, 0.23, 0]}
            size={[0.34, 0.51, 0.36]}
            tint="#ff4213"
            curl={0.38}
          />
          <Flame
            at={[-0.08, 0.25, 0.33]}
            size={[0.26, 0.52, 0.22]}
            tint={gold}
            curl={0.36}
          />
        </group>
        {[-1, 1].map((s) => (
          <group
            key={s}
            position={[s * 0.69, 0.48, 0]}
            rotation-z={-s * (sad ? 1.22 : 0.44)}
          >
            <Flame
              at={[0, 0, 0]}
              size={[0.38, 0.63, 0.34]}
              tint={coal}
              curl={s * 0.095}
            />
            <Flame
              at={[0, 0.04, 0.18]}
              size={[0.26, 0.44, 0.22]}
              tint="#ff4c15"
              curl={s * 0.08}
            />
          </group>
        ))}
        <Bead at={[0, 0.02, 0]} size={[1.02, 0.79, 0.72]} tint="#ed261a" />
        <Bead at={[0, -0.05, 0.23]} size={[0.94, 0.68, 0.61]} tint={coal} />
        <Flame
          at={[0, 0.5, 0.63]}
          size={[0.1, 0.16, 0.08]}
          tint={gold}
          curl={0.12}
        />
        {[-1, 1].map((s) => (
          <group
            key={s}
            position={[s * 0.38, -0.025, 0.78]}
            rotation-y={s * 0.24}
          >
            {happy ? (
              <Arc
                points={[
                  [-0.14, 0.01, 0],
                  [0, 0.13, 0.04],
                  [0.14, 0.01, 0],
                ]}
                width={0.044}
                tint={vanilla}
              />
            ) : (
              <>
                <Bead
                  at={[0, 0, 0]}
                  size={[0.15, angry ? 0.135 : 0.207, 0.063]}
                  tint={gold}
                  glow={0.62}
                />
                <Bead
                  at={[yaw * 0.2, sad ? -0.05 : 0, 0.05]}
                  size={[0.082, angry ? 0.098 : 0.147, 0.044]}
                  tint="#2e1016"
                />
                <Bead
                  at={[-0.035, 0.07, 0.095]}
                  size={[0.036, 0.045, 0.018]}
                  tint="white"
                  glow={1}
                />
              </>
            )}
            <Bead
              at={[0, confused && s === 1 ? 0.36 : 0.27, 0.002]}
              size={[0.185, 0.041, 0.04]}
              turn={s * (angry ? 0.53 : sad ? -0.47 : confused ? 0.23 : 0.04)}
              tint={vanilla}
            />
            <Bead
              at={[s * 0.16, -0.195, -0.032]}
              size={[0.108, 0.042, 0.025]}
              tint="#ff3844"
              glow={0.35}
            />
            {sad && (
              <Flame
                at={[s * 0.06, -0.26, 0.045]}
                size={[0.085, 0.13, 0.05]}
                tint="#84ccff"
                curl={0}
              />
            )}
          </group>
        ))}
        {confused || mood === "email" ? (
          <Bead
            at={[0, -0.23, 0.831]}
            size={[0.08, 0.105, 0.04]}
            tint={vanilla}
          />
        ) : (
          <Arc
            points={[
              [-0.15, -0.19, 0.823],
              [0, -0.19 - smile, 0.85],
              [0.15, -0.19, 0.823],
            ]}
            tint={vanilla}
            width={0.026}
          />
        )}
      </group>
      <group ref={sparks}>
        {Array.from({ length: 14 }, (_, i) => (
          <mesh key={i}>
            <octahedronGeometry />
            <meshBasicMaterial color={i % 3 ? gold : red} />
          </mesh>
        ))}
      </group>
    </group>
  );
}
export default function Ember(props: ActorProps) {
  return (
    <Canvas
      frameloop="demand"
      dpr={[1, 1.25]}
      camera={{ position: [0, 0, 6.8], fov: 36 }}
      gl={{ antialias: true, alpha: true }}
    >
      <ambientLight intensity={1.15} />
      <directionalLight position={[2, 5, 4]} intensity={2.1} />
      <directionalLight position={[-4, 2, -2]} intensity={4} color="#ff9856" />
      <directionalLight position={[3, 0, -2]} intensity={3} color="#ff2728" />
      <Spirit {...props} />
    </Canvas>
  );
}
