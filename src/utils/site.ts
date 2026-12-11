// Site-wide constants shared by metadata, structured data, robots and sitemap.
// Safe to import from client components (no server-only dependencies).

export const SITE_URL = 'https://nathan.binarybridges.ca';
export const SITE_NAME = 'Nathan Campbell';
export const TWITTER_HANDLE = '@NRCsme';

// Stable ids so JSON-LD on any page can point at the same Person / WebSite.
export const PERSON_ID = `${SITE_URL}/#person`;
export const WEBSITE_ID = `${SITE_URL}/#website`;

export function absoluteUrl(path: string): string {
  return path === '/' ? SITE_URL : `${SITE_URL}${path}`;
}

// Search results show roughly 155-160 characters of a description; cut longer
// CMS text at a word boundary so it doesn't end mid-word.
export function truncateDescription(text: string, max = 160): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  const lastSpace = cut.lastIndexOf(' ');
  return `${(lastSpace > max * 0.6 ? cut.slice(0, lastSpace) : cut).replace(/[\s,.;:–-]+$/, '')}…`;
}
