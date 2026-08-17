import { useEffect, useRef } from "react";
import { useTheme } from "../context/ThemeContext";

function ThreeDDataBars({ data = [], labels = [] }) {
  const canvasRef = useRef(null);
  const { theme } = useTheme();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId;
    const dpr = window.devicePixelRatio || 1;

    const defaultData = data.length ? data : [65, 82, 45, 90, 58, 73, 48, 88];
    const defaultLabels = labels.length ? labels : ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug"];
    const colors = ["#22d3ee", "#60a5fa", "#a78bfa", "#34d399", "#fbbf24", "#f472b6", "#f87171", "#38bdf8"];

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
    const project = (x, y, z, w, h, cam = 500) => {
      const scale = cam / (cam + z + 200);
      return { x: x * scale + w / 2, y: y * scale + h / 2, scale, depth: z };
    };

    const bars = defaultData.map((value, i) => ({
      value,
      label: defaultLabels[i] || `B${i + 1}`,
      color: colors[i % colors.length],
      animHeight: 0,
      targetHeight: (value / 100) * 160,
    }));

    let mouseX = 0, mouseY = 0;
    let tRotX = -0.25, tRotY = -0.4;
    let cRotX = -0.25, cRotY = -0.4;
    let time = 0;

    const handleMouse = (e) => {
      const rect = canvas.getBoundingClientRect();
      mouseX = (e.clientX - rect.left) / rect.width - 0.5;
      mouseY = (e.clientY - rect.top) / rect.height - 0.5;
      tRotY = mouseX * 0.8 - 0.3;
      tRotX = -mouseY * 0.6 - 0.2;
    };
    canvas.addEventListener("mousemove", handleMouse);

    const makeCubeVerts = (w, h, d, cx, cy, cz) => {
      const hw = w / 2, hd = d / 2;
      return [
        { x: cx - hw, y: cy - h, z: cz - hd },
        { x: cx + hw, y: cy - h, z: cz - hd },
        { x: cx + hw, y: cy, z: cz - hd },
        { x: cx - hw, y: cy, z: cz - hd },
        { x: cx - hw, y: cy - h, z: cz + hd },
        { x: cx + hw, y: cy - h, z: cz + hd },
        { x: cx + hw, y: cy, z: cz + hd },
        { x: cx - hw, y: cy, z: cz + hd },
      ];
    };

    const cubeFaces = [
      [0, 1, 2, 3],
      [5, 4, 7, 6],
      [4, 0, 3, 7],
      [1, 5, 6, 2],
      [4, 5, 1, 0],
      [3, 2, 6, 7],
    ];

    const bg = theme === "dark" ? "rgba(7, 10, 19, 0.05)" : "rgba(245,247,255,0.2)";

    const animate = () => {
      const rect = canvas.getBoundingClientRect();
      const w = rect.width, h = rect.height;
      time += 0.016;

      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      cRotX += (tRotX - cRotX) * 0.08;
      cRotY += (tRotY - cRotY) * 0.08;

      const barSpacing = 48;
      const totalWidth = (bars.length - 1) * barSpacing;
      const startX = -totalWidth / 2;

      const allFaces = [];

      bars.forEach((bar, i) => {
        bar.animHeight += (bar.targetHeight - bar.animHeight) * 0.05;
        const cx = startX + i * barSpacing;
        const cy = 80;
        const cz = 0;
        const verts = makeCubeVerts(30, bar.animHeight + 8, 24, cx, cy, cz);
        const projected = verts.map((v) => {
          const ry = rotateY(v.x, v.y, v.z, cRotY);
          const rx = rotateX(ry.x, ry.y, ry.z, cRotX);
          return project(rx.x, rx.y, rx.z, w, h, 480);
        });

        cubeFaces.forEach((face, fi) => {
          let avgZ = 0;
          face.forEach((vi) => (avgZ += projected[vi].depth));
          avgZ /= 4;
          allFaces.push({
            barIndex: i,
            faceIndex: fi,
            projected,
            face,
            depth: avgZ + i * 0.001,
            color: bar.color,
            label: bar.label,
            labelPos: projected[4],
          });
        });
      });

      allFaces.sort((a, b) => b.depth - a.depth);

      const gridSize = 260;
      const gridSteps = 10;
      const gridLines = [];
      for (let g = 0; g <= gridSteps; g++) {
        const t = g / gridSteps;
        const pos = -gridSize / 2 + t * gridSize;
        gridLines.push([
          { x: -gridSize / 2, y: 90, z: pos },
          { x: gridSize / 2, y: 90, z: pos },
        ]);
        gridLines.push([
          { x: pos, y: 90, z: -gridSize / 2 },
          { x: pos, y: 90, z: gridSize / 2 },
        ]);
      }
      ctx.lineWidth = 0.6;
      ctx.strokeStyle = theme === "dark" ? "rgba(96, 165, 250, 0.08)" : "rgba(59, 130, 246, 0.08)";
      gridLines.forEach((line) => {
        ctx.beginPath();
        line.forEach((pt, li) => {
          const ry = rotateY(pt.x, pt.y, pt.z, cRotY);
          const rx = rotateX(ry.x, ry.y, ry.z, cRotX);
          const pr = project(rx.x, rx.y, rx.z, w, h, 480);
          if (li === 0) ctx.moveTo(pr.x, pr.y);
          else ctx.lineTo(pr.x, pr.y);
        });
        ctx.stroke();
      });

      allFaces.forEach(({ barIndex, faceIndex, projected, face, color }) => {
        const hex = color;
        const r = parseInt(hex.slice(1, 3), 16);
        const gHex = parseInt(hex.slice(3, 5), 16);
        const b = parseInt(hex.slice(5, 7), 16);

        let shade;
        if (faceIndex === 4) shade = 1.0;
        else if (faceIndex === 5) shade = 0.55;
        else if (faceIndex === 1) shade = 0.75;
        else if (faceIndex === 0) shade = 0.65;
        else if (faceIndex === 2) shade = 0.8;
        else shade = 0.9;

        ctx.beginPath();
        face.forEach((vi, i) => {
          const p = projected[vi];
          if (i === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        });
        ctx.closePath();

        const fillR = Math.min(255, Math.floor(r * shade));
        const fillG = Math.min(255, Math.floor(gHex * shade));
        const fillB = Math.min(255, Math.floor(b * shade));

        const grad = ctx.createLinearGradient(
          projected[face[0]].x,
          projected[face[0]].y,
          projected[face[2]].x,
          projected[face[2]].y
        );
        grad.addColorStop(0, `rgba(${fillR}, ${fillG}, ${fillB}, 0.95)`);
        grad.addColorStop(1, `rgba(${Math.floor(fillR * 0.7)}, ${Math.floor(fillG * 0.7)}, ${Math.floor(fillB * 0.7)}, 0.95)`);
        ctx.fillStyle = grad;
        ctx.fill();
        ctx.strokeStyle = `rgba(${r}, ${gHex}, ${b}, 0.5)`;
        ctx.lineWidth = 0.5;
        ctx.stroke();
      });

      const drawnLabels = new Set();
      allFaces.forEach(({ barIndex, label, labelPos }) => {
        if (!drawnLabels.has(barIndex) && labelPos) {
          drawnLabels.add(barIndex);
          ctx.font = "600 11px Poppins, sans-serif";
          ctx.textAlign = "center";
          const bar = bars[barIndex];
          ctx.fillStyle = theme === "dark" ? "#94a3b8" : "#64748b";
          ctx.fillText(label, labelPos.x + 15, labelPos.y + bar.animHeight + 40);
          ctx.fillStyle = bar.color;
          ctx.font = "700 10px Poppins, sans-serif";
          ctx.fillText(`${bar.value}%`, labelPos.x + 15, labelPos.y - 8);
        }
      });

      bars.forEach((bar, i) => {
        const pulse = Math.sin(time * 2 + i * 0.7) * 0.1 + 0.9;
        const cx = startX + i * barSpacing;
        const cy = 80 - bar.animHeight;
        const cz = 0;
        const ry = rotateY(cx, cy, cz, cRotY);
        const rx = rotateX(ry.x, ry.y, ry.z, cRotX);
        const pr = project(rx.x, rx.y, rx.z, w, h, 480);
        const glowSize = 14 * pr.scale * pulse;
        const g = ctx.createRadialGradient(pr.x, pr.y, 0, pr.x, pr.y, glowSize);
        g.addColorStop(0, `${bar.color}cc`);
        g.addColorStop(1, `${bar.color}00`);
        ctx.beginPath();
        ctx.arc(pr.x, pr.y, glowSize, 0, Math.PI * 2);
        ctx.fillStyle = g;
        ctx.fill();
        ctx.beginPath();
        ctx.arc(pr.x, pr.y, 2.5 * pr.scale, 0, Math.PI * 2);
        ctx.fillStyle = "#ffffff";
        ctx.fill();
      });

      animationFrameId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      window.removeEventListener("resize", resize);
      canvas.removeEventListener("mousemove", handleMouse);
      cancelAnimationFrame(animationFrameId);
    };
  }, [theme, data, labels]);

  return (
    <div style={{
      position: "relative",
      width: "100%",
      height: "100%",
      minHeight: "280px",
      overflow: "hidden",
      borderRadius: "12px",
    }}>
      <div style={{
        position: "absolute",
        bottom: "10%",
        left: "50%",
        transform: "translateX(-50%)",
        width: "70%",
        height: "50%",
        background: "radial-gradient(ellipse, rgba(34, 211, 238, 0.08) 0%, transparent 70%)",
        filter: "blur(20px)",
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

export default ThreeDDataBars;
