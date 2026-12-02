import { notFound } from 'next/navigation';
import Image from 'next/image';
import { caseProfiles, siteUrl } from '../../site-content';
import { casePath, pageMeta } from '../../discovery';
import '../cases-page.css';

const projects = caseProfiles.map(item => ({ ...item, path: casePath(item.name) }));
export const generateStaticParams = () => projects.map(item => ({ slug: item.path.split('/')[2] }));
function project(slug: string) {
  return projects.find(item => item.path === '/casos/' + slug) ?? notFound();
}
export function generateMetadata({ params }: { params: { slug: string } }) {
  const item = project(params.slug);
  return pageMeta(item.label + ' para ' + item.name, item.summary, item.path, 'article');
}
export default function ProjectPage({ params }: { params: { slug: string } }) {
  const item = project(params.slug);
  const title = item.label + ' para ' + item.name;
  const url = siteUrl + item.path;
  const trail = [['Inicio', '/'], ['Casos', '/casos'], [item.name, item.path]];
  const graph = [
    { '@type': 'Article', headline: title, description: item.summary, mainEntityOfPage: url, author: { '@id': siteUrl + '/#organization' } },
    { '@type': 'BreadcrumbList', itemListElement: trail.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: siteUrl + path })) },
  ];
  return <main className="case-portfolio-page">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ '@context':'https://schema.org', '@graph':graph }) }} />
    <nav aria-label="Ruta de navegación" className="case-portfolio-nav"><a href="/">WIS</a><a href="/casos">Todos los casos</a></nav>
    <article className="case-portfolio-hero">
      {item.logo && <Image src={item.logo} alt={item.name} width={180} height={64} style={{objectFit:'contain',maxHeight:80}} />}
      <h1>{title}</h1><p>{item.summary}</p>
      <h2>¿Cómo trabajaba el equipo?</h2><p>{item.before}</p>
      <h2>¿Qué implementó WIS?</h2><p>{item.after}</p>
      <table className="case-portfolio-comparisons"><thead><tr><th scope="col">Antes</th><th scope="col">Después</th></tr></thead>
        <tbody>{item.comparisons.map(row => <tr key={row.label}><td><span>{row.label}</span><p>{row.before}</p></td><td><span>{row.label}</span><p>{row.after}</p></td></tr>)}</tbody>
      </table>
    </article>
    <footer className="case-portfolio-cta">{item.solutionSlug && <a href={'/soluciones/' + item.solutionSlug}>Explorar la solución</a>} <a href="https://wa.me/5491130035679">Conversemos sobre tu situación</a></footer>
  </main>;
}
