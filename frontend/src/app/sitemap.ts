import type { MetadataRoute } from 'next';
import { services, solutions, caseProfiles, resources, siteUrl } from './site-content';
import { casePath } from './discovery';

export default function sitemap(): MetadataRoute.Sitemap {
  return ['/', '/casos', '/soluciones', '/recursos',
    ...services.map(item => '/servicios/' + item.slug),
    ...solutions.map(item => '/soluciones/' + item.slug),
    ...resources.map(item => '/recursos/' + item.slug),
    ...caseProfiles.map(item => casePath(item.name)),
  ].map(path => ({ url: siteUrl + path }));
}
