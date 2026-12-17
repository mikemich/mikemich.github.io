import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Each project is a Markdown file in src/content/projects.
// The frontmatter drives the homepage card; the body is the project breakdown page.
const projects = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projects' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      summary: z.string(),
      year: z.string().optional(),
      // Context shown on the card and CV, e.g. "Bachelor End Project" or "TU/e group project".
      context: z.string().optional(),
      tags: z.array(z.string()).default([]),
      // Key results, shown as a highlight strip on the project page and as bullets on the CV.
      highlights: z.array(z.string()).default([]),
      // What you personally did, shown as "My contribution" on the project page and CV. Matters most for team projects.
      role: z.string().optional(),
      // Featured projects get a large card on the homepage.
      featured: z.boolean().default(false),
      // The short list shown on the printable CV (/cv). Keep it to the few that matter most.
      cv: z.boolean().default(false),
      // Put images in src/assets/projects and reference them relatively, e.g. ../../assets/projects/foo.jpg
      cover: image().optional(),
      link: z.url().optional(),
      repo: z.url().optional(),
      // Path of a version that runs on this site, e.g. /tools/canview/. Lists it on the Tools page.
      live: z.string().optional(),
      // The version on this site is a cut-down demo (e.g. one prepared song instead of uploads): marked on its card.
      demo: z.boolean().default(false),
      // Set to list the project on the Tools page, under this group (e.g. "Security & networking").
      tool: z.string().optional(),
      // Lower numbers show first on the homepage.
      order: z.number().default(99),
      draft: z.boolean().default(false),
    }),
});

// Security writeups (CTF challenges, labs, research notes): one Markdown file each in src/content/writeups.
// Files starting with _ (like _template.md) are ignored.
const writeups = defineCollection({
  loader: glob({ pattern: '**/[^_]*.md', base: './src/content/writeups' }),
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    date: z.coerce.date(),
    // Where it's from, e.g. "TrojanCTF 2026", "Hack The Box" or "Research".
    event: z.string(),
    // e.g. Web, Crypto, Forensics, Reversing, Pwn, OSINT, AI, Network.
    category: z.string(),
    difficulty: z.enum(['Easy', 'Medium', 'Hard', 'Insane']).optional(),
    tags: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
  }),
});

export const collections = { projects, writeups };
