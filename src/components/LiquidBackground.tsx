import React, { useEffect } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";

export function LiquidBackground() {
  // IN1: Mouse Response Logic
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  // Smooth out the mouse movement (Spring physics)
  const springConfig = { damping: 25, stiffness: 100 };
  const springX = useSpring(mouseX, springConfig);
  const springY = useSpring(mouseY, springConfig);

  // Parallax transform calculations (Opposing directions for depth)
  const moveX1 = useTransform(springX, [0, window.innerWidth], [-50, 50]);
  const moveY1 = useTransform(springY, [0, window.innerHeight], [-50, 50]);

  const moveX2 = useTransform(springX, [0, window.innerWidth], [30, -30]);
  const moveY2 = useTransform(springY, [0, window.innerHeight], [30, -30]);

  const moveX3 = useTransform(springX, [0, window.innerWidth], [-20, 20]);
  const moveY3 = useTransform(springY, [0, window.innerHeight], [20, -20]);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      // AN2: Performance throttle - using rAF implicitly via framer-motion values
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
    };

    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, [mouseX, mouseY]);

  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none -z-10 bg-[#0f0f12]">
      {/* VG1: Background Gradient Base */}
      <div className="absolute inset-0 opacity-20 bg-[radial-gradient(circle_at_50%_50%,#2a2a4a_0%,#000000_100%)]" />

      {/* Blob Container */}
      <div className="absolute inset-0 filter blur-[80px]">
        {/* Primary Blob */}
        <motion.div
          style={{ x: moveX1, y: moveY1 }}
          className="absolute top-[-10%] left-[-10%] w-[50vw] h-[50vw] bg-gradient-to-r from-[#667eea] to-[#764ba2] rounded-full mix-blend-screen opacity-40 animate-[blob-morph_30s_infinite_linear] gpu-accelerated"
        />

        {/* Secondary Blob */}
        <motion.div
          style={{ x: moveX2, y: moveY2 }}
          className="absolute bottom-[-10%] right-[-10%] w-[45vw] h-[45vw] bg-gradient-to-l from-[#764ba2] to-[#4338ca] rounded-full mix-blend-screen opacity-30 animate-[blob-morph_25s_infinite_linear_reverse] gpu-accelerated"
        />

        {/* Tertiary Blob (Accent) */}
        <motion.div
          style={{ x: moveX3, y: moveY3 }}
          className="absolute top-[30%] left-[30%] w-[30vw] h-[30vw] bg-[#818cf8] rounded-full mix-blend-overlay opacity-20 animate-[pulse-glow_15s_infinite_ease-in-out] gpu-accelerated"
        />
      </div>

      {/* VG1: Glass Overlay / Noise Texture (Optional for extra texture) */}
      <div className="absolute inset-0 opacity-[0.03] bg-[url('https://grainy-gradients.vercel.app/noise.svg')] brightness-100 contrast-150" />
    </div>
  );
}
