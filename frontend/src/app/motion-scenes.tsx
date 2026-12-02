'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import Image from 'next/image';
import { caseProfiles } from './site-content';

const frames = [
  ['Historial de contactos', 'Próximos congresos', 'Datos del día'],
  ['Interpretar los datos', 'Preparar el correo', 'Revisión humana'],
  ['Contacto seleccionado', 'Borrador de correo', 'Ajustes del equipo'],
  ['Datos actualizados', 'Correo preparado', 'Decisión de envío'],
];

export function ProcessScene({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(0);
  useEffect(() => {
    const nodes = root.current?.querySelectorAll<HTMLElement>('.wis-home-process-step');
    if (!nodes) return;
    function update() {
      const threshold = window.innerHeight * .58;
      const seen = Array.from(nodes ?? []).filter(node => node.getBoundingClientRect().top < threshold);
      setStep(Math.max(0, seen.length - 1));
    }
    update();
    window.addEventListener('scroll', update, { passive:true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);
  return <div className="process-story" ref={root}>
    <figure className={'process-film frame-' + step}>
      <figcaption>Hotel Bristol <span>CRM de ventas</span></figcaption>
      <div className="film-rows" key={step}>{frames[step].map((label, i) => <div key={label}><i aria-hidden="true">{['↳','↳','✓'][i]}</i>{label}</div>)}</div>
      <div className="film-progress" aria-hidden="true">{frames.map((_,i) => <i key={i} data-active={step >= i} />)}</div>
    </figure>{children}
  </div>;
}

export function CaseReel({ selected, onSelect }: { selected: string; onSelect: (name: string) => void }) {
  const strip = useRef<HTMLDivElement>(null);
  const drag = useRef<{x:number; left:number; moved:boolean} | null>(null);
  useEffect(() => {
    const container = strip.current;
    const active = container?.querySelector<HTMLButtonElement>('[aria-pressed=true]');
    if (container && active) container.scrollLeft += active.getBoundingClientRect().left - container.getBoundingClientRect().left;
  }, [selected]);
  return <div className="case-picker">
    <div className="case-controls" aria-label="Cambiar de caso">{[-1, 1].map(direction => <button type="button" key={direction}
      aria-label={direction < 0 ? 'Caso anterior' : 'Caso siguiente'} onClick={() => {
        const current = caseProfiles.findIndex(item => item.name === selected);
        onSelect(caseProfiles[(current + direction + caseProfiles.length) % caseProfiles.length].name);
      }}>{direction < 0 ? '←' : '→'}</button>)}</div>
    <div ref={strip} className="case-strip" onPointerDown={event => {
      drag.current = event.pointerType === 'mouse' && event.button === 0 ? {x:event.clientX, left:event.currentTarget.scrollLeft, moved:false} : null;
    }} onPointerMove={event => {
      const start = drag.current;
      if (!start || !event.buttons) return;
      const distance = event.clientX - start.x;
      if (Math.abs(distance) > 5 && !start.moved) {
        start.moved = true;
        event.currentTarget.setPointerCapture(event.pointerId);
      }
      if (start.moved) event.currentTarget.scrollLeft = start.left - distance;
    }} onPointerCancel={() => {drag.current = null}} onClickCapture={event => {
      if (drag.current?.moved && event.detail) event.stopPropagation();
      drag.current = null;
    }}>
      {caseProfiles.map((item,index) => <button key={item.name} type="button" aria-label={item.name} aria-pressed={selected === item.name} onClick={() => onSelect(item.name)}>
        <small>{String(index + 1).padStart(2,'0')}</small>
        {item.logo ? <Image src={item.logo} alt="" width={136} height={68} draggable={false} /> : <strong>{item.name}</strong>}
      </button>)}
    </div>
  </div>;
}
