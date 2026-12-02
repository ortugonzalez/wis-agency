import type { Metadata } from 'next';
import { siteUrl } from './site-content';

export function casePath(name: string) {
  return '/casos/' + name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-');
}

export function pageMeta(title: string, description: string, path: string, type: 'website' | 'article' = 'website'): Metadata {
  const url = siteUrl + path;
  const socialTitle = title + ' | WIS Agency';
  const image = '/social/' + (path === '/' ? 'inicio' : path.slice(1).split('/').join('--')) + '.png';
  return {
    title, description, alternates: { canonical: url },
    openGraph: { title: socialTitle, description, url, type, siteName: 'WIS Agency', locale: 'es_AR', images: [image] },
    twitter: { card: 'summary_large_image', title: socialTitle, description, images: [image] },
  };
}

export const serviceExamples = {
  'agentes-ia-para-atencion': ['DUGAS', 'QUALITYHARD'],
  'automatizacion-comercial': ['Hotel Bristol', 'Administración Pacífico'],
  'automatizacion-de-procesos': ['IMEPHO', 'Administración Bruno', 'Doña Francisca'],
  'integracion-de-sistemas': ['Metzeler Joyas', 'Movimientos Indumec'],
} as const;
