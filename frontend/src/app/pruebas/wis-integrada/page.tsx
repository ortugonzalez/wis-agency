import type { Metadata } from 'next';
import HomeV2 from '../../home-v2';

export const metadata: Metadata = {
  title: 'WIS · Prueba de inicio y sala de casos',
  robots: { index: false, follow: false },
};

export default function IntegratedPreview() {
  return <HomeV2 integrated />;
}
