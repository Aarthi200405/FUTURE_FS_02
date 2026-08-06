import React, { useEffect, useRef } from "react";

function ThreeDAnimation() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId;
    let width = (canvas.width = 600);
    let height = (canvas.height = 600);

    // Coordinate rotation helpers
    const rotateX = (x, y, z, angle) => {
      const rad = (angle * Math.PI) / 180;
      const cos = Math.cos(rad);
      const sin = Math.sin(rad);
      return {
        x,
        y: y * cos - z * sin,
        z: y * sin + z * cos,
      };
    };

    const rotateY = (x, y, z, angle) => {
      const rad = (angle * Math.PI) / 180;
      const cos = Math.cos(rad);
      const sin = Math.sin(rad);
      return {
        x: x * cos + z * sin,
        y,
        z: -x * sin + z * cos,
      };
    };

    const rotateZ = (x, y, z, angle) => {
      const rad = (angle * Math.PI) / 180;
      const cos = Math.cos(rad);
      const sin = Math.sin(rad);
      return {
        x: x * cos - y * sin,
        y: x * sin + y * cos,
        z,
      };
    };

    // Generate points on a sphere (Fibonacci lattice)
    const count = 150;
    const points = [];
    const radius = 180;

    for (let i = 0; i < count; i++) {
      const phi = Math.acos(1 - (2 * (i + 0.5)) / count);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;

      points.push({
        x: radius * Math.sin(phi) * Math.cos(theta),
        y: radius * Math.sin(phi) * Math.sin(theta),
        z: radius * Math.cos(phi),
      });
    }

    // Animation & Interactive states
    let angleX = 0.15;
    let angleY = 0.2;
    let currentX = 0;
    let currentY = 0;
    let targetX = 0;
    let targetY = 0;

    const handleMouseMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left - width / 2;
      const y = e.clientY - rect.top - height / 2;
      targetX = x * 0.12;
      targetY = -y * 0.12;
    };

    const handleResize = () => {
      const dpr = window.devicePixelRatio || 1;
      const rect = canvas.getBoundingClientRect();
      width = canvas.width = rect.width * dpr;
      height = canvas.height = rect.height * dpr;
      ctx.scale(dpr, dpr);
    };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("resize", handleResize);
    handleResize(); // Init sizing

    const animate = () => {
      const dpr = window.devicePixelRatio || 1;
      const w = canvas.width / dpr;
      const h = canvas.height / dpr;

      ctx.clearRect(0, 0, w, h);

      // Smoothly approach target rotation from mouse
      currentX += (targetX - currentX) * 0.05;
      currentY += (targetY - currentY) * 0.05;

      // Base rotation + mouse rotation
      angleX += 0.3;
      angleY += 0.4;

      const totalAngleX = angleX + currentY;
      const totalAngleY = angleY + currentX;

      const projectedPoints = points.map((p) => {
        // Rotate in 3D
        let r = rotateX(p.x, p.y, p.z, totalAngleX);
        r = rotateY(r.x, r.y, r.z, totalAngleY);
        r = rotateZ(r.x, r.y, r.z, angleX * 0.2);

        // Perspective projection
        const cameraDistance = 380;
        const scale = cameraDistance / (cameraDistance + r.z);
        const projX = r.x * scale + w / 2;
        const projY = r.y * scale + h / 2;

        return {
          x: projX,
          y: projY,
          z: r.z,
          scale,
        };
      });

      // Draw connection lines between nearby points
      ctx.lineWidth = 0.55;
      const connectionDist = 72;

      for (let i = 0; i < projectedPoints.length; i++) {
        const p1 = projectedPoints[i];
        for (let j = i + 1; j < projectedPoints.length; j++) {
          const p2 = projectedPoints[j];
          const dx = p1.x - p2.x;
          const dy = p1.y - p2.y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < connectionDist) {
            const alpha = (1 - dist / connectionDist) * 0.25;
            // Gradient style lines (between cyan and indigo)
            const grad = ctx.createLinearGradient(p1.x, p1.y, p2.x, p2.y);
            grad.addColorStop(0, `rgba(34, 211, 238, ${alpha})`); // Cyan
            grad.addColorStop(1, `rgba(139, 92, 246, ${alpha})`); // Indigo/Purple
            ctx.strokeStyle = grad;
            ctx.beginPath();
            ctx.moveTo(p1.x, p1.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.stroke();
          }
        }
      }

      // Draw points
      projectedPoints.forEach((p) => {
        // Particle size depends on Z depth
        const radiusVal = Math.max(0.8, p.scale * 3);
        const alpha = Math.max(0.1, (p.z + 180) / 360);

        // Radial glow on particle
        ctx.beginPath();
        ctx.arc(p.x, p.y, radiusVal, 0, Math.PI * 2);

        if (p.z > 0) {
          ctx.fillStyle = `rgba(34, 211, 238, ${alpha * 0.95})`; // Cyan for front
        } else {
          ctx.fillStyle = `rgba(99, 102, 241, ${alpha * 0.8})`; // Indigo for back
        }

        ctx.fill();

        // High premium glow on front particles
        if (p.z > 60) {
          ctx.shadowBlur = radiusVal * 3;
          ctx.shadowColor = "#22d3ee";
          ctx.beginPath();
          ctx.arc(p.x, p.y, radiusVal * 0.8, 0, Math.PI * 2);
          ctx.fillStyle = "#ffffff";
          ctx.fill();
          ctx.shadowBlur = 0; // Reset
        }
      });

      animationFrameId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("resize", handleResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <div style={{
      position: "relative",
      width: "100%",
      height: "100%",
      display: "flex",
      alignItems: "center",
      justifyContent: "center"
    }}>
      {/* Background glow behind canvas */}
      <div style={{
        position: "absolute",
        width: "350px",
        height: "350px",
        borderRadius: "50%",
        background: "radial-gradient(circle, rgba(34, 211, 238, 0.15) 0%, rgba(99, 102, 241, 0.05) 50%, transparent 70%)",
        filter: "blur(40px)",
        pointerEvents: "none",
        zIndex: 0
      }} />
      <canvas
        ref={canvasRef}
        style={{
          width: "100%",
          maxHeight: "100%",
          aspectRatio: "1/1",
          position: "relative",
          zIndex: 1,
          display: "block",
          pointerEvents: "auto",
          maxWidth: "580px"
        }}
      />
    </div>
  );
}

export default ThreeDAnimation;
