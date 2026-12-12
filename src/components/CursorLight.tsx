import { useEffect, useRef } from 'react';

const GLASS_SELECTOR = '.glass-panel, .glass-sidebar, .glass-topbar';

interface Follower {
  x: number;
  y: number;
  vx: number;
  vy: number;
  /** spring stiffness */
  k: number;
  /** damping */
  c: number;
}

const follower = (k: number, c: number): Follower => ({ x: -200, y: -200, vx: 0, vy: 0, k, c });

/**
 * GPU-composited pointer light: a soft halo, a luminous core and a lens ring
 * that trail the pointer on springs, a click burst, and local --glass-mx/--glass-my
 * coordinates on whichever glass surface is hovered so its sheen follows the cursor.
 *
 * Everything is imperative DOM + requestAnimationFrame (no React re-renders), and it
 * switches itself off on touch devices and for prefers-reduced-motion.
 */
export function CursorLight() {
  const rootRef = useRef<HTMLDivElement>(null);
  const haloRef = useRef<HTMLDivElement>(null);
  const coreRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const halo = haloRef.current;
    const core = coreRef.current;
    const ring = ringRef.current;
    if (!root || !halo || !core || !ring) return;

    const touchLike = window.matchMedia('(hover: none), (pointer: coarse)');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (touchLike.matches || reduced.matches) return;

    const target = { x: -200, y: -200 };
    const haloF = follower(46, 11); // slow, trailing
    const coreF = follower(130, 19);
    const ringF = follower(540, 39); // tight to the pointer

    let raf = 0;
    let last = 0;
    let primed = false;

    const step = (f: Follower, dt: number) => {
      f.vx += (f.k * (target.x - f.x) - f.c * f.vx) * dt;
      f.vy += (f.k * (target.y - f.y) - f.c * f.vy) * dt;
      f.x += f.vx * dt;
      f.y += f.vy * dt;
    };

    const settled = (f: Follower) =>
      Math.abs(target.x - f.x) < 0.1 &&
      Math.abs(target.y - f.y) < 0.1 &&
      Math.abs(f.vx) < 0.1 &&
      Math.abs(f.vy) < 0.1;

    const paint = () => {
      halo.style.transform = `translate3d(${haloF.x}px, ${haloF.y}px, 0)`;
      core.style.transform = `translate3d(${coreF.x}px, ${coreF.y}px, 0)`;
      ring.style.transform = `translate3d(${ringF.x}px, ${ringF.y}px, 0)`;
    };

    const frame = (now: number) => {
      const dt = Math.min(0.032, Math.max(0.001, (now - last) / 1000));
      last = now;
      step(haloF, dt);
      step(coreF, dt);
      step(ringF, dt);
      paint();
      if (settled(haloF) && settled(coreF) && settled(ringF)) {
        raf = 0;
        return;
      }
      raf = requestAnimationFrame(frame);
    };

    const wake = () => {
      if (raf) return;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };

    const lightSurfaces = (el: Element | null) => {
      let surface = el?.closest<HTMLElement>(GLASS_SELECTOR) ?? null;
      while (surface) {
        const rect = surface.getBoundingClientRect();
        surface.style.setProperty('--glass-mx', `${target.x - rect.left}px`);
        surface.style.setProperty('--glass-my', `${target.y - rect.top}px`);
        surface = surface.parentElement?.closest<HTMLElement>(GLASS_SELECTOR) ?? null;
      }
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      target.x = e.clientX;
      target.y = e.clientY;
      if (!primed) {
        // First sighting: snap into place so nothing sweeps in from the corner.
        primed = true;
        for (const f of [haloF, coreF, ringF]) {
          f.x = target.x;
          f.y = target.y;
        }
        paint();
        root.dataset.active = 'true';
      }
      lightSurfaces(e.target as Element | null);
      wake();
    };

    const burst = (x: number, y: number) => {
      const el = document.createElement('span');
      el.className = 'cursor-light__burst';
      el.style.left = `${x}px`;
      el.style.top = `${y}px`;
      root.appendChild(el);
      const remove = () => el.remove();
      el.addEventListener('animationend', remove, { once: true });
      window.setTimeout(remove, 600);
    };

    const onDown = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      root.dataset.down = 'true';
      burst(e.clientX, e.clientY);
    };
    const onUp = () => {
      root.dataset.down = 'false';
    };
    const onLeave = () => {
      root.dataset.active = 'false';
      primed = false;
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });
    window.addEventListener('pointercancel', onUp, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);
    window.addEventListener('blur', onLeave);

    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      document.documentElement.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('blur', onLeave);
    };
  }, []);

  return (
    <div ref={rootRef} className="cursor-light" data-active="false" data-down="false" aria-hidden="true">
      <div ref={haloRef} className="cursor-light__layer cursor-light__halo" />
      <div ref={coreRef} className="cursor-light__layer cursor-light__core">
        <i />
      </div>
      <div ref={ringRef} className="cursor-light__layer cursor-light__ring">
        <i />
      </div>
    </div>
  );
}
