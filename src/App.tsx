import {
  ArrowDown, ArrowDownRight, ArrowRight, ArrowUpRight, AudioLines, BookOpen, Braces, Clapperboard,
  Code2, Compass, Layers3, LocateFixed, MonitorSmartphone, Orbit, Palette, Sparkles,
  WandSparkles, Waves,
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { CSSProperties, PointerEvent } from 'react';
import { creativeServices, profile, services, whatsapp, worlds } from './config';
import type { Project, WorldId } from './config';
import { Brand, ChapterNavigation, Navigation } from './components/Navigation';
import { CinematicVideo, VideoDirector } from './components/Video';
import { Atmosphere, ScrollMotion, useMotionAllowed } from './components/Motion';
import { Gallery, ProjectDialog } from './components/Gallery';
import { Contact } from './components/Contact';
import { WhatsAppIcon } from './components/WhatsAppIcon';
import { useNearViewport } from './components/useNearViewport';

const styleAccent = (color: string): CSSProperties => ({ '--accent': color }) as CSSProperties;
const skillIcons = [Code2, Clapperboard, Palette, Sparkles, MonitorSmartphone, Layers3];
const toolIcons = [Braces, Sparkles, AudioLines, WandSparkles];

function Label({ children }: { children: string }) {
  return <p className="eyebrow"><i />{children}</p>;
}

function useCurrentWorld() {
  const [current, setCurrent] = useState<WorldId>('home');
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      let active: WorldId = 'home';
      for (const { id } of worlds) {
        const bounds = document.getElementById(id)?.getBoundingClientRect();
        if (bounds && bounds.top <= window.innerHeight * .36) active = id;
      }
      setCurrent(active);
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      document.documentElement.style.setProperty('--scroll-progress', scrollable > 0 ? String(window.scrollY / scrollable) : '0');
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    schedule();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, []);
  return current;
}

function Hero({ current }: { current: WorldId }) {
  const [intro, setIntro] = useState(false);
  const motion = useMotionAllowed();
  const finish = useCallback(() => {
    setIntro(false);
    try { sessionStorage.setItem('imran-cinematic-intro', 'played'); } catch { /* Storage is optional. */ }
  }, []);
  useEffect(() => {
    if (!motion || location.hash && location.hash !== '#home') return;
    try {
      if (sessionStorage.getItem('imran-cinematic-intro') === 'played') return;
      sessionStorage.setItem('imran-cinematic-intro', 'played');
    } catch { /* The intro still works without session storage. */ }
    setIntro(true);
    const timer = setTimeout(finish, 4900);
    return () => clearTimeout(timer);
  }, [finish, motion]);
  useEffect(() => {
    if (!motion && intro) finish();
  }, [finish, intro, motion]);

  function magnet(event: PointerEvent<HTMLAnchorElement>) {
    if (!motion || event.pointerType !== 'mouse') return;
    const button = event.currentTarget;
    const rect = button.getBoundingClientRect();
    button.style.setProperty('--magnet-x', `${(event.clientX - rect.x - rect.width / 2) * .09}px`);
    button.style.setProperty('--magnet-y', `${(event.clientY - rect.y - rect.height / 2) * .12}px`);
  }

  return <section id="home" className="hero" data-intro={intro} style={styleAccent(profile.theme.colors.ocean)} aria-labelledby="hero-title">
    <Atmosphere mode="ocean" />
    <div className="container hero-inner">
      <div className="hero-grid">
        <div className="hero-identity">
          <Label>{profile.concept}</Label>
          <h1 id="hero-title"><span>{profile.name.split(' ')[0]}</span><span>{profile.name.split(' ').slice(1).join(' ')}<b>.</b></span></h1>
          <p className="hero-role">{profile.title}</p>
        </div>
        <div className="hero-film">
          <div className="film-meta">
            <span><Waves size={16} /> The Underwater World</span>
            {intro ? <button type="button" onClick={finish}>Skip Intro <ArrowRight size={14} /></button>
              : <span className="film-status"><i /> World 01 / 06</span>}
          </div>
          <CinematicVideo world={worlds[0]} hero />
          <div className="film-corners" aria-hidden="true" />
          <div className="intro-mark" aria-hidden="true"><img src="/monogram.svg" width="49" height="49" alt="" /></div>
          <div className="intro-bubbles" aria-hidden="true"><i /><i /><i /><i /></div>
        </div>
        <div className="hero-actions">
          <p>{profile.intro}</p>
          <div className="action-row">
            <a className="button button--primary magnetic" href="#work" onPointerMove={magnet}
              onPointerLeave={(event) => {
                event.currentTarget.style.removeProperty('--magnet-x');
                event.currentTarget.style.removeProperty('--magnet-y');
              }}>Explore My Work <ArrowUpRight size={18} /></a>
            <a className="button button--secondary" href="#inquiry">Let’s Work Together</a>
          </div>
        </div>
      </div>
      <div className="hero-footer">
        <div className="worlds-heading"><Compass size={20} /><span>{profile.motto}</span></div>
        <ChapterNavigation current={current} />
        <a href="#about" className="round-button scroll-button" aria-label="Scroll to About"><ArrowDown size={19} /></a>
      </div>
    </div>
  </section>;
}

function About() {
  const { ref: portrait, near } = useNearViewport<HTMLElement>();
  return <section className="chapter chapter--moon" id="about" style={styleAccent(profile.theme.colors.moon)} aria-labelledby="about-title">
    <div className="chapter-glow" aria-hidden="true" />
    <div className="container about-layout">
      <div className="about-copy" data-reveal>
        <Label>{worlds[1].name}</Label>
        <h2 id="about-title">The person behind <em>the worlds.</em></h2>
        <p className="about-text">{profile.about}</p>
        <dl className="about-facts">
          <div><dt><LocateFixed size={16} /> Based in</dt><dd>{profile.location}</dd></div>
          <div><dt><Sparkles size={16} /> Career</dt><dd>{profile.career}</dd></div>
          <div><dt><BookOpen size={16} /> Education</dt><dd>{profile.education.current}</dd></div>
        </dl>
      </div>
      <div className="about-media">
        <figure className="portrait" ref={portrait} data-reveal>
          <picture>
            <source type="image/webp" srcSet={near ? profile.portrait.webp : undefined} />
            <img src={near ? profile.portrait.jpeg : undefined} width="990" height="1080" alt={profile.portrait.alt}
              loading="lazy" decoding="async" />
          </picture>
          <figcaption><span>{profile.name}</span><span>{profile.age} · Lahore</span></figcaption>
        </figure>
        <div className="about-scene" data-reveal>
          <div className="moon-orbit" data-parallax aria-hidden="true"><i className="butterfly butterfly--first" /><i className="butterfly butterfly--second" /></div>
          <CinematicVideo world={worlds[1]} />
        </div>
      </div>
    </div>
  </section>;
}

function Skills() {
  return <section className="chapter chapter--clouds" id="skills" style={styleAccent(profile.theme.colors.clouds)} aria-labelledby="skills-title">
    <div className="chapter-glow" aria-hidden="true" />
    <div className="container">
      <div className="chapter-heading chapter-heading--clouds" data-reveal>
        <div><Label>{worlds[2].name}</Label><h2 id="skills-title">Always <em>learning.</em><br />Always creating.</h2></div>
        <p>I’m building my skills across design, development and storytelling while pursuing {profile.education.current}.</p>
      </div>
      <div className="skills-layout">
        <div className="skills-scene" data-reveal>
          <CinematicVideo world={worlds[2]} />
          <div className="education">
            <BookOpen size={21} />
            <div><h3>Education</h3><p>{profile.education.completed} · Completed</p><p>{profile.education.current} · In progress</p></div>
          </div>
        </div>
        <div className="skill-stack" data-reveal>
          <h3>Creative skills</h3>
          <ul className="skill-grid">
            {profile.skills.map((skill, i) => {
              const Icon = skillIcons[i % skillIcons.length];
              return <li key={skill}><Icon size={19} aria-hidden="true" />{skill}</li>;
            })}
          </ul>
          <h3>Tools I work with</h3>
          <ul className="tool-grid">
            {profile.tools.map((tool, i) => {
              const Icon = toolIcons[i % toolIcons.length];
              return <li key={tool.name}><Icon size={18} aria-hidden="true" /><span>{tool.name}<small>{tool.use}</small></span></li>;
            })}
          </ul>
        </div>
      </div>
    </div>
  </section>;
}

function Services() {
  const [selected, setSelected] = useState<(typeof services)[number]>(services[0]);
  const inquiry = whatsapp(`Hi Imran, I’d like to discuss a project for ${selected.title.toLowerCase()}. Are you available to talk?`);
  return <section className="chapter chapter--developer" id="services" style={styleAccent(profile.theme.colors.developer)} aria-labelledby="services-title">
    <div className="chapter-glow" aria-hidden="true" />
    <div className="container">
      <div className="chapter-heading" data-reveal>
        <div><Label>{worlds[3].name}</Label><h2 id="services-title">Websites with <em>character.</em></h2></div>
        <p>{profile.tagline} Explore the kinds of sites I can help you create.</p>
      </div>
      <div className="developer-layout">
        <div className="service-column" data-reveal>
          <div className="service-list" role="group" aria-label="Website services">
            {services.map((service) => <button key={service.title} type="button"
              aria-pressed={selected.title === service.title} onClick={() => setSelected(service)}>
              <span>{service.title}</span><ArrowUpRight size={17} />
            </button>)}
          </div>
          <p className="service-description" aria-live="polite">{selected.description}</p>
          <a className="button button--primary" href={inquiry} target="_blank" rel="noreferrer"><WhatsAppIcon size={17} /> Discuss Your Project <ArrowUpRight size={17} /></a>
        </div>
        <div className="developer-media" data-reveal>
          <CinematicVideo world={worlds[3]} />
          <div className="browser-preview">
            <div className="browser-bar"><span className="browser-dots" aria-hidden="true"><i /><i /><i /></span> Illustrative mockup <MonitorSmartphone size={14} /></div>
            <div className="browser-content">
              <div><small>{selected.title}</small><strong>{selected.preview}</strong></div><Orbit size={51} strokeWidth={1} />
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>;
}

function Work({ onOpen }: { onOpen: (project: Project) => void }) {
  return <section className="chapter chapter--nostalgia" id="work" style={styleAccent(profile.theme.colors.nostalgia)} aria-labelledby="work-title">
    <div className="chapter-glow" aria-hidden="true" />
    <div className="container">
      <div className="work-heading" data-reveal>
        <div>
          <Label>{worlds[4].name}</Label>
          <h2 id="work-title">Selected <em>work.</em></h2>
          <p>Six personal, AI-assisted cinematic projects. Each short explores a different world through visual storytelling.</p>
        </div>
        <CinematicVideo world={worlds[4]} />
      </div>
      <Gallery onOpen={onOpen} />
    </div>
  </section>;
}

function Stars() {
  return <section className="chapter chapter--stars" id="contact" style={styleAccent(profile.theme.colors.stars)} aria-labelledby="stars-title">
    <Atmosphere mode="stars" />
    <div className="container">
      <div className="stars-intro">
        <div data-reveal>
          <Label>{worlds[5].name}</Label>
          <h2 id="stars-title">Ideas with room <em>to grow.</em></h2>
          <p>From AI-assisted short films to graphics and social content, I enjoy finding the right visual language for an idea.</p>
          <ul className="creative-services">
            {creativeServices.map((service) => <li key={service}><Sparkles size={14} aria-hidden="true" />{service}</li>)}
          </ul>
        </div>
        <div data-reveal><CinematicVideo world={worlds[5]} /></div>
      </div>
      <Contact />
    </div>
  </section>;
}

export function App() {
  const current = useCurrentWorld();
  const [project, setProject] = useState<Project | null>(null);
  const projectTrigger = useRef<HTMLElement | null>(null);
  const openProject = useCallback((selection: Project) => {
    projectTrigger.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setProject(selection);
  }, []);
  const closeProject = useCallback(() => {
    setProject(null);
    requestAnimationFrame(() => projectTrigger.current?.focus({ preventScroll: true }));
  }, []);

  return <VideoDirector suspended={Boolean(project)}>
    <a className="skip-link" href="#main">Skip to content</a>
    <Navigation current={current} />
    <main id="main">
      <Hero current={current} />
      <About />
      <Skills />
      <Services />
      <Work onOpen={openProject} />
      <Stars />
    </main>
    <footer className="site-footer">
      <div className="container footer-inner">
        <Brand />
        <span>{profile.motto}</span>
        <a href="#home" className="text-link">Back to top <ArrowDownRight size={16} className="back-icon" /></a>
      </div>
    </footer>
    {project && <ProjectDialog key={project.id} project={project} onClose={closeProject} />}
    <ScrollMotion />
  </VideoDirector>;
}
