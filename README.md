# cvweb

Personal website and CV for Michalis Michalopoulos: projects, tools, security writeups, photography and a
printable CV. Built with [Astro](https://astro.build) from the "Personal Website" Figma design.

Live at **https://michalopoulos.dev/**, hosted on Cloudflare (Workers static assets, configured in
`cloudflare.config.ts`). Every push to `main` builds and deploys the site automatically (Cloudflare Workers Builds,
connected to this repository; build logs are in the Cloudflare dashboard under the `cvweb` Worker). Every build also writes `_headers` (security headers, including a
Content-Security-Policy that allows the site's inline scripts by hash) and `_redirects`; see
`integrations/security-headers.mjs`. Don't use inline event handlers such as `onclick=""`: the policy blocks them.

GitHub Pages (`mikemich.github.io`) only serves `github-pages/`, which forwards old links to the same path on
michalopoulos.dev.

## Run it

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # build for Cloudflare
npm run deploy   # deploy by hand without pushing (cf deploy; needs `cf auth login`)
```

## Edit the content

| What | Where |
| --- | --- |
| Name, intro, email, GitHub/LinkedIn links, About page (bio, "Right now" list in `goals`, the short "Right now" line on the home page in `now`, experience, education, skills) | `src/data/cv.ts` |
| PGP key on the Contact page | public key in `public/pgp.asc`, fingerprint in `profile.pgp` in `src/data/cv.ts` |
| `/.well-known/security.txt` (renew `expires` every year) | `profile.securityTxt` in `src/data/cv.ts` |
| Linux kernel patches (Security page and CV) | `kernelPatches` in `src/data/cv.ts` |
| Projects (one Markdown file each; the body is the project's detail page) | `src/content/projects/*.md` |
| Tools page (`/tools`, switched off for now with `features.tools`; it redirects to `/projects` until switched back on): which projects appear and under which group | `tool:` in a project's frontmatter; group order and `features` in `src/data/cv.ts` |
| Security page (`/security`): intro, training platforms, CTF results (`ctf: true` on an award) | `src/data/cv.ts` |
| Security writeups (one Markdown file each, shown at `/security/<filename>`) | `src/content/writeups/*.md`, start from `_template.md` |
| Project cover images (without one, the card shows the project's first tag as a text cover) | `src/assets/projects/`, then set `cover:` in the project's frontmatter |
| Link preview picture for LinkedIn, WhatsApp and others (`public/og.png`) | run `node scripts/og-image.mjs` after changing your name or headline |
| Photos for the gallery (filename sets order and caption, e.g. `02-night-alley__maastricht.jpg` → "Night alley · Maastricht") | `src/assets/photos/` |
| Your photo (homepage intro + CV header) | save as `src/assets/profile.jpg`; delete it to hide |
| Colors, fonts, spacing | `src/styles/global.css` |

The printable CV at `/cv` is generated from the same data. Projects with `cv: true` appear on it
(keep it to a few), along with their first three `highlights`. `featured: true` puts a project in the cards at the top of `/projects`; the homepage shows the first three, followed by
security highlights (the CVE, the kernel patch count and the best CTF result). Open it and click **Download PDF** (or print to PDF).
Switch to **One page** (or open `/cv?mode=one-page`) for a single A4 page: top 3 projects, 2 bullets each.

To add a project, copy one of the existing files in `src/content/projects/`, rename it (the filename
becomes the URL), and edit the frontmatter. Set `draft: true` to hide one.

To add a writeup, copy `src/content/writeups/_template.md` to a new file without the leading `_`, fill it in
and remove `draft: true`. Only publish flags once the event is over and if the organisers allow it.

Keep notes to yourself as `# TODO …` comments in the frontmatter, not as `<!-- -->` comments in the body:
HTML comments end up in the published page source.
