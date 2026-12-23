// FinRecon AI — Corolla Gleam 3D Iridescent Glass Ring (27 rotating slabs)
import React, { useEffect, useMemo, useRef } from 'react';

const SLAB_COUNT = 27;

export default function CorollaGleamRing() {
  const containerRef = useRef(null);
  const ringRef = useRef(null);
  const slabRefs = useRef([]);

  // Precompute deterministic thin-film iridescent palette for each of the 27 slabs
  const slabs = useMemo(
    () =>
      Array.from({ length: SLAB_COUNT }, (_, i) => {
        const angle = (360 / SLAB_COUNT) * i;
        const phase = (i / SLAB_COUNT) * Math.PI * 2;
        const warmFactor = (Math.sin(phase) + 1) / 2;
        return {
          index: i,
          angle,
          phase,
          hueShift: Math.round(i * (360 / SLAB_COUNT)),
          warmFactor,
        };
      }),
    []
  );

  useEffect(() => {
    const container = containerRef.current;
    const ring = ringRef.current;
    if (!container || !ring) return undefined;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let rafId = null;
    let isVisible = true;
    let isTabActive = !document.hidden;

    // Animation state (mutated inside rAF — zero React re-renders per frame)
    let rotY = 0;
    let rotX = -14;
    let targetPointerX = 0;
    let targetPointerY = 0;
    let currentPointerX = 0;
    let currentPointerY = 0;
    let elapsed = 0;
    let lastTime = performance.now();

    // Responsive ring radius based on container width
    const getRingMetrics = () => {
      const w = container.clientWidth || 520;
      const radius = Math.max(108, Math.min(220, w * 0.34));
      const slabW = Math.max(26, Math.min(52, radius * 0.24));
      const slabH = Math.max(104, Math.min(196, radius * 0.98));
      return { radius, slabW, slabH };
    };

    const applyStaticLayout = () => {
      const { radius, slabW, slabH } = getRingMetrics();
      slabRefs.current.forEach((el, i) => {
        if (!el) return;
        const slab = slabs[i];
        el.style.width = `${slabW}px`;
        el.style.height = `${slabH}px`;
        el.style.marginLeft = `${-slabW / 2}px`;
        el.style.marginTop = `${-slabH / 2}px`;
        el.style.transform = `rotateY(${slab.angle}deg) translateZ(${radius}px) rotateX(${
          Math.sin(slab.phase) * 14
        }deg)`;
      });
      ring.style.transform = `rotateX(${rotX}deg) rotateY(${rotY}deg) scale(1)`;
    };

    applyStaticLayout();

    const animate = (now) => {
      if (!isVisible || !isTabActive) {
        rafId = null;
        return;
      }

      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      elapsed += dt;

      // Smooth continuous rotation
      rotY = (rotY + dt * 16) % 360;

      // Smooth pointer damping (zero jerky snaps)
      currentPointerX += (targetPointerX - currentPointerX) * 0.06;
      currentPointerY += (targetPointerY - currentPointerY) * 0.06;

      // Gentle breathing animation
      const breathe = 1 + Math.sin(elapsed * 1.15) * 0.032;
      const tiltX = rotX + Math.sin(elapsed * 0.7) * 4 + currentPointerY * 14;
      const tiltZ = Math.cos(elapsed * 0.5) * 2.5 + currentPointerX * 5;

      ring.style.transform = `rotateX(${tiltX.toFixed(3)}deg) rotateY(${(
        rotY +
        currentPointerX * 22
      ).toFixed(3)}deg) rotateZ(${tiltZ.toFixed(3)}deg) scale(${breathe.toFixed(4)})`;

      const { radius } = getRingMetrics();
      const dynamicRadius = radius + Math.sin(elapsed * 1.15) * 6;

      // Subtle thin-film wave tilt per slab
      slabRefs.current.forEach((el, i) => {
        if (!el) return;
        const slab = slabs[i];
        const wave = Math.sin(elapsed * 1.4 + slab.phase);
        const slabTiltX = wave * 16;
        const slabTwistZ = Math.cos(elapsed * 0.9 + slab.phase) * 5;
        el.style.transform = `rotateY(${slab.angle}deg) translateZ(${dynamicRadius.toFixed(
          2
        )}px) rotateX(${slabTiltX.toFixed(2)}deg) rotateZ(${slabTwistZ.toFixed(2)}deg)`;
      });

      rafId = window.requestAnimationFrame(animate);
    };

    const startLoop = () => {
      if (prefersReducedMotion || rafId !== null || !isVisible || !isTabActive) return;
      lastTime = performance.now();
      rafId = window.requestAnimationFrame(animate);
    };

    const stopLoop = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    // Pointer interaction
    const onPointerMove = (e) => {
      const rect = container.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      targetPointerX = Math.max(-1, Math.min(1, nx));
      targetPointerY = Math.max(-1, Math.min(1, -ny));
    };

    const onPointerLeave = () => {
      targetPointerX = 0;
      targetPointerY = 0;
    };

    // Pause when scrolled out of view
    const io =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            ([entry]) => {
              isVisible = entry.isIntersecting;
              if (isVisible) startLoop();
              else stopLoop();
            },
            { threshold: 0.05 }
          )
        : null;

    if (io) io.observe(container);

    // Pause when tab is hidden
    const onVisibilityChange = () => {
      isTabActive = !document.hidden;
      if (isTabActive) startLoop();
      else stopLoop();
    };

    const onResize = () => applyStaticLayout();

    container.addEventListener('pointermove', onPointerMove, { passive: true });
    container.addEventListener('pointerleave', onPointerLeave, { passive: true });
    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('resize', onResize, { passive: true });

    if (!prefersReducedMotion) startLoop();

    return () => {
      stopLoop();
      if (io) io.disconnect();
      container.removeEventListener('pointermove', onPointerMove);
      container.removeEventListener('pointerleave', onPointerLeave);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('resize', onResize);
    };
  }, [slabs]);

  return (
    <div
      ref={containerRef}
      className="corolla-stage"
      aria-label="Animated iridescent glass ring"
      role="img"
    >
      {/* Subtle pastel ambient halo on pure white */}
      <div className="corolla-halo" aria-hidden="true" />

      <div className="corolla-perspective">
        <div ref={ringRef} className="corolla-ring">
          {slabs.map((slab, idx) => (
            <div
              key={slab.index}
              ref={(el) => {
                slabRefs.current[idx] = el;
              }}
              className="corolla-slab"
              style={{
                '--slab-hue': `${slab.hueShift}deg`,
                '--slab-delay': `${(-slab.index * 0.22).toFixed(2)}s`,
              }}
            >
              <span className="corolla-slab-sheen" aria-hidden="true" />
            </div>
          ))}
        </div>
      </div>

      {/* Soft grounded ellipse shadow */}
      <div className="corolla-floor-shadow" aria-hidden="true" />
    </div>
  );
}
