import { Canvas } from '@react-three/fiber';
import { OrbitControls, Sphere, MeshDistortMaterial } from '@react-three/drei';
import { motion, useScroll, useTransform } from 'framer-motion';
import { useState } from 'react';

const Hero3D = () => {
  const [mouseLight, setMouseLight] = useState({ x: 0, y: 0 });
  const { scrollYProgress } = useScroll();

  // Slight parallax / depth on scroll
  const blobScale = useTransform(scrollYProgress, [0, 0.4], [1, 0.95]);
  const leftCardY = useTransform(scrollYProgress, [0, 0.4], [0, -30]);
  const rightCardY = useTransform(scrollYProgress, [0, 0.4], [0, 30]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width - 0.5) * 4;
    const y = -((e.clientY - rect.top) / rect.height - 0.5) * 4;
    setMouseLight({ x, y });
  };

  return (
    <div
      className="w-full h-[520px] relative"
      onMouseMove={handleMouseMove}
    >
      {/* Soft neon glow behind the blob */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <div className="w-72 h-72 md:w-96 md:h-96 bg-blue-500/40 blur-3xl rounded-full" />
      </div>

      <motion.div style={{ scale: blobScale }} className="w-full h-full">
        <Canvas camera={{ position: [0, 0, 5] }}>
          <ambientLight intensity={0.35} />
          <directionalLight position={[10, 10, 5]} intensity={0.6} />
          {/* Cursor-following glossy light */}
          <pointLight
            position={[mouseLight.x, mouseLight.y, 3]}
            intensity={1.2}
            color="#a855f7"
          />
          <Sphere args={[1, 100, 200]} scale={2}>
            <MeshDistortMaterial
              color="#0f3fae"
              attach="material"
              distort={0.6}
              speed={2.2}
              roughness={0.1}
              metalness={0.6}
            />
          </Sphere>
          <OrbitControls enableZoom={false} autoRotate autoRotateSpeed={2} />
        </Canvas>
      </motion.div>

      {/* Main title & subtitle */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.9, ease: 'easeOut' }}
          className="text-center"
        >
          <h1 className="text-5xl md:text-7xl font-bold mb-4 bg-gradient-to-r from-blue-300 via-purple-400 to-pink-500 bg-clip-text text-transparent drop-shadow-lg">
            Prepify
          </h1>
          <p className="text-xl md:text-2xl text-white/90 drop-shadow-[0_0_25px_rgba(0,0,0,0.6)]">
            Your Live Interview
          </p>
        </motion.div>
      </div>

      {/* Floating code / terminal cards */}
      <div className="absolute inset-0 hidden md:block">
        <motion.div
          className="absolute left-10 top-24 glass px-4 py-3 shadow-xl border border-white/10 bg-slate-900/70"
          initial={{ opacity: 0, y: 20, rotateX: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8, duration: 0.7 }}
          whileHover={{ y: -4, rotateX: 0 }}
          style={{ y: leftCardY }}
        >
          <div className="text-[10px] font-mono text-emerald-300">
            <span className="text-slate-500">prepify@cli</span>
            <span className="text-slate-500"> $</span> book --role dev --slot 18:00
          </div>
          <div className="mt-1 text-[10px] font-mono text-slate-200">
            ✓ slot reserved · waiting for interviewer...
          </div>
        </motion.div>

        <motion.div
          className="absolute right-10 bottom-20 glass px-4 py-3 shadow-xl border border-white/10 bg-slate-900/70"
          initial={{ opacity: 0, y: 20, rotateX: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1, duration: 0.7 }}
          whileHover={{ y: -4, rotateX: 0 }}
          style={{ y: rightCardY }}
        >
          <pre className="text-[10px] font-mono text-indigo-100">
{`const feedback = {
  communication: 8,
  technical: 9,
  nextStep: 'Mock system design round'
};`}
          </pre>
        </motion.div>
      </div>

    </div>
  );
};

export default Hero3D;

