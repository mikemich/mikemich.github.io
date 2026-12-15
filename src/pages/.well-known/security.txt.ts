import type { APIRoute } from 'astro';
import { profile } from '../../data/cv';

// RFC 9116 security.txt. The URLs come from `site` in astro.config.mjs, so they follow a domain change.
export const GET: APIRoute = ({ site }) => {
  const base = site ?? new URL('https://mikemich.github.io');
  const lines = [
    `Contact: mailto:${profile.email}`,
    `Expires: ${profile.securityTxt.expires}`,
    ...(profile.pgp.fingerprint ? [`Encryption: ${new URL(profile.pgp.file, base).href}`] : []),
    `Preferred-Languages: ${profile.securityTxt.languages}`,
    `Canonical: ${new URL('/.well-known/security.txt', base).href}`,
  ];
  return new Response(lines.join('\n') + '\n', { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
