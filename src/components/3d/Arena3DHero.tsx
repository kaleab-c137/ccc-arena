import React, { useEffect, useRef } from "react";

interface Point3D {
  x: number;
  y: number;
  z: number;
}

export function Arena3DHero() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId: number;
    let width = (canvas.width = canvas.parentElement?.clientWidth || window.innerWidth);
    let height = (canvas.height = canvas.parentElement?.clientHeight || 600);

    // Mouse coordinates for 3D parallax
    let mouseX = 0;
    let mouseY = 0;
    let targetRotX = 0;
    let targetRotY = 0;
    let rotX = 0;
    let rotY = 0;

    const handleMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left - width / 2;
      const y = e.clientY - rect.top - height / 2;
      targetRotY = (x / width) * 1.2;
      targetRotX = -(y / height) * 1.2;
      mouseX = x;
      mouseY = y;
    };

    window.addEventListener("mousemove", handleMouseMove);

    const handleResize = () => {
      if (!canvas || !canvas.parentElement) return;
      width = canvas.width = canvas.parentElement.clientWidth;
      height = canvas.height = canvas.parentElement.clientHeight;
    };
    window.addEventListener("resize", handleResize);

    // Golden ratio for icosahedron vertices
    const phi = (1 + Math.sqrt(5)) / 2;
    const scale = Math.min(width, height) * 0.26;

    // 12 vertices of an icosahedron
    const rawVertices: Point3D[] = [
      { x: -1, y: phi, z: 0 },
      { x: 1, y: phi, z: 0 },
      { x: -1, y: -phi, z: 0 },
      { x: 1, y: -phi, z: 0 },
      { x: 0, y: -1, z: phi },
      { x: 0, y: 1, z: phi },
      { x: 0, y: -1, z: -phi },
      { x: 0, y: 1, z: -phi },
      { x: phi, y: 0, z: -1 },
      { x: phi, y: 0, z: 1 },
      { x: -phi, y: 0, z: -1 },
      { x: -phi, y: 0, z: 1 },
    ].map((v) => {
      const len = Math.sqrt(v.x * v.x + v.y * v.y + v.z * v.z);
      return { x: (v.x / len) * scale, y: (v.y / len) * scale, z: (v.z / len) * scale };
    });

    // Inner core vertices for double shell effect
    const innerVertices = rawVertices.map((v) => ({
      x: v.x * 0.55,
      y: v.y * 0.55,
      z: v.z * 0.55,
    }));

    // Edges connecting vertices
    const edges: [number, number][] = [
      [0, 11], [0, 5], [0, 1], [0, 7], [0, 10],
      [1, 5], [5, 11], [11, 10], [10, 7], [7, 1],
      [3, 9], [3, 4], [3, 2], [3, 6], [3, 8],
      [4, 9], [2, 4], [6, 2], [8, 6], [9, 8],
      [4, 5], [5, 9], [9, 1], [1, 8], [8, 7],
      [7, 6], [6, 10], [10, 2], [2, 11], [11, 4]
    ];

    // Background floating cyber particles
    const particleCount = 70;
    const particles = Array.from({ length: particleCount }, () => ({
      x: (Math.random() - 0.5) * width * 1.5,
      y: (Math.random() - 0.5) * height * 1.5,
      z: (Math.random() - 0.5) * 500,
      vx: (Math.random() - 0.5) * 0.4,
      vy: (Math.random() - 0.5) * 0.4,
      vz: (Math.random() - 0.5) * 0.4,
      size: Math.random() * 2.2 + 0.8,
      alpha: Math.random() * 0.7 + 0.2,
    }));

    let time = 0;

    const render = () => {
      time += 0.012;
      ctx.clearRect(0, 0, width, height);

      // Smooth dampening rotation
      rotX += (targetRotX - rotX) * 0.05 + Math.sin(time * 0.5) * 0.003;
      rotY += (targetRotY - rotY) * 0.05 + 0.007;

      const cosX = Math.cos(rotX);
      const sinX = Math.sin(rotX);
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);

      const fov = 750;
      const centerX = width * 0.72; // Placed toward right side of hero for editorial split
      const centerY = height * 0.5;

      // Draw background ambient glow
      const radialGlow = ctx.createRadialGradient(
        centerX,
        centerY,
        10,
        centerX,
        centerY,
        scale * 1.8
      );
      radialGlow.addColorStop(0, "rgba(79, 123, 255, 0.16)");
      radialGlow.addColorStop(0.5, "rgba(0, 240, 255, 0.06)");
      radialGlow.addColorStop(1, "rgba(14, 14, 15, 0)");
      ctx.fillStyle = radialGlow;
      ctx.fillRect(0, 0, width, height);

      // Draw floating cyber particles
      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.z += p.vz;
        if (p.x < -width) p.x = width;
        if (p.x > width) p.x = -width;
        if (p.y < -height) p.y = height;
        if (p.y > height) p.y = -height;

        const pScale = fov / (fov + p.z + 400);
        const px = centerX + p.x * pScale;
        const py = centerY + p.y * pScale;

        if (px >= 0 && px <= width && py >= 0 && py <= height) {
          ctx.beginPath();
          ctx.arc(px, py, p.size * pScale, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(79, 123, 255, ${p.alpha * pScale})`;
          ctx.fill();
        }
      });

      // Project 3D points to 2D screen
      const project = (v: Point3D) => {
        // Rotate Y
        let x1 = v.x * cosY + v.z * sinY;
        let y1 = v.y;
        let z1 = -v.x * sinY + v.z * cosY;

        // Rotate X
        let x2 = x1;
        let y2 = y1 * cosX - z1 * sinX;
        let z2 = y1 * sinX + z1 * cosX;

        // Perspective division
        const pScale = fov / (fov + z2 + 350);
        return {
          x: centerX + x2 * pScale,
          y: centerY + y2 * pScale,
          z: z2,
          scale: pScale,
        };
      };

      const projectedOuter = rawVertices.map(project);
      const projectedInner = innerVertices.map(project);

      // Draw outer icosahedron edges with depth cueing
      edges.forEach(([i, j]) => {
        const p1 = projectedOuter[i];
        const p2 = projectedOuter[j];
        const avgZ = (p1.z + p2.z) / 2;
        const depthAlpha = Math.max(0.12, Math.min(0.9, (avgZ + scale) / (scale * 2)));

        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.strokeStyle = `rgba(79, 123, 255, ${depthAlpha * 0.85})`;
        ctx.lineWidth = 1.2 * ((p1.scale + p2.scale) / 2);
        ctx.stroke();
      });

      // Draw outer vertices as glowing nodes
      projectedOuter.forEach((p) => {
        const alpha = Math.max(0.2, (p.z + scale) / (scale * 2));
        ctx.beginPath();
        ctx.arc(p.x, p.y, 3.5 * p.scale, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(0, 240, 255, ${alpha})`;
        ctx.shadowColor = "#00f0ff";
        ctx.shadowBlur = 8;
        ctx.fill();
        ctx.shadowBlur = 0;
      });

      // Draw inner glowing core
      edges.forEach(([i, j]) => {
        const p1 = projectedInner[i];
        const p2 = projectedInner[j];
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.strokeStyle = `rgba(163, 230, 53, ${0.4 * p1.scale})`;
        ctx.lineWidth = 0.8;
        ctx.stroke();
      });

      // Orbiting cyan ring
      ctx.beginPath();
      const ringRadius = scale * 1.35;
      for (let a = 0; a <= Math.PI * 2; a += 0.1) {
        const rx = Math.cos(a + time) * ringRadius;
        const rz = Math.sin(a + time) * ringRadius;
        const ry = Math.sin(a * 2 + time * 1.5) * 20;

        const p = project({ x: rx, y: ry, z: rz });
        if (a === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      }
      ctx.strokeStyle = "rgba(79, 123, 255, 0.4)";
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 6]);
      ctx.stroke();
      ctx.setLineDash([]);

      animId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  return (
    <div className="arena-3d-wrap">
      <canvas ref={canvasRef} className="arena-3d-canvas" />
    </div>
  );
}

