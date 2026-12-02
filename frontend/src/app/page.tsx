import { pageMeta } from './discovery';
import HomeV2 from './home-v2';
export const metadata = pageMeta('Automatización de procesos y sistemas a medida en Argentina', 'WIS diseña sitios web, sistemas de gestión y asistentes para empresas de Argentina y LATAM. Conocé el proceso y los proyectos implementados.', '/');

export default function HomePage() {
  return <HomeV2 integrated />;
}
