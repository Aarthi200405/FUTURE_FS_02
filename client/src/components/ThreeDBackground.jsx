import { useEffect, useRef } from "react";
import { useTheme } from "../context/ThemeContext";

function ThreeDBackground() {
  const canvasRef = useRef(null);
  const { theme } = useTheme();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    // Particle class definition
    class Particle {
      constructor() {
        this.reset();
      }

      reset() {
        // Generate coordinates in a 3D box centered at 0
        this.x = (Math.random() - 0.5) * 1000;
        this.y = (Math.random() - 0.5) * 1000;
        this.z = Math.random() * 1000; // Z distance from camera (focal plane)
        this.baseSpeed = 0.5 + Math.random() * 0.8;
      }

      update() {
        // Move towards the camera (decreasing Z)
        this.z -= this.baseSpeed;
        if (this.z <= -300) {
          this.reset();
          this.z = 700; // Reset far away
        }
      }
    }

    // Initialize particles
    const particleCount = 180;
    const particles = [];
    for (let i = 0; i < particleCount; i++) {
      particles.push(new Particle());
    }

    // Track mouse position to influence rotation and parallax
    let mouseX = 0;
    let mouseY = 0;
    let targetRotX = 0;
    let targetRotY = 0;
    let currentRotX = 0;
    let currentRotY = 0;
    let parallaxX = 0;
    let parallaxY = 0;
    let targetParallaxX = 0;
    let targetParallaxY = 0;

    const handleMouseMove = (e) => {
      // Normalize mouse coordinates to [-0.5, 0.5]
      mouseX = (e.clientX / window.innerWidth) - 0.5;
      mouseY = (e.clientY / window.innerHeight) - 0.5;
      targetRotY = mouseX * 1.2; // stronger horizontal rotation
      targetRotX = -mouseY * 1.2; // stronger vertical rotation
      targetParallaxX = mouseX * 220;
      targetParallaxY = mouseY * 180;
    };

    window.addEventListener("mousemove", handleMouseMove);

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", handleResize);

    const focalLength = 350; // Camera perspective strength

    // Palette that adapts to theme
    const lineRgb = theme === "dark" ? "6,182,212" : "37,99,235"; // cyan vs blue
    const shadowHex = theme === "dark" ? "#06b6d4" : "#1d4ed8";
    const bgFill = theme === "dark" ? "rgba(7, 10, 19, 0.2)" : "rgba(245,247,255,0.6)";

    // Helper functions for 3D rotation
    const rotateX = (x, y, z, angle) => {
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      return {
        x,
        y: y * cos - z * sin,
        z: y * sin + z * cos,
      };
    };

    const rotateY = (x, y, z, angle) => {
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      return {
        x: x * cos + z * sin,
        y,
        z: -x * sin + z * cos,
      };
    };

    // Main animation loop
    const animate = () => {
      // Smoothly interpolate rotation and parallax
      currentRotX += (targetRotX - currentRotX) * 0.08;
      currentRotY += (targetRotY - currentRotY) * 0.08;
      parallaxX += (targetParallaxX - parallaxX) * 0.08;
      parallaxY += (targetParallaxY - parallaxY) * 0.08;

      const glowX = width / 2 + parallaxX;
      const glowY = height / 2 + parallaxY;
      const radial = ctx.createRadialGradient(glowX, glowY, 40, glowX, glowY, Math.max(width, height) * 0.65);
      radial.addColorStop(0, theme === "dark" ? "rgba(34, 211, 238, 0.17)" : "rgba(59, 130, 246, 0.18)");
      radial.addColorStop(0.5, theme === "dark" ? "rgba(99, 102, 241, 0.08)" : "rgba(96, 165, 250, 0.06)");
      radial.addColorStop(1, "rgba(7, 10, 19, 0)");

      ctx.fillStyle = bgFill;
      ctx.fillRect(0, 0, width, height);
      ctx.fillStyle = radial;
      ctx.fillRect(0, 0, width, height);

      // Project particles to 2D
      const projected = [];

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.update();

        // 1. Apply active 3D rotation based on mouse / drift
        let { x, y, z } = rotateY(p.x, p.y, p.z, currentRotY + (i % 10) * 0.015);
        const rotated = rotateX(x, y, z, currentRotX + 0.002 * (animationFrameId || 0));

        // 2. Perform perspective projection
        const depth = rotated.z + 400;

        if (depth > 0) {
          const scale = focalLength / depth;
          const projX = rotated.x * scale + width / 2 + parallaxX * 0.35;
          const projY = rotated.y * scale + height / 2 + parallaxY * 0.35;

          projected.push({
            x: projX,
            y: projY,
            z: depth,
            original: p,
          });
        }
      }

      // Draw connections (constellation lines)
      ctx.lineWidth = 0.7;
      for (let i = 0; i < projected.length; i++) {
        for (let j = i + 1; j < projected.length; j++) {
          const p1 = projected[i];
          const p2 = projected[j];

          const dx = p1.x - p2.x;
          const dy = p1.y - p2.y;
          const dist2D = Math.sqrt(dx * dx + dy * dy);

          if (dist2D < 140) {
            const alpha = (1 - dist2D / 140) * 0.18 * (300 / ((p1.z + p2.z) / 2));
            if (alpha > 0) {
              ctx.strokeStyle = `rgba(${lineRgb}, ${alpha})`;
              ctx.beginPath();
              ctx.moveTo(p1.x, p1.y);
              ctx.lineTo(p2.x, p2.y);
              ctx.stroke();
            }
          }
        }
      }

      // Draw particles
      for (let i = 0; i < projected.length; i++) {
        const p = projected[i];
        const size = Math.max(0.8, (1.2 - p.z / 1000) * 4);
        const opacity = Math.max(0.18, 1 - p.z / 700);

        ctx.fillStyle = `rgba(${lineRgb}, ${opacity * 0.95})`;
        ctx.shadowBlur = size * 2.5;
        ctx.shadowColor = shadowHex;

        ctx.beginPath();
        ctx.arc(p.x, p.y, size, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      }

      animationFrameId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("resize", handleResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, [theme]);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: "100vw",
        height: "100vh",
        zIndex: -1,
        pointerEvents: "none",
        background: "transparent",
      }}
    />
  );
}

export default ThreeDBackground;
