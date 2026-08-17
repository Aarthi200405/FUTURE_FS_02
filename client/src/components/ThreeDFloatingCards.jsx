import { useEffect, useRef } from "react";

function ThreeDFloatingCards() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId;
    const dpr = window.devicePixelRatio || 1;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      ctx.scale(dpr, dpr);
    };
    resize();
    window.addEventListener("resize", resize);

    const rotateY = (x, y, z, angle) => {
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      return { x: x * cos + z * sin, y, z: -x * sin + z * cos };
    };
    const rotateX = (x, y, z, angle) => {
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      return { x, y: y * cos - z * sin, z: y * sin + z * cos };
    };
    const project = (x, y, z, w, h, cam = 550) => {
      const scale = cam / (cam + z + 250);
      return { x: x * scale + w / 2, y: y * scale + h / 2, scale, depth: z };
    };

    const cards = [
      {
        w: 150, h: 100,
        x: -140, y: -70, z: 80,
        rotX: -0.2, rotY: 0.5, rotZ: 0.1,
        floatPhase: 0, floatAmp: 10, floatSpeed: 0.0018,
        color: "#22d3ee",
        gradient: ["#0ea5e9", "#06b6d4"],
        title: "Total Leads",
        value: "1,284",
        icon: "users",
        accent: "#22d3ee",
      },
      {
        w: 140, h: 180,
        x: 60, y: -30, z: -20,
        rotX: 0.3, rotY: -0.35, rotZ: -0.05,
        floatPhase: Math.PI / 3, floatAmp: 14, floatSpeed: 0.0022,
        color: "#60a5fa",
        gradient: ["#3b82f6", "#2563eb"],
        bars: [0.6, 0.85, 0.45, 0.9, 0.7, 0.95, 0.55, 0.8],
        title: "Growth",
        accent: "#60a5fa",
      },
      {
        w: 130, h: 130,
        x: -60, y: 90, z: 40,
        rotX: 0.15, rotY: 0.25, rotZ: 0.08,
        floatPhase: Math.PI / 2, floatAmp: 12, floatSpeed: 0.002,
        color: "#a78bfa",
        gradient: ["#8b5cf6", "#7c3aed"],
        ringPercent: 0.78,
        title: "Conversion",
        value: "78%",
        accent: "#a78bfa",
      },
      {
        w: 160, h: 85,
        x: 110, y: 80, z: 10,
        rotX: -0.25, rotY: -0.15, rotZ: 0.12,
        floatPhase: Math.PI, floatAmp: 9, floatSpeed: 0.0019,
        color: "#34d399",
        gradient: ["#10b981", "#059669"],
        title: "Revenue",
        value: "₹48.2L",
        icon: "trend",
        accent: "#34d399",
      },
      {
        w: 110, h: 110,
        x: -180, y: 70, z: -30,
        rotX: 0.4, rotY: 0.3, rotZ: -0.15,
        floatPhase: Math.PI * 1.5, floatAmp: 11, floatSpeed: 0.0024,
        color: "#fbbf24",
        gradient: ["#f59e0b", "#d97706"],
        title: "Deals",
        value: "42",
        icon: "bolt",
        accent: "#fbbf24",
      },
    ];

    const particles = [];
    for (let i = 0; i < 60; i++) {
      particles.push({
        x: (Math.random() - 0.5) * 500,
        y: (Math.random() - 0.5) * 400,
        z: (Math.random() - 0.5) * 300,
        vx: (Math.random() - 0.5) * 0.3,
        vy: (Math.random() - 0.5) * 0.3,
        size: 0.8 + Math.random() * 1.8,
        color: ["#22d3ee", "#60a5fa", "#a78bfa", "#34d399", "#fbbf24"][Math.floor(Math.random() * 5)],
      });
    }

    let mouseX = 0, mouseY = 0;
    let tRotX = 0, tRotY = 0;
    let cRotX = 0, cRotY = 0;
    let time = 0;

    const handleMouse = (e) => {
      const rect = canvas.getBoundingClientRect();
      mouseX = (e.clientX - rect.left) / rect.width - 0.5;
      mouseY = (e.clientY - rect.top) / rect.height - 0.5;
      tRotY = mouseX * 0.5;
      tRotX = -mouseY * 0.4;
    };
    canvas.addEventListener("mousemove", handleMouse);

    const drawRoundedRect = (x, y, w, h, r) => {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + w - r, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + r);
      ctx.lineTo(x + w, y + h - r);
      ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      ctx.lineTo(x + r, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - r);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.closePath();
    };

    const getCardCorners = (card) => {
      const hw = card.w / 2, hh = card.h / 2;
      return [
        { x: -hw, y: -hh, z: 0 },
        { x: hw, y: -hh, z: 0 },
        { x: hw, y: hh, z: 0 },
        { x: -hw, y: hh, z: 0 },
      ];
    };

    const animate = () => {
      const rect = canvas.getBoundingClientRect();
      const w = rect.width, h = rect.height;
      time += 0.016;

      cRotX += (tRotX - cRotX) * 0.06;
      cRotY += (tRotY - cRotY) * 0.06;

      ctx.clearRect(0, 0, w, h);

      const cx = w / 2, cy = h / 2;
      const bg = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(w, h) * 0.7);
      bg.addColorStop(0, "rgba(34, 211, 238, 0.04)");
      bg.addColorStop(0.5, "rgba(59, 130, 246, 0.02)");
      bg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x > 260 || p.x < -260) p.vx *= -1;
        if (p.y > 200 || p.y < -200) p.vy *= -1;
        const ry = rotateY(p.x, p.y, p.z, cRotY * 0.3);
        const rx = rotateX(ry.x, ry.y, ry.z, cRotX * 0.3);
        const pr = project(rx.x, rx.y, rx.z, w, h, 550);
        const alpha = Math.max(0.15, 0.6 - (pr.depth + 250) / 700);
        ctx.beginPath();
        ctx.arc(pr.x, pr.y, p.size * pr.scale, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = alpha;
        ctx.fill();
        ctx.globalAlpha = 1;
      });

      const cardData = cards.map((card) => {
        const floatY = Math.sin(time * 1000 * card.floatSpeed + card.floatPhase) * card.floatAmp;
        const driftX = Math.cos(time * 600 * card.floatSpeed + card.floatPhase) * 5;
        const corners = getCardCorners(card);
        const transformed = corners.map((c) => {
          let x = c.x + driftX;
          let y = c.y + floatY;
          let z = c.z;
          const rx = rotateX(x, y, z, card.rotX + cRotX * 0.5);
          const ry = rotateY(rx.x, rx.y, rx.z, card.rotY + cRotY * 0.5);
          return {
            x: ry.x + card.x,
            y: ry.y + card.y,
            z: ry.z + card.z,
          };
        });
        const avgZ = transformed.reduce((s, c) => s + c.z, 0) / 4;
        return { card, transformed, avgZ };
      });
      cardData.sort((a, b) => b.avgZ - a.avgZ);

      cardData.forEach(({ card, transformed }) => {
        const projected = transformed.map((t) => {
          const ry = rotateY(t.x, t.y, t.z, cRotY);
          const rx = rotateX(ry.x, ry.y, ry.z, cRotX);
          return project(rx.x, rx.y, rx.z, w, h, 550);
        });

        const normX = (projected[1].x - projected[0].x) * (projected[2].y - projected[1].y) -
                      (projected[1].y - projected[0].y) * (projected[2].x - projected[1].x);
        const isBackFace = normX < 0;
        if (isBackFace) return;

        const cardWidth = Math.hypot(projected[1].x - projected[0].x, projected[1].y - projected[0].y);
        const scale = cardWidth / card.w;

        const glow = ctx.createRadialGradient(
          (projected[0].x + projected[2].x) / 2,
          (projected[0].y + projected[2].y) / 2,
          0,
          (projected[0].x + projected[2].x) / 2,
          (projected[0].y + projected[2].y) / 2,
          Math.max(card.w, card.h) * scale * 0.8
        );
        glow.addColorStop(0, `${card.accent}22`);
        glow.addColorStop(1, `${card.accent}00`);
        ctx.fillStyle = glow;
        ctx.beginPath();
        projected.forEach((p, i) => {
          if (i === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        });
        ctx.closePath();
        ctx.fill();

        ctx.beginPath();
        projected.forEach((p, i) => {
          if (i === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        });
        ctx.closePath();

        const grad = ctx.createLinearGradient(
          projected[0].x, projected[0].y,
          projected[2].x, projected[2].y
        );
        grad.addColorStop(0, "rgba(15, 23, 42, 0.92)");
        grad.addColorStop(1, "rgba(15, 23, 42, 0.82)");
        ctx.fillStyle = grad;
        ctx.fill();
        ctx.strokeStyle = `${card.accent}55`;
        ctx.lineWidth = 1.5;
        ctx.stroke();

        ctx.save();
        const centerX = (projected[0].x + projected[2].x) / 2;
        const centerY = (projected[0].y + projected[2].y) / 2;
        const angle = Math.atan2(
          projected[1].y - projected[0].y,
          projected[1].x - projected[0].x
        );
        ctx.translate(centerX, centerY);
        ctx.rotate(angle);
        ctx.scale(scale, scale);

        ctx.font = `700 ${11}px Poppins, sans-serif`;
        ctx.fillStyle = "#94a3b8";
        ctx.textAlign = "left";
        ctx.fillText(card.title, -card.w / 2 + 12, -card.h / 2 + 20);

        if (card.bars) {
          const barW = (card.w - 24) / card.bars.length - 4;
          const barHMax = card.h - 50;
          card.bars.forEach((val, i) => {
            const bx = -card.w / 2 + 12 + i * (barW + 4);
            const bh = val * barHMax;
            const by = card.h / 2 - 15 - bh;
            const g = ctx.createLinearGradient(0, by, 0, by + bh);
            g.addColorStop(0, card.gradient[0]);
            g.addColorStop(1, card.gradient[1]);
            ctx.fillStyle = g;
            drawRoundedRect(bx, by, barW, bh, 3);
            ctx.fill();
          });
        } else if (card.ringPercent) {
          const rx = 0, ry = 0;
          const radius = Math.min(card.w, card.h) / 2 - 18;
          ctx.beginPath();
          ctx.arc(rx, ry, radius, 0, Math.PI * 2);
          ctx.strokeStyle = "rgba(148, 163, 184, 0.2)";
          ctx.lineWidth = 7;
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(rx, ry, radius, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * card.ringPercent);
          const rg = ctx.createLinearGradient(-radius, -radius, radius, radius);
          rg.addColorStop(0, card.gradient[0]);
          rg.addColorStop(1, card.gradient[1]);
          ctx.strokeStyle = rg;
          ctx.lineWidth = 7;
          ctx.lineCap = "round";
          ctx.stroke();
          ctx.font = "800 18px Poppins, sans-serif";
          ctx.fillStyle = card.accent;
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(card.value, 0, -card.h / 2 + 36);
          ctx.textBaseline = "alphabetic";
        } else {
          ctx.font = "800 22px Poppins, sans-serif";
          ctx.fillStyle = "#f8fafc";
          ctx.textAlign = "left";
          ctx.fillText(card.value, -card.w / 2 + 12, -card.h / 2 + 44);
          ctx.font = "600 10px Poppins, sans-serif";
          ctx.fillStyle = card.accent;
          if (card.icon === "users") {
            ctx.fillText("▲ 12.4%", -card.w / 2 + 12, card.h / 2 - 14);
          } else if (card.icon === "trend") {
            ctx.fillText("▲ 23.1%", -card.w / 2 + 12, card.h / 2 - 14);
          } else if (card.icon === "bolt") {
            ctx.fillText("● 5 pending", -card.w / 2 + 12, card.h / 2 - 14);
          }
        }

        ctx.restore();

        ctx.beginPath();
        projected.forEach((p, i) => {
          if (i === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        });
        ctx.closePath();
        ctx.strokeStyle = `${card.accent}33`;
        ctx.lineWidth = 0.8;
        ctx.stroke();
      });

      animationFrameId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      window.removeEventListener("resize", resize);
      canvas.removeEventListener("mousemove", handleMouse);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <div style={{
      position: "relative",
      width: "100%",
      height: "100%",
      minHeight: "420px",
    }}>
      <div style={{
        position: "absolute",
        top: "50%",
        left: "50%",
        transform: "translate(-50%, -50%)",
        width: "90%",
        height: "90%",
        background: "radial-gradient(ellipse, rgba(34, 211, 238, 0.12) 0%, rgba(59, 130, 246, 0.06) 40%, transparent 70%)",
        filter: "blur(40px)",
        pointerEvents: "none",
      }} />
      <canvas
        ref={canvasRef}
        style={{
          width: "100%",
          height: "100%",
          display: "block",
          position: "relative",
          zIndex: 1,
        }}
      />
    </div>
  );
}

export default ThreeDFloatingCards;
