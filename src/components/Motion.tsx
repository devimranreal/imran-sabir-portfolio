import { lazy, Suspense, useEffect, useRef, useState } from 'react';

const Scene = lazy(() => import('./ThreeScene'));

export function useMotionAllowed() {
  const [allowed, setAllowed] = useState(false);
  useEffect(() => {
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const connection = (navigator as Navigator & { connection?: EventTarget & { saveData?: boolean; effectiveType?: string } }).connection;
    const update = () => setAllowed(!motion.matches && !connection?.saveData &&
      !/(^|-)2g$|^3g$/.test(connection?.effectiveType ?? ''));
    update();
    motion.addEventListener('change', update);
    connection?.addEventListener('change', update);
    return () => {
      motion.removeEventListener('change', update);
      connection?.removeEventListener('change', update);
    };
  }, []);
  return allowed;
}

export function Atmosphere({ mode }: { mode: 'ocean' | 'stars' }) {
  const allowed = useMotionAllowed();
  const area = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [started, setStarted] = useState(false);
  const [foreground, setForeground] = useState(true);

  useEffect(() => {
    if (!allowed || !area.current || !('IntersectionObserver' in window)) return;
    let cancel = () => {};
    const updatePage = () => setForeground(!document.hidden);
    const observer = new IntersectionObserver(([entry]) => {
      setVisible(entry.isIntersecting);
      cancel();
      if (!entry.isIntersecting || started) return;
      const start = () => {
        try {
          const probe = document.createElement('canvas');
          const gl = probe.getContext('webgl2');
          if (gl) {
            gl.getExtension('WEBGL_lose_context')?.loseContext();
            setStarted(true);
          }
        } catch {
          // The CSS atmosphere remains visible on devices without WebGL.
        }
      };
      const compact = matchMedia('(max-width: 767px), (pointer: coarse)').matches;
      const delay = setTimeout(() => {
        if ('requestIdleCallback' in window) {
          const task = window.requestIdleCallback(start, { timeout: 1200 });
          cancel = () => window.cancelIdleCallback(task);
        } else {
          start();
        }
      }, compact ? 4200 : 550);
      cancel = () => clearTimeout(delay);
    }, { rootMargin: '160px' });
    observer.observe(area.current);
    document.addEventListener('visibilitychange', updatePage);
    return () => {
      cancel();
      observer.disconnect();
      document.removeEventListener('visibilitychange', updatePage);
    };
  }, [allowed, started]);

  return <div ref={area} className={`atmosphere atmosphere--${mode}`} aria-hidden="true">
    {allowed && started && <Suspense fallback={null}>
      <Scene mode={mode} running={visible && foreground} />
    </Suspense>}
  </div>;
}

export function ScrollMotion() {
  const allowed = useMotionAllowed();
  useEffect(() => {
    if (!allowed) return;
    let off: (() => void) | undefined;
    let cancelled = false;
    const start = () => void Promise.all([import('gsap'), import('gsap/ScrollTrigger')])
      .then(([{ gsap }, { ScrollTrigger }]) => {
        if (cancelled) return;
        gsap.registerPlugin(ScrollTrigger);
        const match = gsap.matchMedia();
        match.add('(prefers-reduced-motion: no-preference)', () => {
          for (const [i, section] of Array.from(document.querySelectorAll<HTMLElement>('.chapter')).entries()) {
            const items = section.querySelectorAll('[data-reveal]');
            const transition = [
              { y: 24, opacity: 0.72 }, { y: 36, opacity: 0.66 },
              { x: -18, opacity: 0.75 }, { y: 22, opacity: 0.62 },
              { y: 34, opacity: 0.68 },
            ][i % 5];
            gsap.from(items, {
              ...transition, duration: 0.82, stagger: 0.09, ease: 'power2.out',
              scrollTrigger: { trigger: section, start: 'top 88%', once: true },
            });
            const parallax = section.querySelector('[data-parallax]');
            if (parallax && matchMedia('(min-width: 900px) and (pointer: fine)').matches) {
              gsap.to(parallax, {
                y: 24, ease: 'none',
                scrollTrigger: { trigger: section, start: 'top bottom', end: 'bottom top', scrub: 0.6 },
              });
            }
          }
        });
        off = () => match.revert();
      }).catch(() => {});
    if (window.scrollY >= 80) start();
    else window.addEventListener('scroll', start, { once: true, passive: true });
    return () => {
      cancelled = true;
      window.removeEventListener('scroll', start);
      off?.();
    };
  }, [allowed]);

  return null;
}
