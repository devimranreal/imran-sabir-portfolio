import { ArrowUpRight, Menu, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { profile, worlds } from '../config';
import type { WorldId } from '../config';

export function Brand() {
  return <a className="brand" href="#home" aria-label="Imran Sabir, home">
    <img src="/monogram.svg" width="36" height="36" alt="" />
    <span>{profile.name}</span>
  </a>;
}

export function Navigation({ current }: { current: WorldId }) {
  const [open, setOpen] = useState(false);
  const drawer = useRef<HTMLDialogElement>(null);
  const closeDrawer = () => drawer.current?.close();
  function openDrawer() {
    drawer.current?.showModal();
    setOpen(true);
  }
  useEffect(() => {
    const desktop = matchMedia('(min-width: 800px)');
    const closeOnDesktop = () => { if (desktop.matches) drawer.current?.close(); };
    desktop.addEventListener('change', closeOnDesktop);
    return () => desktop.removeEventListener('change', closeOnDesktop);
  }, []);

  return <header className="site-header">
    <div className="container nav-inner">
      <Brand />
      <nav className="desktop-nav" aria-label="Main navigation">
        {worlds.slice(1, 5).map((world) => <a key={world.id}
          href={`#${world.id}`} aria-current={current === world.id ? 'location' : undefined}>{world.chapter}</a>)}
      </nav>
      <a className="button button--nav" href="#inquiry">Let’s Talk <ArrowUpRight size={15} /></a>
      <button className="round-button menu-toggle" type="button" onClick={openDrawer}
        aria-expanded={open} aria-controls="navigation-drawer" aria-label="Open navigation">
        <Menu size={22} />
      </button>
    </div>
    <dialog ref={drawer} id="navigation-drawer" className="navigation-drawer" aria-label="Navigation"
      onClose={() => setOpen(false)} onClick={(event) => { if (event.target === event.currentTarget) closeDrawer(); }}>
      <div className="drawer-inner">
        <div className="drawer-top">
          <div onClick={closeDrawer}><Brand /></div>
          <button className="round-button" type="button" onClick={closeDrawer} aria-label="Close navigation">
            <X size={22} />
          </button>
        </div>
        <nav aria-label="Mobile navigation">
          {worlds.map((world, i) => <a key={world.id} href={`#${world.id}`} onClick={closeDrawer}
            aria-current={current === world.id ? 'location' : undefined}>
            <span className="drawer-index">{String(i + 1).padStart(2, '0')}</span>{world.chapter}<ArrowUpRight size={19} />
          </a>)}
        </nav>
        <a className="button button--primary" href="#inquiry" onClick={closeDrawer}>Let’s Work Together <ArrowUpRight size={17} /></a>
      </div>
    </dialog>
  </header>;
}

export function ChapterNavigation({ current }: { current: WorldId }) {
  return <nav className="chapter-nav" aria-label="Explore the six worlds">
    {worlds.map((world, index) => <a href={`#${world.id}`} key={world.id}
      aria-current={current === world.id ? 'location' : undefined}>
      <span className="chapter-num">{String(index + 1).padStart(2, '0')}</span>
      <span className="chapter-name">{world.short}</span>
    </a>)}
  </nav>;
}
