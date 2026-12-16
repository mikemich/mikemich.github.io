// @ts-check
import { defineConfig } from 'astro/config';
import cloudflare from '@astrojs/cloudflare';
import securityHeaders from './integrations/security-headers.mjs';

// https://docs.astro.build/en/reference/configuration-reference/
export default defineConfig({
  site: 'https://michalopoulos.dev',
  devToolbar: { enabled: false },
  // Hosted on Cloudflare. Every page is prerendered at build time, so the site is just static files:
  // no sessions (no KV store) and images resized during the build (no Cloudflare Images).
  adapter: cloudflare({ imageService: 'compile' }),
  session: false,
  integrations: [
    securityHeaders({
      redirects: [
        ['/tools', '/projects'],
        ['/tools/', '/projects'],
      ],
    }),
  ],
});
