import { useEffect, useRef } from 'react';

/**
 * Full-bleed Midnight Navy + Golden Aurora & Constellation Network backdrop.
 * Renders sweeping golden aurora curtains, diagonal light shafts, and an
 * interconnected golden constellation mesh, respecting `prefers-reduced-motion`.
 */
export default function GoldenAmbientCanvas() {
    const canvasRef = useRef(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const prefersReduced =
            typeof window !== 'undefined' &&
            window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

        let width = (canvas.width = window.innerWidth);
        let height = (canvas.height = window.innerHeight);

        const handleResize = () => {
            if (!canvas) return;
            width = canvas.width = window.innerWidth;
            height = canvas.height = window.innerHeight;
        };

        window.addEventListener('resize', handleResize);

        // Constellation nodes
        const NODE_COUNT = 48;
        const nodes = Array.from({ length: NODE_COUNT }, () => ({
            x: Math.random() * width,
            y: Math.random() * height,
            vx: (Math.random() - 0.5) * 0.45,
            vy: (Math.random() - 0.5) * 0.45,
            r: 1.5 + Math.random() * 2.2,
            phase: Math.random() * Math.PI * 2,
        }));

        let time = 0;
        let rafId = null;

        const drawFrame = () => {
            ctx.clearRect(0, 0, width, height);

            // 1. Diagonal golden light beams from top-left and bottom-right
            const beam1 = ctx.createLinearGradient(0, 0, width * 0.65, height * 0.65);
            beam1.addColorStop(0, 'rgba(245, 196, 81, 0.14)');
            beam1.addColorStop(0.5, 'rgba(212, 175, 55, 0.05)');
            beam1.addColorStop(1, 'rgba(11, 17, 32, 0)');
            ctx.fillStyle = beam1;
            ctx.fillRect(0, 0, width, height);

            // 2. Sweeping Golden Aurora Curtains
            for (let layer = 0; layer < 3; layer++) {
                ctx.beginPath();
                const yOffset = height * (0.25 + layer * 0.25);
                ctx.moveTo(0, height);
                for (let x = 0; x <= width; x += 28) {
                    const wave =
                        Math.sin(x * 0.0028 + time * (0.55 + layer * 0.15) + layer) * 65 +
                        Math.cos(x * 0.0015 - time * 0.4) * 35;
                    ctx.lineTo(x, yOffset + wave);
                }
                ctx.lineTo(width, height);
                ctx.closePath();

                const auroraGrad = ctx.createLinearGradient(0, yOffset - 80, 0, height);
                auroraGrad.addColorStop(0, `rgba(245, 196, 81, ${0.09 - layer * 0.02})`);
                auroraGrad.addColorStop(0.35, `rgba(212, 175, 55, ${0.04 - layer * 0.01})`);
                auroraGrad.addColorStop(1, 'rgba(11, 17, 32, 0)');
                ctx.fillStyle = auroraGrad;
                ctx.fill();
            }

            // 3. Interconnected Golden Constellation Mesh
            const maxDist = 175;
            for (let i = 0; i < nodes.length; i++) {
                const a = nodes[i];
                for (let j = i + 1; j < nodes.length; j++) {
                    const b = nodes[j];
                    const dx = a.x - b.x;
                    const dy = a.y - b.y;
                    const dist = Math.hypot(dx, dy);
                    if (dist < maxDist) {
                        const lineAlpha = (1 - dist / maxDist) * 0.22;
                        ctx.strokeStyle = `rgba(212, 175, 55, ${lineAlpha})`;
                        ctx.lineWidth = 1;
                        ctx.beginPath();
                        ctx.moveTo(a.x, a.y);
                        ctx.lineTo(b.x, b.y);
                        ctx.stroke();
                    }
                }
            }

            // 4. Glowing Constellation Nodes
            for (const n of nodes) {
                const pulse = 0.65 + 0.35 * Math.sin(time * 2.4 + n.phase);

                const halo = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, n.r * 5);
                halo.addColorStop(0, `rgba(245, 196, 81, ${0.45 * pulse})`);
                halo.addColorStop(1, 'rgba(212, 175, 55, 0)');
                ctx.fillStyle = halo;
                ctx.beginPath();
                ctx.arc(n.x, n.y, n.r * 5, 0, Math.PI * 2);
                ctx.fill();

                ctx.fillStyle = `rgba(255, 232, 163, ${0.85 * pulse})`;
                ctx.beginPath();
                ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
                ctx.fill();

                if (!prefersReduced) {
                    n.x += n.vx;
                    n.y += n.vy;
                    if (n.x < 0 || n.x > width) n.vx *= -1;
                    if (n.y < 0 || n.y > height) n.vy *= -1;
                }
            }
        };

        if (prefersReduced) {
            drawFrame();
        } else {
            const animate = () => {
                time += 0.015;
                drawFrame();
                rafId = requestAnimationFrame(animate);
            };
            rafId = requestAnimationFrame(animate);
        }

        return () => {
            window.removeEventListener('resize', handleResize);
            if (rafId !== null) cancelAnimationFrame(rafId);
        };
    }, []);

    return (
        <canvas
            ref={canvasRef}
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 h-full w-full"
        />
    );
}
