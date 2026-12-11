import { PreparedItem, nowParts, toMonthValue } from './experienceUtils';

interface CareerOverviewProps {
  items: PreparedItem[];
  now: Date;
}

/**
 * A span chart of every role on one year axis, so overlaps and gaps are
 * visible before reading the details. Each row links to its entry below.
 */
export default function CareerOverview({ items, now }: CareerOverviewProps) {
  if (items.length === 0) return null;

  const today = nowParts(now);
  const firstYear = Math.min(...items.map(item => Math.floor(item.start / 12)));
  const lastYear = today.y + 1; // axis runs to the end of the current year
  const axisStart = firstYear * 12;
  const axisSpan = (lastYear - firstYear) * 12;
  const years = Array.from({ length: lastYear - firstYear }, (_, i) => firstYear + i);
  const pct = (value: number) => ((value - axisStart) / axisSpan) * 100;
  const todayPct = pct(toMonthValue(today));

  return (
    <figure className="career-overview mb-8 overflow-hidden rounded-3xl bg-[#145952] px-4 pb-4 pt-5 text-white sm:mb-10 sm:px-7 sm:pb-6 sm:pt-7">
      <div className="mb-5 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
        <figcaption className="text-sm text-[#cfe9e3]">
          Every role on one timeline. Select one to jump to it.
        </figcaption>
        <ul className="flex gap-4 text-sm text-[#cfe9e3]" aria-label="Legend">
          <li className="flex items-center gap-2">
            <span className="h-2.5 w-5 rounded-full bg-[#7fe0c8]" aria-hidden="true" />
            Work
          </li>
          <li className="flex items-center gap-2">
            <span className="h-2.5 w-5 rounded-full bg-[#f4b942]" aria-hidden="true" />
            Education
          </li>
        </ul>
      </div>

      <div className="relative">
        {/* Year columns and the today line sit behind the rows */}
        <div className="career-track pointer-events-none absolute inset-y-0 right-0 flex" aria-hidden="true">
          {years.map(year => (
            <div key={year} className="flex-1 border-l border-white/10 first:border-l-0" />
          ))}
          <div
            className="absolute inset-y-0 border-l-2 border-dashed border-white/60"
            style={{ left: `${todayPct}%` }}
          />
        </div>

        <ol className="relative">
          {items.map(item => {
            const left = pct(item.start);
            const width = pct(item.end) - left;
            const colour = item.type === 'school' ? '#f4b942' : '#7fe0c8';

            return (
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  className="career-row group grid items-center rounded-md py-1 outline-none focus-visible:ring-2 focus-visible:ring-[#f4b942] sm:h-9 sm:py-0"
                  aria-label={`${item.role || item.org}${item.org && item.role ? `, ${item.org}` : ''}: ${item.rangeLabel}`}
                >
                  <span className="truncate pr-3 text-xs font-semibold leading-5 text-[#e6f4f1] transition-colors group-hover:text-white sm:text-sm">
                    {item.org || item.role}
                  </span>
                  <span className="career-bar-track relative" aria-hidden="true">
                    <span
                      className={`career-bar absolute top-1/2 h-3 -translate-y-1/2 rounded-full transition-[height,box-shadow] duration-150 group-hover:h-4 group-focus-visible:h-4 ${item.ongoing ? 'career-bar--ongoing' : ''}`}
                      style={{
                        left: `${left}%`,
                        width: `max(8px, ${width}%)`,
                        backgroundColor: colour,
                        ['--bar-colour' as string]: colour,
                      }}
                    />
                  </span>
                </a>
              </li>
            );
          })}
        </ol>
      </div>

      {/* Year axis */}
      <div className="career-row mt-2 grid" aria-hidden="true">
        <span className="hidden sm:block" />
        <div className="relative flex pb-5 text-[11px] tabular-nums text-white/60 sm:text-xs">
          {years.map(year => (
            <span key={year} className="flex-1 pl-1">
              {year}
            </span>
          ))}
          <span
            className="absolute top-5 -translate-x-1/2 whitespace-nowrap font-semibold text-white"
            style={{ left: `${todayPct}%` }}
          >
            Today
          </span>
        </div>
      </div>
    </figure>
  );
}
