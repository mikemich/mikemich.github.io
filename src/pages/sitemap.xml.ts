import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { features } from '../data/cv';

// A small hand-written sitemap, so search engines find every project page.
export const GET: APIRoute = async ({ site }) => {
  const projects = await getCollection('projects', ({ data }) => !data.draft);
  // Tools that run on this site (canview, carchkr, riffwise), from `live:` in their frontmatter.
  const live = features.tools ? projects.flatMap((p) => (p.data.live ? [p.data.live] : [])) : [];
  const writeups = await getCollection('writeups', ({ data }) => !data.draft);
  // Trailing slashes match how the built directories are served (and the canonical links).
  const paths = [
    '/',
    '/projects/',
    '/cv/',
    ...(features.tools ? ['/tools/'] : []),
    ...live,
    '/security/',
    '/about/',
    '/photography/',
    '/contact/',
    ...projects.map((p) => `/projects/${p.id}/`),
    ...writeups.map((w) => `/security/${w.id}/`),
  ];
  const urls = paths.map((p) => `  <url><loc>${new URL(p, site).href}</loc></url>`).join('\n');

  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
    { headers: { 'Content-Type': 'application/xml' } },
  );
};
