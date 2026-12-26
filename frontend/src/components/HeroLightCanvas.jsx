import { useEffect, useRef } from 'react';

export default function HeroLightCanvas() {
  const canvasRef = useRef(null);
  const animFrameRef = useRef(null);
  const mouseRef = useRef({ x: 0.65, y: 0.32, targetX: 0.65, targetY: 0.32 });
  const isVisibleRef = useRef(true);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = (canvas.width = canvas.parentElement.clientWidth);
    let height = (canvas.height = canvas.parentElement.clientHeight);

    const handleResize = () => {
      if (!canvas.parentElement) return;
      width = canvas.width = canvas.parentElement.clientWidth;
      height = canvas.height = canvas.parentElement.clientHeight;
    };
    window.addEventListener('resize', handleResize);

    const handleMouseMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width;
      const y = (e.clientY - rect.top) / rect.height;
      mouseRef.current.targetX = Math.max(0.1, Math.min(0.9, x));
      mouseRef.current.targetY = Math.max(0.1, Math.min(0.9, y));
    };
    window.addEventListener('mousemove', handleMouseMove);

    // Pause when out of viewport
    const observer = new IntersectionObserver(([entry]) => {
      isVisibleRef.current = entry.isIntersecting;
    });
    observer.observe(canvas);

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Ambient floating light motes
    const motes = Array.from({ length: 28 }, () => ({
      angle: Math.random() * Math.PI * 2,
      radius: 120 + Math.random() * 260,
      speed: (0.0008 + Math.random() * 0.0015) * (Math.random() > 0.5 ? 1 : -1),
      size: 0.8 + Math.random() * 2.2,
      alpha: 0.2 + Math.random() * 0.6,
      wobble: Math.random() * Math.PI * 2,
    }));

    let time = 0;

    const render = () => {
      if (!isVisibleRef.current) {
        animFrameRef.current = requestAnimationFrame(render);
        return;
      }

      time += prefersReducedMotion ? 0.002 : 0.009;

      // Smooth mouse follow
      mouseRef.current.x += (mouseRef.current.targetX - mouseRef.current.x) * 0.035;
      mouseRef.current.y += (mouseRef.current.targetY - mouseRef.current.y) * 0.035;

      ctx.clearRect(0, 0, width, height);

      const centerX = width * (0.62 + (mouseRef.current.x - 0.5) * 0.08);
      const centerY = height * (0.34 + (mouseRef.current.y - 0.5) * 0.08);

      // 1. Deep atmospheric radial backdrop
      const bgGrad = ctx.createRadialGradient(
        centerX,
        centerY,
        40,
        centerX,
        centerY,
        Math.max(width, height) * 0.85
      );
      bgGrad.addColorStop(0, 'rgba(140, 247, 240, 0.12)');
      bgGrad.addColorStop(0.2, 'rgba(100, 140, 255, 0.07)');
      bgGrad.addColorStop(0.55, 'rgba(13, 17, 24, 0.0)');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      // Save composite state for luminous additive blending
      ctx.save();
      ctx.globalCompositeOperation = 'screen';

      // 2. Multi-layered fluid orbital light ribbons (simulating the reference image's swirling vortex)
      const ribbons = [
        { rx: width * 0.36, ry: height * 0.38, rot: 0.18, color: 'rgba(140, 247, 240, 0.32)', width: 3.5, blur: 22 },
        { rx: width * 0.32, ry: height * 0.34, rot: 0.22, color: 'rgba(100, 140, 255, 0.25)', width: 4.0, blur: 28 },
        { rx: width * 0.40, ry: height * 0.42, rot: 0.14, color: 'rgba(180, 250, 255, 0.20)', width: 2.0, blur: 16 },
        { rx: width * 0.28, ry: height * 0.30, rot: 0.26, color: 'rgba(140, 247, 240, 0.45)', width: 2.2, blur: 12 },
        { rx: width * 0.24, ry: height * 0.26, rot: 0.30, color: 'rgba(255, 255, 255, 0.55)', width: 1.6, blur: 8 },
      ];

      ribbons.forEach((ribbon, index) => {
        ctx.beginPath();
        const baseRot = ribbon.rot + Math.sin(time * 0.4 + index) * 0.08;
        const segments = 60;

        for (let i = 0; i <= segments; i++) {
          const theta = (i / segments) * Math.PI * 2;
          // Organic undulating wave displacement
          const wave =
            Math.sin(theta * 3 + time + index * 1.5) * 16 +
            Math.cos(theta * 2 - time * 0.8) * 12;

          const currentRx = ribbon.rx + wave;
          const currentRy = ribbon.ry + wave * 0.7;

          // Elliptical coordinate rotated around the radiant celestial node
          const unrotatedX = Math.cos(theta) * currentRx;
          const unrotatedY = Math.sin(theta) * currentRy;

          const rotX = unrotatedX * Math.cos(baseRot) - unrotatedY * Math.sin(baseRot);
          const rotY = unrotatedX * Math.sin(baseRot) + unrotatedY * Math.cos(baseRot);

          const px = centerX + rotX;
          const py = centerY + rotY;

          if (i === 0) {
            ctx.moveTo(px, py);
          } else {
            ctx.lineTo(px, py);
          }
        }
        ctx.closePath();

        ctx.shadowColor = ribbon.color;
        ctx.shadowBlur = ribbon.blur;
        ctx.strokeStyle = ribbon.color;
        ctx.lineWidth = ribbon.width;
        ctx.stroke();
      });

      // 3. Floating stardust motes swirling along the gravitational pull
      motes.forEach((mote) => {
        mote.angle += mote.speed;
        mote.wobble += 0.02;
        const currentR = mote.radius + Math.sin(mote.wobble) * 15;
        const mx = centerX + Math.cos(mote.angle) * currentR * 1.35;
        const my = centerY + Math.sin(mote.angle) * currentR * 0.95;

        ctx.beginPath();
        ctx.arc(mx, my, mote.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(180, 250, 255, ${mote.alpha * (0.6 + Math.sin(mote.wobble) * 0.4)})`;
        ctx.shadowColor = '#8cf7f0';
        ctx.shadowBlur = 10;
        ctx.fill();
      });

      // 4. Radiant Celestial White Core Node (the signature focal point from the reference image)
      const corePulse = 1 + Math.sin(time * 1.8) * 0.08;
      const coreRadius = 26 * corePulse;

      // Outer broad cyan haze
      const outerHaze = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, 180);
      outerHaze.addColorStop(0, 'rgba(140, 247, 240, 0.45)');
      outerHaze.addColorStop(0.25, 'rgba(100, 140, 255, 0.25)');
      outerHaze.addColorStop(0.6, 'rgba(140, 247, 240, 0.08)');
      outerHaze.addColorStop(1, 'rgba(7, 9, 13, 0)');
      ctx.fillStyle = outerHaze;
      ctx.beginPath();
      ctx.arc(centerX, centerY, 180, 0, Math.PI * 2);
      ctx.fill();

      // Middle intense cyan halo
      const midGlow = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, 60);
      midGlow.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
      midGlow.addColorStop(0.35, 'rgba(140, 247, 240, 0.8)');
      midGlow.addColorStop(0.75, 'rgba(100, 140, 255, 0.35)');
      midGlow.addColorStop(1, 'rgba(140, 247, 240, 0)');
      ctx.fillStyle = midGlow;
      ctx.beginPath();
      ctx.arc(centerX, centerY, 60, 0, Math.PI * 2);
      ctx.fill();

      // Core pure white incandescent star
      ctx.beginPath();
      ctx.arc(centerX, centerY, coreRadius * 0.7, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.shadowColor = '#8cf7f0';
      ctx.shadowBlur = 32;
      ctx.fill();

      ctx.restore();

      animFrameRef.current = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animFrameRef.current);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
      observer.disconnect();
    };
  }, []);

  return (
    <div className="hero-canvas-container" aria-hidden="true">
      <canvas ref={canvasRef} className="hero-light-canvas" />
      <div className="hero-gradient-vignette" />
      <div className="hero-subtle-noise" />
    </div>
  );
}
