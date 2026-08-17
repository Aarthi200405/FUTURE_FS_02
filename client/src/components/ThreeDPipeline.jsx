import React, { useEffect, useRef } from "react";

export default function ThreeDPipeline({ stats }) {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId;
    let width = (canvas.width = canvas.offsetWidth || 400);
    let height = (canvas.height = 300);

    const handleResize = () => {
      if (canvas) {
        width = canvas.width = canvas.offsetWidth || 400;
        height = canvas.height = 300;
      }
    };
    window.addEventListener("resize", handleResize);

    // Get count stats
    const newCount = stats?.newLeads || 0;
    const contactedCount = stats?.contactedLeads || 0;
    const convertedCount = stats?.convertedLeads || 0;
    const total = newCount + contactedCount + convertedCount || 1;

    // Funnel stage definitions
    const stages = [
      { label: "New Leads", count: newCount, relative: newCount / total, color: "rgba(34, 211, 238, 1)", colorGlow: "rgba(34, 211, 238, 0.4)", radius: 75, height: 25, y: -60 },
      { label: "Contacted", count: contactedCount, relative: contactedCount / total, color: "rgba(96, 165, 250, 1)", colorGlow: "rgba(96, 165, 250, 0.3)", radius: 55, height: 25, y: 0 },
      { label: "Converted", count: convertedCount, relative: convertedCount / total, color: "rgba(167, 139, 250, 1)", colorGlow: "rgba(167, 139, 250, 0.4)", radius: 35, height: 25, y: 60 }
    ];

    // Flow particles
    class FlowParticle {
      constructor() {
        this.reset();
        this.y = -60 + Math.random() * 120; // Random starting point
      }

      reset() {
        this.y = -65;
        this.angle = Math.random() * Math.PI * 2;
        this.speed = 0.5 + Math.random() * 1.0;
        this.size = 1 + Math.random() * 2;
      }

      update() {
        this.y += this.speed;
        this.angle += 0.02;
        if (this.y > 65) {
          this.reset();
        }
      }

      draw(ctx, yaw, pitch) {
        // Interpolate radius based on y position (cone shape)
        // y ranges from -60 (radius 75) to 60 (radius 35)
        const t = (this.y + 60) / 120; // 0 to 1
        const currentRadius = 70 - t * 35; // shrink as it goes down

        const cosAngle = Math.cos(this.angle);
        const sinAngle = Math.sin(this.angle);

        // 3D position
        const xVal = cosAngle * currentRadius;
        const zVal = sinAngle * currentRadius;
        const yVal = this.y;

        // Apply rotation
        // Rotate around Y (yaw)
        const cosYaw = Math.cos(yaw);
        const sinYaw = Math.sin(yaw);
        const xRot = xVal * cosYaw - zVal * sinYaw;
        const zRot = xVal * sinYaw + zVal * cosYaw;

        // Rotate around X (pitch)
        const cosPitch = Math.cos(pitch);
        const sinPitch = Math.sin(pitch);
        const yFinal = yVal * cosPitch - zRot * sinPitch;
        const zFinal = yVal * sinPitch + zRot * cosPitch;

        // Project
        const scale = 300 / (300 + zFinal);
        const screenX = width / 2 + xRot * scale;
        const screenY = height / 2 + yFinal * scale;

        if (zFinal > -150) {
          ctx.beginPath();
          ctx.arc(screenX, screenY, this.size * scale, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(34, 211, 238, ${0.4 * scale})`;
          ctx.shadowColor = "rgba(34, 211, 238, 0.5)";
          ctx.shadowBlur = 4;
          ctx.fill();
        }
      }
    }

    const particles = Array.from({ length: 30 }, () => new FlowParticle());

    let targetYaw = 0;
    let targetPitch = 0.3;
    let currentYaw = 0;
    let currentPitch = 0.3;

    const handleMouseMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      targetYaw = x * 0.005;
      targetPitch = 0.3 + y * 0.003;
    };

    const handleMouseLeave = () => {
      targetYaw = 0;
      targetPitch = 0.3;
    };

    canvas.addEventListener("mousemove", handleMouseMove);
    canvas.addEventListener("mouseleave", handleMouseLeave);

    const drawCylinder = (ctx, cx, cy, radius, h, color, colorGlow, yaw, pitch) => {
      // Draw cylinder with top, bottom, and side faces in 3D projection
      const steps = 40;
      const pointsTop = [];
      const pointsBottom = [];

      for (let i = 0; i <= steps; i++) {
        const angle = (i / steps) * Math.PI * 2;
        const cosAngle = Math.cos(angle);
        const sinAngle = Math.sin(angle);

        // 3D position top
        const xT = cosAngle * radius;
        const zT = sinAngle * radius;
        const yT = -h / 2;

        // 3D position bottom
        const xB = cosAngle * radius;
        const zB = sinAngle * radius;
        const yB = h / 2;

        // Rotations
        const cosYaw = Math.cos(yaw);
        const sinYaw = Math.sin(yaw);
        const cosPitch = Math.cos(pitch);
        const sinPitch = Math.sin(pitch);

        // Top rotate
        const xRotT = xT * cosYaw - zT * sinYaw;
        const zRotT = xT * sinYaw + zT * cosYaw;
        const yRotT = yT * cosPitch - zRotT * sinPitch;
        const zFinalT = yT * sinPitch + zRotT * cosPitch;

        // Bottom rotate
        const xRotB = xB * cosYaw - zB * sinYaw;
        const zRotB = xB * sinYaw + zB * cosYaw;
        const yRotB = yB * cosPitch - zRotB * sinPitch;
        const zFinalB = yB * sinPitch + zRotB * cosPitch;

        // Projection
        const scaleT = 300 / (300 + zFinalT);
        const scaleB = 300 / (300 + zFinalB);

        pointsTop.push({
          x: cx + xRotT * scaleT,
          y: cy + yRotT * scaleT,
          z: zFinalT
        });

        pointsBottom.push({
          x: cx + xRotB * scaleB,
          y: cy + yRotB * scaleB,
          z: zFinalB
        });
      }

      // Draw bottom face outline/fill
      ctx.beginPath();
      pointsBottom.forEach((p, idx) => {
        if (idx === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      });
      ctx.fillStyle = colorGlow;
      ctx.fill();

      // Side segments (drawn back to front)
      // Find segments that are in the foreground
      for (let i = 0; i < steps; i++) {
        const next = (i + 1) % steps;
        
        ctx.beginPath();
        ctx.moveTo(pointsTop[i].x, pointsTop[i].y);
        ctx.lineTo(pointsTop[next].x, pointsTop[next].y);
        ctx.lineTo(pointsBottom[next].x, pointsBottom[next].y);
        ctx.lineTo(pointsBottom[i].x, pointsBottom[i].y);
        ctx.closePath();

        // Shading based on Z (depth) and angle
        const brightness = Math.max(0.2, 0.5 + 0.5 * Math.sin((i / steps) * Math.PI * 2 + yaw));
        ctx.fillStyle = color.replace("1)", `${brightness * 0.45})`);
        ctx.fill();
        
        // Very subtle borders
        ctx.strokeStyle = color.replace("1)", "0.15)");
        ctx.lineWidth = 0.5;
        ctx.stroke();
      }

      // Top face
      ctx.beginPath();
      pointsTop.forEach((p, idx) => {
        if (idx === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      });
      ctx.fillStyle = color.replace("1)", "0.85)");
      ctx.shadowBlur = 12;
      ctx.shadowColor = colorGlow;
      ctx.fill();
      ctx.shadowBlur = 0;

      // Draw inner border on top
      ctx.beginPath();
      pointsTop.forEach((p, idx) => {
        if (idx === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      });
      ctx.strokeStyle = "rgba(255, 255, 255, 0.4)";
      ctx.lineWidth = 1;
      ctx.stroke();
    };

    let rotation = 0;
    const render = () => {
      // Smooth values
      currentYaw += (targetYaw - currentYaw) * 0.15;
      currentPitch += (targetPitch - currentPitch) * 0.15;
      rotation += 0.003; // slow rotation

      ctx.clearRect(0, 0, width, height);

      // Sort cylinders and particles by their y position
      // For vertical layers, Top layer -> Middle layer -> Bottom layer
      // If we tilt downward (pitch > 0), the top layer is further back, so draw it first.
      
      // Update particles
      particles.forEach((p) => p.update());

      // Let's render the layers
      // Layer 1: Top (New Leads)
      const cy1 = stages[0];
      drawCylinder(ctx, width / 2, height / 2 + cy1.y, cy1.radius, cy1.height, cy1.color, cy1.colorGlow, currentYaw + rotation, currentPitch);

      // Render top-to-middle particles
      particles.forEach((p) => {
        if (p.y < 0) {
          p.draw(ctx, currentYaw + rotation, currentPitch);
        }
      });

      // Layer 2: Middle (Contacted)
      const cy2 = stages[1];
      drawCylinder(ctx, width / 2, height / 2 + cy2.y, cy2.radius, cy2.height, cy2.color, cy2.colorGlow, currentYaw + rotation, currentPitch);

      // Render middle-to-bottom particles
      particles.forEach((p) => {
        if (p.y >= 0) {
          p.draw(ctx, currentYaw + rotation, currentPitch);
        }
      });

      // Layer 3: Bottom (Converted)
      const cy3 = stages[2];
      drawCylinder(ctx, width / 2, height / 2 + cy3.y, cy3.radius, cy3.height, cy3.color, cy3.colorGlow, currentYaw + rotation, currentPitch);

      // Label Overlay
      ctx.shadowBlur = 0;
      ctx.fillStyle = "rgba(255, 255, 255, 0.75)";
      ctx.font = "bold 11px Outfit, Inter, system-ui";
      ctx.textAlign = "right";

      stages.forEach((s) => {
        // Label on the left
        ctx.fillStyle = s.color;
        ctx.fillText(s.label.toUpperCase(), width / 2 - s.radius - 15, height / 2 + s.y + 4);
        
        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 12px Outfit, Inter, system-ui";
        ctx.textAlign = "left";
        ctx.fillText(`${s.count} Leads`, width / 2 + s.radius + 15, height / 2 + s.y + 4);
        ctx.font = "bold 11px Outfit, Inter, system-ui";
        ctx.textAlign = "right";
      });

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener("resize", handleResize);
      if (canvas) {
        canvas.removeEventListener("mousemove", handleMouseMove);
        canvas.removeEventListener("mouseleave", handleMouseLeave);
      }
    };
  }, [stats]);

  return (
    <div
      ref={containerRef}
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        position: "relative"
      }}
    >
      <canvas
        ref={canvasRef}
        style={{
          width: "100%",
          height: "300px",
          display: "block",
          cursor: "grab"
        }}
      />
    </div>
  );
}
