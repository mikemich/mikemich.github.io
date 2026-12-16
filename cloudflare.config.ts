import { bindings, defineConfig } from 'cf/config';
import * as entrypoint from '@astrojs/cloudflare/entrypoints/server' with { type: 'cf-worker' };

export default defineConfig({
	worker: {
		name: "cvweb",
		compatibilityDate: "2026-12-08",
		compatibilityFlags: ['global_fetch_strictly_public'],
		entrypoint,
		env: {
			ASSETS: bindings.assets(),
		},
		// Unknown URLs get the site's own 404 page, with a real 404 status.
		assets: {
			notFoundHandling: '404-page',
		},
		observability: {
			enabled: true,
		},
	},
});
