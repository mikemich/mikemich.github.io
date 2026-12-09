// Small helpers shared by the Security page and the writeup pages.
import type { CollectionEntry } from 'astro:content';

export const formatDate = (date: Date) =>
  date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });

// "TrojanCTF 2026 · Web · Medium"
export const writeupMeta = ({ event, category, difficulty }: CollectionEntry<'writeups'>['data']) =>
  [event, category, difficulty].filter(Boolean).join(' · ');
