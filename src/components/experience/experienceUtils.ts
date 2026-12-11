export type ExperienceItem = {
  type: 'job' | 'school';
  title?: string;
  company?: string;
  location?: string;
  school?: string;
  degree?: string;
  gpa?: string;
  startDate: string;
  endDate: string | null;
  current: boolean;
  description: string;
};

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** Parse "YYYY-MM" or "YYYY-MM-DD" without touching time zones. */
export function parseYMD(date: string | null | undefined): { y: number; m: number; d: number } | null {
  if (!date) return null;
  const match = date.match(/^(\d{4})-(\d{2})(?:-(\d{2}))?/);
  if (!match) return null;
  return { y: Number(match[1]), m: Number(match[2]) - 1, d: match[3] ? Number(match[3]) : 1 };
}

/** Months since year 0, with the day as a fraction, so dates can be placed on an axis. */
export function toMonthValue(date: { y: number; m: number; d: number }): number {
  return date.y * 12 + date.m + (date.d - 1) / 31;
}

export function nowParts(now: Date) {
  return { y: now.getUTCFullYear(), m: now.getUTCMonth(), d: now.getUTCDate() };
}

export function isOngoing(item: ExperienceItem): boolean {
  return item.current || !item.endDate;
}

export type PreparedItem = ExperienceItem & {
  id: string;
  org: string;
  role: string;
  start: number;
  end: number;
  ongoing: boolean;
  rangeLabel: string;
  durationLabel: string;
};

function formatMonth(date: string): string {
  const p = parseYMD(date);
  return p ? `${MONTHS[p.m]} ${p.y}` : date;
}

function formatDuration(months: number): string {
  const total = Math.max(1, Math.round(months));
  const years = Math.floor(total / 12);
  const rest = total % 12;
  const parts: string[] = [];
  if (years) parts.push(`${years} yr${years > 1 ? 's' : ''}`);
  if (rest) parts.push(`${rest} mo${rest > 1 ? 's' : ''}`);
  return parts.join(' ');
}

function slug(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

/**
 * Clean, label and sort experiences: ongoing ones first, then by most recent
 * end date. Ties fall back to the most recent start date.
 */
export function prepareExperiences(items: ExperienceItem[], now: Date): PreparedItem[] {
  const today = toMonthValue(nowParts(now));

  const prepared = items
    .filter(item => item && parseYMD(item.startDate))
    .map((item, index) => {
      const startParts = parseYMD(item.startDate)!;
      const endParts = parseYMD(item.endDate);
      const ongoing = isOngoing(item);
      const start = toMonthValue(startParts);
      const end = ongoing ? today : endParts ? toMonthValue(endParts) : today;
      const org = (item.type === 'school' ? item.school : item.company)?.trim() || '';
      const role = (item.type === 'school' ? item.degree : item.title)?.trim() || '';

      return {
        ...item,
        id: `exp-${slug(org || role || 'item')}-${startParts.y}-${index}`,
        org,
        role,
        start,
        end,
        ongoing,
        rangeLabel: `${formatMonth(item.startDate)} – ${ongoing ? 'Present' : formatMonth(item.endDate!)}`,
        durationLabel: formatDuration(end - start),
      };
    });

  return prepared.sort((a, b) => {
    if (a.ongoing !== b.ongoing) return a.ongoing ? -1 : 1;
    if (b.end !== a.end) return b.end - a.end;
    return b.start - a.start;
  });
}

export type ParsedDescription =
  | { kind: 'bullets'; intro: string[]; items: string[] }
  | { kind: 'list'; label: string; items: string[] }
  | { kind: 'prose'; paragraphs: string[] };

const BULLET = /^\s*(?:[-•*–]|\d+[.)])\s+/;

/** Turn the free-text Strapi description into bullets, a labelled list or paragraphs. */
export function parseDescription(text: string | undefined | null): ParsedDescription {
  const lines = (text || '')
    .split(/\r?\n/)
    .map(line => line.trim())
    .filter(Boolean);

  if (lines.some(line => BULLET.test(line))) {
    const intro: string[] = [];
    const items: string[] = [];
    for (const line of lines) {
      if (BULLET.test(line)) items.push(line.replace(BULLET, ''));
      else if (items.length) items[items.length - 1] += ` ${line}`;
      else intro.push(line);
    }
    return { kind: 'bullets', intro, items };
  }

  // "Key courses: A, B, C" reads better as a set of chips than a sentence.
  if (lines.length === 1) {
    const match = lines[0].match(/^([^:.]{2,40}):\s*(.+)$/);
    if (match) {
      const items = match[2].split(/,\s*/).map(s => s.replace(/\.$/, '').trim()).filter(Boolean);
      if (items.length >= 3 && items.every(item => item.length <= 48)) {
        return { kind: 'list', label: match[1].trim(), items };
      }
    }
  }

  return { kind: 'prose', paragraphs: lines };
}

/**
 * Split text so the numbers that carry the impact (40%, 10,000+, 3 months,
 * billions) can be emphasised. Odd indices of the result are the matches.
 */
const METRIC = /(\d{1,3}(?:,\d{3})+\+?|\d+(?:\.\d+)?(?:%|\+)|\b\d+(?= (?!to\b|and\b|or\b|of\b|in\b|on\b|at\b)[a-z])|\b(?:dozens|hundreds|thousands|millions|billions)\b)/g;

export function splitMetrics(text: string): string[] {
  return text.split(METRIC);
}
