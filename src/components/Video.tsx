import { Pause, Play } from 'lucide-react';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { heroPosters, media } from '../config';
import { useNearViewport } from './useNearViewport';
import type { World } from '../config';

type Network = EventTarget & { saveData?: boolean; effectiveType?: string };
const network = () => (navigator as Navigator & { connection?: Network }).connection;

type Playback = {
  active: string | null;
  mobile: boolean;
  register: (key: string, element: HTMLElement) => () => void;
  toggle: (key: string) => void;
  stop: (key: string) => void;
};

const VideoContext = createContext<Playback | null>(null);

export function VideoDirector({ suspended, children }: { suspended: boolean; children: ReactNode }) {
  const [active, setActive] = useState<string | null>(null);
  const [mobile, setMobile] = useState(false);
  const targets = useRef(new Map<HTMLElement, { key: string; visible: boolean; ratio: number }>());
  const observer = useRef<IntersectionObserver | null>(null);
  const paused = useRef(new Set<string>());
  const manual = useRef<string | null>(null);
  const allowAutoplay = useRef(false);

  const select = useCallback(() => {
    const inView = [...targets.current.entries()].filter(([, target]) => target.visible);
    if (manual.current && !inView.some(([, target]) => target.key === manual.current)) {
      manual.current = null;
    }
    if (document.hidden) return setActive(null);
    if (manual.current) return setActive(manual.current);
    if (!allowAutoplay.current) return setActive(null);
    const eligible = inView.filter(([, target]) => target.ratio >= 0.43 && !paused.current.has(target.key));
    const distance = (element: HTMLElement) => {
      const rect = element.getBoundingClientRect();
      return Math.abs(rect.top + rect.height / 2 - window.innerHeight * 0.47);
    };
    eligible.sort(([a], [b]) => distance(a) - distance(b));
    setActive(eligible[0]?.[1].key ?? null);
  }, []);

  useEffect(() => {
    const compact = matchMedia('(max-width: 767px), (pointer: coarse)');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const connection = network();
    const update = () => {
      setMobile(compact.matches || Boolean(connection?.saveData) || /(^|-)2g$|^3g$/.test(connection?.effectiveType ?? ''));
      allowAutoplay.current = !reduced.matches && !connection?.saveData &&
        !/(^|-)2g$|^3g$/.test(connection?.effectiveType ?? '');
      select();
    };
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        for (const entry of entries) {
          const target = targets.current.get(entry.target as HTMLElement);
          if (!target) continue;
          target.visible = entry.isIntersecting && entry.intersectionRatio > 0.03;
          target.ratio = entry.intersectionRatio;
        }
        select();
      }, { threshold: [0, 0.04, 0.25, 0.43, 0.55, 0.75, 1] });
      observer.current = io;
      targets.current.forEach((_, element) => io.observe(element));
    } else {
      targets.current.forEach((target) => { target.visible = true; });
    }
    update();
    compact.addEventListener('change', update);
    reduced.addEventListener('change', update);
    connection?.addEventListener('change', update);
    document.addEventListener('visibilitychange', select);
    return () => {
      observer.current?.disconnect();
      observer.current = null;
      compact.removeEventListener('change', update);
      reduced.removeEventListener('change', update);
      connection?.removeEventListener('change', update);
      document.removeEventListener('visibilitychange', select);
    };
  }, [select]);

  const register = useCallback((key: string, element: HTMLElement) => {
    targets.current.set(element, { key, visible: false, ratio: 0 });
    observer.current?.observe(element);
    return () => {
      observer.current?.unobserve(element);
      targets.current.delete(element);
    };
  }, []);

  const stop = useCallback((key: string) => {
    paused.current.add(key);
    if (manual.current === key) manual.current = null;
    select();
  }, [select]);

  const toggle = useCallback((key: string) => {
    paused.current.delete(key);
    manual.current = key;
    setActive(key);
  }, []);

  const value = useMemo(() => ({ active: suspended ? null : active, mobile, register, toggle, stop }),
    [active, mobile, register, stop, suspended, toggle]);
  return <VideoContext.Provider value={value}>{children}</VideoContext.Provider>;
}

export function usePlayback() {
  const context = useContext(VideoContext);
  if (!context) throw new Error('VideoDirector is required for portfolio media.');
  return context;
}

export function CinematicVideo({ world, hero = false }: { world: World; hero?: boolean }) {
  const { active, mobile, register, toggle, stop } = usePlayback();
  const { ref: frame, near } = useNearViewport<HTMLDivElement>(hero);
  const player = useRef<HTMLVideoElement>(null);
  const poster = useRef<HTMLImageElement>(null);
  const [posterReady, setPosterReady] = useState(!hero);
  const [requested, setRequested] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const files = media(world.file);
  const enabled = active === world.id && (posterReady || requested);
  const source = mobile ? files.mobile : files.desktop;

  useEffect(() => {
    if (poster.current?.complete && poster.current.currentSrc) setPosterReady(true);
    if (frame.current) return register(world.id, frame.current);
  }, [frame, register, world.id]);

  useEffect(() => {
    const video = player.current;
    if (!video) return;
    let current = true;
    if (enabled) {
      video.play().catch(() => {
        if (current) {
          setPlaying(false);
          stop(world.id);
        }
      });
    } else {
      video.pause();
      if (video.currentSrc) video.load();
    }
    return () => {
      current = false;
      video.pause();
    };
  }, [enabled, source, stop, world.id]);

  function activate() {
    if (playing && enabled) {
      stop(world.id);
      return;
    }
    setFailed(false);
    setRequested(true);
    const video = player.current;
    if (video) {
      if (video.getAttribute('src') !== source) video.setAttribute('src', source);
      video.muted = true;
      void video.play().catch(() => {});
    }
    toggle(world.id);
  }

  return (
    <figure className={`scene-media ${hero ? 'scene-media--hero' : ''}`}>
      <div className="scene-frame" ref={frame} data-playing={enabled && playing}>
        <picture>
          {hero && <>
            <source media="(max-width: 767px)" type="image/webp" srcSet={heroPosters.mobile} />
            <source type="image/webp" srcSet={heroPosters.desktop} />
          </>}
          <img ref={poster} className="scene-poster" src={near ? files.poster : undefined}
            onLoad={() => setPosterReady(true)} onError={() => setPosterReady(true)} alt={`Imran Sabir in ${world.name}`}
            width="1920" height="1080" loading={hero ? 'eager' : 'lazy'} fetchPriority={hero ? 'high' : 'low'} decoding="async" />
        </picture>
        <video ref={player} src={enabled ? source : undefined} muted playsInline loop preload="none"
          aria-hidden="true" onPlaying={() => { setFailed(false); setPlaying(true); }} onPause={() => setPlaying(false)}
          onError={() => { if (enabled) { setFailed(true); stop(world.id); } }} />
        <div className="scene-controls">
          <button type="button" className="round-button scene-play" onClick={activate}
            aria-label={enabled && playing ? `Pause ${world.name}` : `Play ${world.name}`}>
            {enabled && playing ? <Pause size={17} /> : <Play size={17} />}
          </button>
        </div>
      </div>
      <figcaption className="scene-caption">
        <span><i aria-hidden="true" />{hero ? 'Muted preview' : world.name}</span>
        <span>{failed ? 'Video unavailable · retry' : 'Cinematic short'}</span>
      </figcaption>
    </figure>
  );
}
