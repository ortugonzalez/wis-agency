'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, Pause, Play } from 'lucide-react';
import Image from 'next/image';
import { caseProfiles } from './site-content';
import './integrated-scenes.css';

const filmDir = '/pruebas/integrada';
const chapters = [
  ['Sitios y landings', 'Una página que abre la primera conversación.'],
  ['Asistentes', 'Un pedido de WhatsApp llega al equipo con los datos completos.'],
  ['Documentos', 'Los datos de cada archivo quedan listos para revisar.'],
  ['Integraciones', 'Los pedidos de dos tiendas se reúnen en un solo registro.'],
  ['Sistemas a medida', 'Un equipo ve sus clientes, tareas y próximos pasos en un mismo lugar.'],
] as const;
const secondsPerChapter = 4;

export function SolutionFilm() {
  const player = useRef<HTMLVideoElement>(null);
  const [chapter, setChapter] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const wantsPlay = useRef(true);

  useEffect(() => {
    const video = player.current;
    if (!video) return;
    // The media request can fail before React hydrates the page.
    if (video.error) { setFailed(true); return; }
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const element = video;
    let inView = true;
    function sync() {
      if (!document.hidden && inView && wantsPlay.current) void element.play().catch(() => {});
      else element.pause();
    }
    function preference() { wantsPlay.current = !motion.matches; sync(); }
    const observer = new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; sync(); });
    observer.observe(element);
    preference();
    document.addEventListener('visibilitychange', sync);
    motion.addEventListener('change', preference);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', sync);
      motion.removeEventListener('change', preference);
    };
  }, []);

  function seek(index: number) {
    setChapter(index);
    const video = player.current;
    if (video && !failed && video.readyState >= 1) video.currentTime = index * secondsPerChapter;
  }
  return <section id="inicio" className="solution-film">
    <div className="solution-film-copy">
      <h1>Ordenamos lo que hoy depende demasiado de una persona.</h1>
      <p>Desde una landing que recibe la primera consulta hasta un sistema a medida que organiza pedidos, tareas y cobros.</p>
      <a href="#soluciones">Explorar soluciones <ArrowUpRight size={16} /></a>
    </div>
    <figure className="solution-film-screen">
      <div className="solution-film-projection">
        {failed ? <Image unoptimized alt="" width={960} height={660} src={filmDir + '/plano-' + (chapter + 1) + '.webp'} /> :
          <video ref={player} loop muted playsInline preload="metadata" aria-label="Película ilustrada de las soluciones de WIS"
            poster={filmDir + '/plano-1.webp'} src={filmDir + '/alcance-wis.mp4'} onError={() => {setFailed(true); setPlaying(false);}}
            onTimeUpdate={e => setChapter(Math.min(chapters.length - 1, Math.floor(e.currentTarget.currentTime / secondsPerChapter)))}
            onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} />}
        {!failed && <button type="button" className="film-toggle" aria-label={playing ? 'Pausar película' : 'Reproducir película'} onClick={() => {
          const video = player.current;
          if (!video) return;
          wantsPlay.current = video.paused;
          if (video.paused) void video.play().catch(() => {}); else video.pause();
        }}>{playing ? <Pause size={18} /> : <Play size={18} />}</button>}
      </div>
      <figcaption><div className="film-cue"><span>{String(chapter+1).padStart(2,'0')} / 05</span><b>{chapters[chapter][0]}</b></div>
        <p>{chapters[chapter][1]}</p>
        <div className="film-timeline" aria-label="Escenas de la película">{chapters.map(([title],i) => <button key={title} type="button" aria-label={'Ver escena · ' + title} aria-pressed={chapter === i} onClick={() => seek(i)} />)}</div>
      </figcaption>
    </figure>
  </section>;
}

const caseNames = caseProfiles.map(item => item.name as string);
const rotationKey = 'wis.case-room.visits.v1';

function nextOpening() {
  let remaining: string[] = [];
  let last = '';
  try {
    const record = JSON.parse(localStorage.getItem(rotationKey) || '{}');
    if (Array.isArray(record.remaining)) remaining = Array.from(new Set<string>(record.remaining.filter((n: string) => caseNames.includes(n))));
    last = record.last;
  } catch { /* Storage is optional in private browsing. */ }
  if (!remaining.length) {
    remaining = [...caseNames];
    for (let i = remaining.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random()*(i+1));
      [remaining[i], remaining[j]] = [remaining[j], remaining[i]];
    }
    if (remaining.length > 1 && remaining[0] === last) [remaining[0],remaining[1]] = [remaining[1],remaining[0]];
  }
  const name = remaining.shift()!;
  try { localStorage.setItem(rotationKey, JSON.stringify({last:name, remaining})); } catch { /* The room works without storage. */ }
  return name;
}

const count = caseProfiles.length;
const angle = 360 / count;
const colors = ['#345753','#35485c','#3b5460','#283e4c','#534838','#51584d','#304f5d','#5d473a','#354c48'];

export function CaseRoom({selected,onSelect}: {selected:string; onSelect:(name:string)=>void}) {
  const index = caseNames.indexOf(selected);
  const view = useRef<HTMLDivElement>(null);
  const entered = useRef(false);
  const [ready,setReady] = useState(false);
  const [width,setWidth] = useState(0);
  const [drag,setDrag] = useState(0);
  const gesture = useRef<{x:number;y:number;id:number} | null>(null);
  const turn = useRef(0);
  useEffect(() => {
    if (entered.current) return;
    entered.current = true;
    onSelect(nextOpening());
    setReady(true);
  }, [onSelect]);
  useEffect(() => {
    if (!view.current) return;
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(view.current);
    return () => observer.disconnect();
  }, []);
  // Keep angles continuous when moving between the first and last exhibits.
  const current = ((turn.current % count) + count) % count;
  const delta = ((index - current + count + Math.floor(count/2)) % count) - Math.floor(count/2);
  const steps = turn.current + delta;
  useEffect(() => {turn.current = steps;}, [steps]);
  const panelWidth = width * (width < 600 ? .77 : .59);
  const radius = panelWidth / (2 * Math.tan(Math.PI/count));
  function go(direction:number) { onSelect(caseNames[(index + direction + count) % count]); }
  const css = {'--panel':panelWidth+'px','--radius':radius+'px','--yaw':(steps*angle+drag)+'deg'} as CSSProperties;

  return <div className="case-room">
    <div ref={view} className="room-viewport" data-ready={ready && width > 0} data-drag={!!drag} style={css}
      role="region" aria-label="Sala interactiva de casos. Usá las flechas para recorrerla." tabIndex={0}
      onKeyDown={e => {if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {e.preventDefault(); go(e.key === 'ArrowRight' ? 1 : -1);}}}
      onPointerDown={e => {if(e.button!==0 || !e.isPrimary) return; gesture.current={x:e.clientX,y:e.clientY,id:e.pointerId}; e.currentTarget.setPointerCapture(e.pointerId);}}
      onPointerMove={e => {const g=gesture.current; if(g?.id===e.pointerId) setDrag(Math.max(-angle, Math.min(angle,(g.x-e.clientX)/Math.max(1,panelWidth)*angle)));}}
      onPointerCancel={() => {gesture.current=null;setDrag(0);}}
      onPointerUp={e => {const g=gesture.current; gesture.current=null;setDrag(0); if(!g || g.id!==e.pointerId) return;
        const dx=g.x-e.clientX;
        if(Math.abs(dx)>32 && Math.abs(dx)>Math.abs(g.y-e.clientY)) go(Math.sign(dx));
      }}>
      <div className="room-camera" aria-hidden="true"><div className="room-walls">
        {caseProfiles.map((item,i)=><div className="room-wall" key={item.name} style={{'--angle':(-i*angle)+'deg','--wall':colors[i % colors.length]} as CSSProperties}>
          <div className="room-exhibit"><small>{String(i+1).padStart(2,'0')} / {String(count).padStart(2,'0')}</small>
            {item.logo ? <Image unoptimized width={295} height={165} alt="" draggable={false} src={item.logo} /> : <strong>{item.name}</strong>}</div>
          <div className="room-plaque">{item.label}</div>
        </div>)}
      </div></div>
    </div>
    <div className="room-controls"><span aria-live="polite">{selected}</span><div>
      <button type="button" onClick={()=>go(-1)} aria-label="Caso anterior"><ArrowLeft /></button>
      <button type="button" onClick={()=>go(1)} aria-label="Caso siguiente"><ArrowRight /></button>
    </div></div>
  </div>;
}
