'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import Image from 'next/image';
import { caseProfiles } from './site-content';
import './integrated-scenes.css';

export function AgencyIntro() {
  const player = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const video = player.current;
    if (!video) return;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    function syncPlayback() {
      if (motion.matches) video?.pause();
      else void video?.play().catch(() => { /* Native controls remain available. */ });
    }
    syncPlayback();
    motion.addEventListener('change', syncPlayback);
    return () => motion.removeEventListener('change', syncPlayback);
  }, []);
  return <section id="inicio" className="agency-intro" aria-labelledby="agency-headline">
    <div className="wis-home-container agency-intro-layout">
      <div>
      <h1 id="agency-headline">
        <span>Sitios web y sistemas a medida.</span>{' '}
        <span>Automatización de procesos.</span>
      </h1>
      <div className="agency-actions">
        <a href="#proceso">Cómo trabajamos <ArrowUpRight size={15} aria-hidden="true" /></a>
      </div>
      </div>
      <video ref={player} id="agency-film" controls muted playsInline loop preload="auto" width={960} height={660}
        aria-label="Ejemplos de sitios web, asistentes y sistemas de WIS"
        poster="/pruebas/integrada/plano-1.webp" src="/pruebas/integrada/alcance-wis.mp4" />
    </div>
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
