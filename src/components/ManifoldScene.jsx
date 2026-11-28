import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";

const vertexShader = [
  "uniform float uTime;",
  "uniform float uFrequency;",
  "uniform float uAmplitude;",
  "uniform float uPhase;",
  "varying float vWave;",
  "void main() {",
  "  float u = uv.x * 6.2831853;",
  "  float v = uv.y * 6.2831853;",
  "  float wave = sin(u * uFrequency + uPhase + uTime * 0.22);",
  "  float radius = 0.42 + uAmplitude * wave;",
  "  float ring = 1.05 + radius * cos(v);",
  "  vec3 p = vec3(ring * cos(u), ring * sin(u), radius * sin(v));",
  "  vWave = wave;",
  "  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);",
  "  gl_PointSize = 2.7;",
  "}",
].join("\n");

const fragmentShader = [
  "varying float vWave;",
  "void main() {",
  "  float glow = 0.72 + abs(vWave) * 1.2;",
  "  gl_FragColor = vec4(0.02, 0.78, 1.0, glow);",
  "}",
].join("\n");

const particleFragmentShader = [
  "varying float vWave;",
  "void main() {",
  "  vec2 p = gl_PointCoord - vec2(0.5);",
  "  float d = length(p);",
  "  if (d > 0.5) discard;",
  "  float alpha = (1.0 - smoothstep(0.12, 0.5, d)) * (0.72 + abs(vWave));",
  "  gl_FragColor = vec4(0.0, 0.94, 1.0, alpha);",
  "}",
].join("\n");

const uniforms = () => ({
  uTime: { value: 0 },
  uFrequency: { value: 2.4 },
  uAmplitude: { value: 0.16 },
  uPhase: { value: 0.7 },
});

function Surface({ frequency, amplitude, phase, mode, controlsRef }) {
  const meshRef = useRef(null);
  const pointsRef = useRef(null);
  const materialSet = useMemo(() => ({
    wire: new THREE.ShaderMaterial({
      uniforms: uniforms(),
      vertexShader: vertexShader,
      fragmentShader: fragmentShader,
      wireframe: true,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
    points: new THREE.ShaderMaterial({
      uniforms: uniforms(),
      vertexShader: vertexShader,
      fragmentShader: particleFragmentShader,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    }),
  }), []);
  const geometry = useMemo(() => new THREE.TorusGeometry(1.05, 0.42, 36, 112), []);

  useFrame(({ clock }) => {
    const time = clock.elapsedTime;
    const wireUniforms = materialSet.wire.uniforms;
    const pointUniforms = materialSet.points.uniforms;
    wireUniforms.uTime.value = pointUniforms.uTime.value = time;
    wireUniforms.uFrequency.value = pointUniforms.uFrequency.value = frequency;
    wireUniforms.uAmplitude.value = pointUniforms.uAmplitude.value = amplitude;
    wireUniforms.uPhase.value = pointUniforms.uPhase.value = phase;
    if (meshRef.current) meshRef.current.rotation.y = clock.elapsedTime * 0.045;
    if (pointsRef.current) pointsRef.current.rotation.y = clock.elapsedTime * 0.045;
  });

  return (
    <group rotation={[0.34, 0, -0.16]}>
      <mesh ref={meshRef} geometry={geometry} material={materialSet.wire} visible={mode !== "particles"} />
      <points ref={pointsRef} geometry={geometry} material={materialSet.points} visible={mode !== "wireframe"} />
      <OrbitControls ref={controlsRef} makeDefault enableDamping dampingFactor={0.08} minDistance={2.5} maxDistance={7} />
    </group>
  );
}

export default function ManifoldScene({ frequency, amplitude, phase, mode, resetKey }) {
  const controlsRef = useRef(null);

  useEffect(() => {
    if (resetKey > 0 && controlsRef.current) {
      controlsRef.current.reset();
    }
  }, [resetKey]);

  return (
    <Canvas
      dpr={[1, 1.5]}
      camera={{ position: [0, 0.2, 4.1], fov: 48 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      fallback={<div className="p-8 font-mono text-xs text-magenta">WebGL is unavailable in this browser.</div>}
    >
      <color attach="background" args={["#080b11"]} />
      <fog attach="fog" args={["#080b11", 5, 10]} />
      <Surface frequency={frequency} amplitude={amplitude} phase={phase} mode={mode} controlsRef={controlsRef} />
    </Canvas>
  );
}
