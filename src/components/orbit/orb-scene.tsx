import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type MutableRefObject } from "react";
import * as THREE from "three";

type Pointer = { x: number; y: number };

function useSharedPointer() {
  const pointer = useRef<Pointer>({ x: 0, y: 0 });
  useEffect(() => {
    const onMove = (event: PointerEvent) => {
      pointer.current.x = (event.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (event.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);
  return pointer;
}

function EnvironmentRig() {
  const gl = useThree((state) => state.gl);
  const scene = useThree((state) => state.scene);
  useLayoutEffect(() => {
    const envScene = new THREE.Scene();
    const shell = new THREE.Mesh(
      new THREE.SphereGeometry(8, 32, 24),
      new THREE.MeshBasicMaterial({ color: 0x07080c, side: THREE.BackSide }),
    );
    envScene.add(shell);
    const addPanel = (color: number, w: number, h: number, pos: [number, number, number]) => {
      const mesh = new THREE.Mesh(
        new THREE.PlaneGeometry(w, h),
        new THREE.MeshBasicMaterial({ color }),
      );
      mesh.position.set(pos[0], pos[1], pos[2]);
      mesh.lookAt(0, 0, 0);
      envScene.add(mesh);
    };
    addPanel(0xf4f6fa, 7, 3.1, [0.4, 3.1, -6]);
    addPanel(0xd5dbe3, 2.2, 6.2, [-6.2, 0.3, 0.6]);
    addPanel(0x8d97a4, 3.1, 5.2, [6.1, -0.5, -0.8]);
    addPanel(0x146b52, 0.28, 5.6, [4.4, 0.1, -4.2]);
    addPanel(0x12161c, 6.4, 1.8, [0, -3.6, -5]);
    const pmrem = new THREE.PMREMGenerator(gl);
    const texture = pmrem.fromScene(envScene, 0).texture;
    scene.environment = texture;
    const withIntensity = scene as THREE.Scene & { environmentIntensity?: number };
    withIntensity.environmentIntensity = 1.2;
    pmrem.dispose();
    return () => {
      texture.dispose();
      scene.environment = null;
      shell.geometry.dispose();
      (shell.material as THREE.Material).dispose();
    };
  }, [gl, scene]);
  return null;
}

function Dust({ count }: { count: number }) {
  const geometry = useMemo(() => {
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i += 1) {
      const radius = 2.5 + Math.random() * 2.6;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta) * 0.62;
      positions[i * 3 + 2] = radius * Math.cos(phi);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    return geo;
  }, [count]);
  const ref = useRef<THREE.Points>(null);
  useFrame((_, delta) => {
    if (ref.current) ref.current.rotation.y += Math.min(delta, 0.05) * 0.025;
  });
  return (
    <points ref={ref} geometry={geometry}>
      <pointsMaterial
        color="#d5dbe4"
        size={0.014}
        sizeAttenuation
        transparent
        opacity={0.65}
        depthWrite={false}
      />
    </points>
  );
}

function OrbModel({
  pointer,
  reduced,
  tier,
}: {
  pointer: MutableRefObject<Pointer>;
  reduced: boolean;
  tier: "low" | "high";
}) {
  const group = useRef<THREE.Group>(null);
  const rings = useRef<THREE.Group>(null);
  const key = useRef<THREE.DirectionalLight>(null);
  const satellite = useRef<THREE.Mesh>(null);
  const segments = tier === "low" ? 64 : 128;
  // A restrained multi-frequency displacement gives the chrome object a liquid,
  // folded silhouette instead of a stock perfect sphere.
  const liquidGeometry = useMemo(() => {
    const geometry = new THREE.SphereGeometry(1.15, segments, segments);
    const position = geometry.attributes.position;
    const vertex = new THREE.Vector3();
    for (let i = 0; i < position.count; i += 1) {
      vertex.fromBufferAttribute(position, i);
      const n = vertex.clone().normalize();
      const waveA = Math.sin(n.x * 5.2 + n.y * 3.1) * Math.cos(n.z * 4.7);
      const waveB = Math.sin(n.y * 8.0 - n.z * 3.4) * Math.cos(n.x * 6.1);
      const waveC = Math.cos((n.x + n.z) * 10.5 + n.y * 2.2);
      const fold = 1 + waveA * 0.055 + waveB * 0.032 + waveC * 0.018;
      vertex.multiplyScalar(fold);
      position.setXYZ(i, vertex.x, vertex.y, vertex.z);
    }
    geometry.computeVertexNormals();
    return geometry;
  }, [segments]);

  useEffect(() => () => liquidGeometry.dispose(), [liquidGeometry]);

  useFrame((state, delta) => {
    const step = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    if (group.current) {
      if (!reduced) group.current.rotation.y += step * 0.18;
      const floatY = reduced ? 0 : Math.sin(t * 0.55) * 0.12;
      const targetX = pointer.current.x * 0.28;
      const targetY = floatY - pointer.current.y * 0.16;
      group.current.position.x += (targetX - group.current.position.x) * 0.045;
      group.current.position.y += (targetY - group.current.position.y) * 0.045;
    }
    if (rings.current && !reduced) {
      rings.current.rotation.z += step * 0.22;
      rings.current.rotation.y += step * 0.08;
    }
    if (key.current) {
      const lx = 3.4 + pointer.current.x * 2.4;
      const ly = 4.2 - pointer.current.y * 1.6;
      key.current.position.x += (lx - key.current.position.x) * 0.06;
      key.current.position.y += (ly - key.current.position.y) * 0.06;
    }
    if (satellite.current && !reduced) {
      const orbit = t * 0.42;
      satellite.current.position.set(Math.cos(orbit) * 1.92, Math.sin(orbit) * 0.28, Math.sin(orbit) * 1.92);
    }
  });

  return (
    <group ref={group}>
      <directionalLight ref={key} position={[3.6, 4.2, 3.2]} intensity={2.5} color="#f5f7fb" />
      <mesh geometry={liquidGeometry}>
        <meshPhysicalMaterial
          color="#d7dde6"
          metalness={1}
          roughness={0.035}
          clearcoat={1}
          clearcoatRoughness={0.018}
          reflectivity={1}
          iridescence={0.32}
          iridescenceIOR={1.28}
          iridescenceThicknessRange={[120, 460]}
          envMapIntensity={1.35}
        />
      </mesh>
      <group ref={rings}>
        <mesh rotation={[Math.PI / 2.35, 0.15, 0]}>
          <torusGeometry args={[1.72, 0.007, 12, tier === "low" ? 90 : 160]} />
          <meshStandardMaterial color="#e7ebf1" metalness={1} roughness={0.22} />
        </mesh>
        <mesh rotation={[1.05, 0.45, 0.2]}>
          <torusGeometry args={[2.08, 0.0045, 10, tier === "low" ? 80 : 140]} />
          <meshStandardMaterial
            color="#b7c0cc"
            metalness={1}
            roughness={0.28}
            emissive="#12382c"
            emissiveIntensity={0.35}
          />
        </mesh>
      </group>
      <mesh ref={satellite}>
        <sphereGeometry args={[0.042, 20, 20]} />
        <meshStandardMaterial color="#f2f4f8" metalness={1} roughness={0.12} emissive="#1f8a6a" emissiveIntensity={0.55} />
      </mesh>
    </group>
  );
}

function ShadowDisc() {
  const texture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    const gradient = ctx.createRadialGradient(128, 128, 16, 128, 128, 122);
    gradient.addColorStop(0, "rgba(0,0,0,0.55)");
    gradient.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 256, 256);
    const map = new THREE.CanvasTexture(canvas);
    map.needsUpdate = true;
    return map;
  }, []);
  if (!texture) return null;
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.58, 0]}>
      <planeGeometry args={[3.6, 3.6]} />
      <meshBasicMaterial map={texture} transparent depthWrite={false} />
    </mesh>
  );
}

function Scene({
  pointer,
  reduced,
  tier,
  anchor,
}: {
  pointer: MutableRefObject<Pointer>;
  reduced: boolean;
  tier: "low" | "high";
  anchor: "center" | "right";
}) {
  return (
    <>
      <EnvironmentRig />
      <ambientLight intensity={0.18} />
      <directionalLight position={[-4.5, 1.2, -2]} intensity={0.65} color="#9eb0c4" />
      <pointLight position={[2.2, -0.2, 1.8]} intensity={2.4} color="#1f8a6a" distance={9} decay={2} />
      <group position={[anchor === "right" ? 1.35 : 0, 0.05, 0]}>
        <OrbModel pointer={pointer} reduced={reduced} tier={tier} />
        <ShadowDisc />
        <Dust count={tier === "low" ? 70 : 220} />
      </group>
    </>
  );
}

export function OrbScene() {
  const stage = useRef<HTMLDivElement>(null);
  const pointer = useSharedPointer();
  const [live, setLive] = useState(true);
  const [tier, setTier] = useState<"low" | "high">("high");
  const [anchor, setAnchor] = useState<"center" | "right">("center");
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const wide = window.matchMedia("(min-width: 980px)");
    const cores = navigator.hardwareConcurrency || 8;
    const apply = () => {
      const narrow = !wide.matches;
      setAnchor(narrow ? "center" : "right");
      setTier(narrow || cores <= 4 ? "low" : "high");
    };
    apply();
    setReduced(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    wide.addEventListener("change", apply);
    const node = stage.current;
    const observer = new IntersectionObserver(
      ([entry]) => setLive(entry?.isIntersecting ?? true),
      { threshold: 0.08 },
    );
    if (node) observer.observe(node);
    const onVis = () => {
      if (document.hidden) setLive(false);
      else if (node) {
        const rect = node.getBoundingClientRect();
        setLive(rect.bottom > 0 && rect.top < window.innerHeight);
      }
    };
    document.addEventListener("visibilitychange", onVis);
    return () => {
      wide.removeEventListener("change", apply);
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  return (
    <div className="orb-stage" ref={stage} aria-hidden="true">
      <Canvas
        dpr={tier === "low" ? [1, 1.25] : [1, 1.7]}
        frameloop={live && !reduced ? "always" : "demand"}
        gl={{ antialias: true, alpha: true, powerPreference: "default" }}
        camera={{ position: [anchor === "right" ? -0.15 : 0, 0.12, 4.55], fov: anchor === "right" ? 30 : 36 }}
      >
        <Scene pointer={pointer} reduced={reduced} tier={tier} anchor={anchor} />
      </Canvas>
    </div>
  );
}

export function OrbFallback() {
  return (
    <div className="orb-stage" aria-hidden="true">
      <div className="orb-fallback" />
    </div>
  );
}
