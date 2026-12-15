import { ArrowUpRight, Film, Maximize, Play, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { media, projectCategories, projects } from '../config';
import type { Category, Project } from '../config';
import { useMotionAllowed } from './Motion';
import { usePlayback } from './Video';

export function Gallery({ onOpen }: { onOpen: (project: Project) => void }) {
  const [category, setCategory] = useState<Category | 'All Projects'>('All Projects');
  const motion = useMotionAllowed();
  const shown = category === 'All Projects' ? projects : projects.filter((project) => project.category === category);
  return <>
    <div className="gallery-toolbar" data-reveal>
      <div className="filters" role="group" aria-label="Filter projects">
        {(['All Projects', ...projectCategories] as const).map((item) =>
          <button key={item} type="button" aria-pressed={category === item} onClick={() => setCategory(item)}>{item}</button>)}
      </div>
      <span className="result-count" aria-live="polite">{shown.length} {shown.length === 1 ? 'project' : 'projects'}</span>
    </div>
    {shown.length > 0 ? <div className="project-grid">
      {shown.map((project) => {
        const image = project.video ? media(project.video).poster : project.image;
        return <button className="project-card" type="button" key={project.id} onClick={() => onOpen(project)}
          onPointerMove={(event) => {
            if (!motion || event.pointerType !== 'mouse') return;
            const card = event.currentTarget;
            const bounds = (card.parentElement ?? card).getBoundingClientRect();
            const x = (event.clientX - bounds.left) / bounds.width - .5;
            const y = (event.clientY - bounds.top) / bounds.height - .5;
            card.style.setProperty('--rx', `${y * -5}deg`);
            card.style.setProperty('--ry', `${x * 6}deg`);
          }}
          onPointerLeave={(event) => {
            event.currentTarget.style.removeProperty('--rx');
            event.currentTarget.style.removeProperty('--ry');
          }}>
          <span className="project-image">
            {image && <img src={image} width="1920" height="1080" loading="lazy" decoding="async" alt="" />}
            <span className="project-play" aria-hidden="true">{project.video ? <Play size={15} /> : <ArrowUpRight size={15} />}</span>
          </span>
          <span className="project-label"><Film size={13} /> {project.category}</span>
          <span className="project-name">{project.title} <ArrowUpRight size={19} aria-hidden="true" /></span>
        </button>;
      })}
    </div> : <div className="empty-projects" role="status">
      <h3>{category} projects are coming.</h3>
      <p>Explore the cinematic projects currently available in the portfolio.</p>
      <button className="button button--secondary" type="button" onClick={() => setCategory('All Projects')}>View all projects <ArrowUpRight size={15} /></button>
    </div>}
  </>;
}

type FullscreenVideo = HTMLVideoElement & { webkitEnterFullscreen?: () => void };

export function ProjectDialog({ project, onClose }: { project: Project; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const video = useRef<FullscreenVideo>(null);
  const stage = useRef<HTMLDivElement>(null);
  const { mobile } = usePlayback();
  const [expanded, setExpanded] = useState(false);
  const [failed, setFailed] = useState(false);
  const files = project.video ? media(project.video) : null;
  useEffect(() => {
    const node = dialog.current;
    const player = video.current;
    node?.showModal();
    const pauseWhenHidden = () => { if (document.hidden) player?.pause(); };
    document.addEventListener('visibilitychange', pauseWhenHidden);
    return () => {
      document.removeEventListener('visibilitychange', pauseWhenHidden);
      player?.pause();
      node?.close();
    };
  }, []);

  async function fullscreen() {
    if (!video.current || !stage.current) return;
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else if (stage.current.requestFullscreen) {
        await stage.current.requestFullscreen();
      } else if (video.current.webkitEnterFullscreen) {
        video.current.webkitEnterFullscreen();
      } else {
        setExpanded((value) => !value);
      }
    } catch {
      setExpanded((value) => !value);
    }
  }

  return <dialog className={`project-dialog ${expanded ? 'project-dialog--expanded' : ''}`} ref={dialog}
    aria-labelledby="project-dialog-title" onClose={onClose}
    onClick={(event) => { if (event.currentTarget === event.target) onClose(); }}>
    <div className="project-dialog-inner">
      <div className="project-dialog-top">
        <div><p className="eyebrow">{project.category}</p><h2 id="project-dialog-title">{project.title}</h2></div>
        <button type="button" className="round-button" aria-label="Close project" onClick={onClose}><X size={21} /></button>
      </div>
      {files ? <>
        <div className="project-video" ref={stage}>
          <video ref={video} src={mobile ? files.mobile : files.desktop} poster={files.poster}
            controls playsInline muted preload="metadata" aria-label={project.title} onError={() => setFailed(true)}>
            {project.captions && <track kind="captions" label="English" srcLang="en" src={project.captions} />}
          </video>
        </div>
        {failed && <p role="status">The video could not be loaded. The poster is still available.</p>}
        <button type="button" className="button button--secondary fullscreen" onClick={() => void fullscreen()}>
          <Maximize size={16} /> {expanded ? 'Exit expanded view' : 'View fullscreen'}
        </button>
      </> : project.image && <img src={project.image} alt={project.title} />}
      <p className="project-dialog-description">{project.description}</p>
      {project.format && <p className="project-format">{project.format}</p>}
      {project.url && <a className="text-link" href={project.url} target="_blank" rel="noreferrer">View project <ArrowUpRight size={16} /></a>}
    </div>
  </dialog>;
}
