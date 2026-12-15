import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Component, useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { CubicBezierCurve3, Group, MathUtils, Vector3 } from 'three';
import type { Points, ShaderMaterial } from 'three';
import { profile } from '../config';

class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? null : this.props.children; }
}

const vertexShader = `
uniform float time;
uniform float viewportScale;
attribute float phase;
varying float glow;
void main() {
  vec3 p = position;
  p.x += sin(time * .38 + phase * 5.) * .25;
  p.y += cos(time * .46 + phase * 8.) * .45;
  vec4 mv = modelViewMatrix * vec4(p, 1.);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = clamp((11. + phase * 11.) * viewportScale / -mv.z, 1., 9.);
  glow = .24 + phase * .75;
}`;

const fragmentShader = `
uniform vec3 tint;
varying float glow;
void main() {
  float radius = length(gl_PointCoord - vec2(.5));
  float core = exp(-radius * radius * 18.);
  gl_FragColor = vec4(tint, core * (1. - smoothstep(.15, .5, radius)) * glow);
}`;

const wave = (n: number) => {
  const value = Math.sin(n * 76.271) * 39817.372;
  return value - Math.floor(value);
};

function MetalMark({ compact }: { compact: boolean }) {
  const group = useRef<Group>(null);
  const curves = useMemo(() => [
    new CubicBezierCurve3(new Vector3(.49, .51, 0), new Vector3(-.29, .71, 0), new Vector3(-.32, .10, 0), new Vector3(.15, .04, 0)),
    new CubicBezierCurve3(new Vector3(.15, .04, 0), new Vector3(.72, -.13, 0), new Vector3(.45, -.67, 0), new Vector3(-.20, -.52, 0)),
  ], []);
  useFrame(({ clock }) => {
    if (group.current) {
      group.current.rotation.y = Math.sin(clock.elapsedTime * .52) * .48;
      group.current.rotation.z = Math.sin(clock.elapsedTime * .41) * .12 - .12;
    }
  });
  return <group ref={group} position={compact ? [1.04, 2.05, -.65] : [3.85, 2.25, -.6]} scale={compact ? .38 : .63}>
    <mesh position={[-.47, 0, 0]}>
      <boxGeometry args={[.12, 1.16, .13]} /><meshStandardMaterial color="#a0f5f3" metalness={.66} roughness={.27} emissive="#106178" emissiveIntensity={.31} />
    </mesh>
    {[-.52, .52].map((y) => <mesh key={y} position={[-.47, y, 0]}>
      <boxGeometry args={[.39, .11, .13]} /><meshStandardMaterial color="#a0f5f3" metalness={.66} roughness={.27} />
    </mesh>)}
    {curves.map((curve, i) => <mesh key={i}>
      <tubeGeometry args={[curve, 20, .07, 7, false]} /><meshStandardMaterial color="#91e1ee" metalness={.53} roughness={.3} emissive="#21607c" emissiveIntensity={.4} />
    </mesh>)}
    <mesh rotation={[.24, .53, .2]}>
      <torusGeometry args={[.93, .014, 6, 48]} /><meshBasicMaterial color="#5da9b9" transparent opacity={.53} />
    </mesh>
  </group>;
}

function WorldParticles({ mode, compact }: { mode: 'ocean' | 'stars'; compact: boolean }) {
  const amount = compact ? profile.theme.particles.mobile : profile.theme.particles.desktop;
  const pointData = useMemo(() => {
    const positions = new Float32Array(amount * 3);
    const phases = new Float32Array(amount);
    for (let i = 0; i < amount; i++) {
      positions[i * 3] = (wave(i + 1) - .5) * 16;
      positions[i * 3 + 1] = (wave(i + 182) - .5) * 8;
      positions[i * 3 + 2] = -wave(i + 376) * 8;
      phases[i] = wave(i + 711);
    }
    return { positions, phases };
  }, [amount]);
  const uniforms = useMemo(() => ({
    time: { value: 0 }, viewportScale: { value: compact ? 1.1 : 1.8 },
    tint: { value: mode === 'ocean' ? new Vector3(.32, .84, .94) : new Vector3(.77, .59, 1) },
  }), [compact, mode]);
  const { camera } = useThree();
  const particleField = useRef<Points>(null);
  const material = useRef<ShaderMaterial>(null);
  const pointer = useRef({ x: 0, y: 0, scroll: 0 });

  useEffect(() => {
    const move = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      pointer.current.x = event.clientX / window.innerWidth - .5;
      pointer.current.y = event.clientY / window.innerHeight - .5;
    };
    const scroll = () => { pointer.current.scroll = Math.atan(window.scrollY / 900); };
    scroll();
    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('scroll', scroll, { passive: true });
    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('scroll', scroll);
    };
  }, []);

  useFrame(({ clock }, delta) => {
    const time = clock.elapsedTime;
    if (material.current) material.current.uniforms.time.value = time;
    if (particleField.current) particleField.current.rotation.z = Math.sin(time * .12) * .035;
    camera.position.x = MathUtils.damp(camera.position.x, pointer.current.x * .55, 3, delta);
    camera.position.y = MathUtils.damp(camera.position.y, -pointer.current.y * .2 + pointer.current.scroll * .09, 3, delta);
    camera.lookAt(0, 0, 0);
  });
  return <>
    <ambientLight intensity={1.1} />
    <directionalLight position={[1, 3, 3]} color="#b7faff" intensity={2} />
    <points ref={particleField}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[pointData.positions, 3]} />
        <bufferAttribute attach="attributes-phase" args={[pointData.phases, 1]} />
      </bufferGeometry>
      <shaderMaterial ref={material} uniforms={uniforms} vertexShader={vertexShader} fragmentShader={fragmentShader}
        transparent depthWrite={false} />
    </points>
    {mode === 'ocean' && <MetalMark compact={compact} />}
    {mode === 'stars' && <mesh position={[3.3, 1.2, -1.4]} rotation={[.4, .2, .3]}>
      <icosahedronGeometry args={[.52, 0]} />
      <meshStandardMaterial color="#bd95ff" metalness={.5} roughness={.32} wireframe transparent opacity={.31} />
    </mesh>}
  </>;
}

export default function Scene({ mode, running }: { mode: 'ocean' | 'stars'; running: boolean }) {
  const [compact, setCompact] = useState(true);
  useEffect(() => {
    const query = matchMedia('(max-width: 767px), (pointer: coarse)');
    const update = () => setCompact(query.matches);
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);
  return <SceneBoundary>
    <Canvas camera={{ position: [0, 0, 7], fov: 48 }} dpr={compact ? 1 : [1, 1.45]}
      frameloop={running ? 'always' : 'never'} gl={{ alpha: true, antialias: false, powerPreference: 'low-power' }}
      fallback={null}>
      <WorldParticles mode={mode} compact={compact} />
    </Canvas>
  </SceneBoundary>;
}
