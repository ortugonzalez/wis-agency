'use client';

import { useEffect, useRef, type CSSProperties } from 'react';

// Position, size, fall duration and phase. Negative delays populate the first frame.
const paperSlips = [
  [6, 24, 7, -2], [17, 34, 9, -6], [34, 18, 6, -4],
  [52, 26, 8, -1], [66, 19, 6, -3], [82, 32, 9, -4], [94, 23, 7, -6],
] as const;

export function HeroFilm() {
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const element = stage.current;
    if (!element) return;
    const films = element.querySelectorAll('video');
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let visible = false;
    function sync() {
      const active = !motion.matches && visible && !document.hidden;
      element?.style.setProperty('--fall-state', active ? 'running' : 'paused');
      films.forEach(film => {
        if (active) void film.play().catch(() => {});
        else film.pause();
      });
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    observer.observe(element);
    document.addEventListener('visibilitychange', sync);
    motion.addEventListener('change', sync);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', sync);
      motion.removeEventListener('change', sync);
    };
  }, []);

  useEffect(() => {
    const layer = canvas.current;
    const hero = layer?.closest('section');
    const ctx = layer?.getContext('2d');
    if (!layer || !hero || !ctx) return;
    const interaction = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
    const trail: { x: number; y: number; t: number }[] = [];
    let frame = 0;
    const life = 640;

    function resize() {
      const scale = Math.min(window.devicePixelRatio || 1, 1.5);
      layer!.width = Math.round(hero!.clientWidth * scale);
      layer!.height = Math.round(hero!.clientHeight * scale);
      ctx!.setTransform(scale, 0, 0, scale, 0, 0);
    }
    function draw(now: number) {
      frame = 0;
      ctx!.clearRect(0, 0, hero!.clientWidth, hero!.clientHeight);
      while (trail.length && now - trail[0].t >= life) trail.shift();
      if (!trail.length) return;
      ctx!.globalCompositeOperation = 'lighter';
      for (const point of trail) {
        const age = Math.max(0, (now - point.t) / life);
        const radius = 35 + 62 * age;
        const glow = ctx!.createRadialGradient(point.x, point.y, 0, point.x, point.y, radius);
        glow.addColorStop(0, 'rgba(236,184,97,' + (.14 * (1-age)**2) + ')');
        glow.addColorStop(.48, 'rgba(169,115,63,' + (.065 * (1-age)) + ')');
        glow.addColorStop(1, 'rgba(169,115,63,0)');
        ctx!.fillStyle = glow;
        ctx!.fillRect(point.x-radius, point.y-radius, 2*radius, 2*radius);
      }
      frame = requestAnimationFrame(draw);
    }
    function move(e: PointerEvent) {
      if (e.pointerType !== 'mouse') return;
      const rect = hero!.getBoundingClientRect();
      const now = performance.now();
      const point = { x: e.clientX - rect.left, y: e.clientY - rect.top, t: now };
      const last = trail[trail.length-1];
      if (last && now-last.t<10 && Math.hypot(point.x-last.x,point.y-last.y)<8) return;
      trail.push(point);
      if (trail.length > 35) trail.shift();
      if (!frame) frame=requestAnimationFrame(draw);
    }
    const observer = new ResizeObserver(resize);
    function stop() {
      hero!.removeEventListener('pointermove', move);
      observer.disconnect();
      cancelAnimationFrame(frame);
      frame = 0;
      trail.length = 0;
      ctx!.clearRect(0, 0, hero!.clientWidth, hero!.clientHeight);
    }
    function sync() {
      stop();
      if (!interaction.matches) return;
      resize();
      observer.observe(hero!);
      hero!.addEventListener('pointermove', move, { passive: true });
    }
    sync();
    interaction.addEventListener('change', sync);
    return () => { interaction.removeEventListener('change', sync); stop(); };
  }, []);

  return <div id="agency-film" ref={stage} aria-hidden="true">
    <video muted playsInline loop disablePictureInPicture disableRemotePlayback
      tabIndex={-1} preload="none" poster="/wis-loop-poster.webp" src="/wis-loop.mp4" />
    <div className="agency-solutions-film">
      <video muted playsInline loop disablePictureInPicture disableRemotePlayback
        tabIndex={-1} preload="none" poster="/pruebas/integrada/plano-1.webp" src="/wis-soluciones-loop.mp4" />
    </div>
    <div className="agency-falling-documents">
      {paperSlips.map(([left, size, duration, delay]) => (
        <i key={left} style={{left: left + '%', width: size + 'px', '--duration': duration + 's', '--delay': delay + 's'} as CSSProperties} />
      ))}
    </div>
    <canvas ref={canvas} className="agency-cursor-light" />
  </div>;
}
