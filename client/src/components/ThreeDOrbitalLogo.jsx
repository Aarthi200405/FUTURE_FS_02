import React, { useEffect, useRef } from "react";

export default function ThreeDOrbitalLogo() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId;
    let width = (canvas.width = 320);
    let height = (canvas.height = 180);

    // Particle structure for orbits
    class OrbitParticle {
      constructor(orbitIndex, speed, angle, radius) {
        this.orbitIndex = orbitIndex;
        this.speed = speed;
        this.angle = angle;
        this.radius = radius;
        this.size = 2 + Math.random() * 3;
        this.pulse = Math.random() * Math.PI;
      }

      update() {
        this.angle += this.speed;
        this.pulse += 0.05;
      }

      draw(ctx, time) {
        // Calculate 3D position
        const cosAngle = Math.cos(this.angle);
        const sinAngle = Math.sin(this.angle);
        
        // Tilt the orbit in 3D space
        const tiltX = 0.5; // X-axis tilt factor
        const tiltY = 0.3; // Y-axis tilt factor
        
        const xVal = cosAngle * this.radius;
        const yVal = sinAngle * this.radius * tiltX;
        
        // Project position
        const screenX = width / 2 + xVal;
        const screenY = height / 2 + yVal;
        
        // Z-depth for scaling and opacity
        const zDepth = sinAngle * tiltY;
        const scale = 1 + zDepth;
        const opacity = 0.4 + (zDepth + 0.3) * 0.6; // darker when behind
        
        const currentSize = this.size * scale * (1 + 0.2 * Math.sin(this.pulse));
        
        // Draw glow
        ctx.shadowBlur = 10 * scale;
        if (this.orbitIndex === 0) {
          ctx.fillStyle = `rgba(34, 211, 238, ${opacity})`; // Cyan
          ctx.shadowColor = "rgba(34, 211, 238, 0.8)";
        } else if (this.orbitIndex === 1) {
          ctx.fillStyle = `rgba(96, 165, 250, ${opacity})`; // Blue
          ctx.shadowColor = "rgba(96, 165, 250, 0.8)";
        } else {
          ctx.fillStyle = `rgba(167, 139, 250, ${opacity})`; // Purple
          ctx.shadowColor = "rgba(167, 139, 250, 0.8)";
        }
        
        ctx.beginPath();
        ctx.arc(screenX, screenY, currentSize, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    const orbits = [
      { radius: 55, speed: 0.02, particles: 3 },
      { radius: 85, speed: -0.015, particles: 5 },
      { radius: 115, speed: 0.01, particles: 4 },
    ];

    const particleInstances = [];
    orbits.forEach((orbit, index) => {
      for (let i = 0; i < orbit.particles; i++) {
        const startAngle = (i / orbit.particles) * Math.PI * 2 + Math.random() * 0.5;
        particleInstances.push(
          new OrbitParticle(index, orbit.speed, startAngle, orbit.radius)
        );
      }
    });

    let time = 0;
    const render = () => {
      time += 1;
      ctx.clearRect(0, 0, width, height);

      // Draw background subtle grid or glow
      ctx.shadowBlur = 0;
      
      // Draw Central Core (Glowing CRM Orb)
      const coreX = width / 2;
      const coreY = height / 2;
      const coreRadius = 22 + Math.sin(time * 0.04) * 3;
      
      // Outer aura
      const radialGlow = ctx.createRadialGradient(coreX, coreY, 2, coreX, coreY, coreRadius * 2.5);
      radialGlow.addColorStop(0, "rgba(34, 211, 238, 0.4)");
      radialGlow.addColorStop(0.3, "rgba(96, 165, 250, 0.2)");
      radialGlow.addColorStop(1, "rgba(15, 23, 42, 0)");
      ctx.fillStyle = radialGlow;
      ctx.beginPath();
      ctx.arc(coreX, coreY, coreRadius * 2.5, 0, Math.PI * 2);
      ctx.fill();

      // Main core gradient
      const coreGlow = ctx.createRadialGradient(coreX - 4, coreY - 4, 1, coreX, coreY, coreRadius);
      coreGlow.addColorStop(0, "#ffffff");
      coreGlow.addColorStop(0.2, "#22d3ee");
      coreGlow.addColorStop(0.7, "#2563eb");
      coreGlow.addColorStop(1, "#1e3a8a");
      
      ctx.shadowColor = "rgba(34, 211, 238, 0.9)";
      ctx.shadowBlur = 25;
      ctx.fillStyle = coreGlow;
      ctx.beginPath();
      ctx.arc(coreX, coreY, coreRadius, 0, Math.PI * 2);
      ctx.fill();
      
      // Draw rings behind core
      ctx.shadowBlur = 0;
      ctx.lineWidth = 1;
      
      // Orbit paths (with 3D perspective tilt)
      orbits.forEach((orbit, index) => {
        ctx.beginPath();
        if (index === 0) {
          ctx.strokeStyle = "rgba(34, 211, 238, 0.12)";
        } else if (index === 1) {
          ctx.strokeStyle = "rgba(96, 165, 250, 0.08)";
        } else {
          ctx.strokeStyle = "rgba(167, 139, 250, 0.08)";
        }
        
        // Draw an ellipse with X tilt and Y scaling
        ctx.ellipse(
          coreX,
          coreY,
          orbit.radius,
          orbit.radius * 0.5,
          0, // rotation angle of ellipse itself
          0,
          Math.PI * 2
        );
        ctx.stroke();
      });

      // Update and Draw particles
      // Sort by depth (Y position) so that particles in the background are drawn first
      // and foreground particles are drawn on top.
      const projected = particleInstances.map((p) => {
        p.update();
        const sinAngle = Math.sin(p.angle);
        const yVal = sinAngle * p.radius * 0.5;
        return { particle: p, y: yVal };
      });
      
      projected.sort((a, b) => a.y - b.y);
      
      projected.forEach(({ particle }) => {
        particle.draw(ctx, time);
      });

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <div style={{
      width: "100%",
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      padding: "10px 0"
    }}>
      <canvas
        ref={canvasRef}
        style={{
          maxWidth: "100%",
          filter: "drop-shadow(0 0 15px rgba(34, 211, 238, 0.15))"
        }}
      />
    </div>
  );
}
