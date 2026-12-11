import CareerOverview from './CareerOverview';
import {
  ExperienceItem,
  PreparedItem,
  parseDescription,
  prepareExperiences,
  splitMetrics,
} from './experienceUtils';
import './timeline.css';

interface TimelineProps {
  data: {
    experiences: ExperienceItem[];
  };
}

function EmptyState() {
  return (
    <div className="rounded-2xl border border-dashed border-[#c9d6da] px-6 py-12 text-center">
      <p className="text-lg text-[#5b6675]">Experience will appear here once it&apos;s added in Strapi.</p>
    </div>
  );
}

/** Text with the impact numbers (40%, 10,000+, 3 months) set in bold teal. */
function WithMetrics({ text }: { text: string }) {
  return (
    <>
      {splitMetrics(text).map((part, i) =>
        i % 2 === 1 ? (
          <strong key={i} className="metric font-bold text-[#0f4741]">
            {part}
          </strong>
        ) : (
          part
        )
      )}
    </>
  );
}

function Description({ text, isSchool }: { text: string; isSchool: boolean }) {
  const parsed = parseDescription(text);

  if (parsed.kind === 'bullets') {
    return (
      <div className="mt-5">
        {parsed.intro.map((line, i) => (
          <p key={i} className="mb-3 text-[15px] leading-7 text-[#4a5565]">
            {line}
          </p>
        ))}
        <ul className="experience-bullets space-y-3">
          {parsed.items.map((item, i) => (
            <li key={i} className="relative pl-7 text-[15px] leading-7 text-[#3d4756]">
              <WithMetrics text={item} />
            </li>
          ))}
        </ul>
      </div>
    );
  }

  if (parsed.kind === 'list') {
    return (
      <div className="mt-5">
        <p className="mb-3 text-sm font-semibold text-[#374252]">{parsed.label}</p>
        <ul className="flex flex-wrap gap-2">
          {parsed.items.map(item => (
            <li
              key={item}
              className={`rounded-full px-3 py-1 text-sm ${isSchool ? 'bg-[#fdefd2] text-[#7a4600]' : 'bg-[#dcf3ec] text-[#0f4741]'}`}
            >
              {item}
            </li>
          ))}
        </ul>
      </div>
    );
  }

  return (
    <div className="mt-5 space-y-3">
      {parsed.paragraphs.map((p, i) => (
        <p key={i} className="text-[15px] leading-7 text-[#4a5565]">
          <WithMetrics text={p} />
        </p>
      ))}
    </div>
  );
}

function Entry({ item }: { item: PreparedItem }) {
  const isSchool = item.type === 'school';

  return (
    <li id={item.id} className="experience-entry grid scroll-mt-28">
      {/* Dates: above the title on mobile, in their own column on desktop */}
      <div className="experience-dates col-start-2 row-start-1 pt-8 md:col-start-1 md:pt-[2.9rem] md:pr-2 md:text-right">
        <p className={`text-sm font-semibold tabular-nums ${isSchool ? 'text-[#9a5b00]' : 'text-[#145952]'}`}>
          {item.rangeLabel}
        </p>
        <p className="text-sm tabular-nums text-[#7a8594]">{item.durationLabel}</p>
      </div>

      {/* Rail and node */}
      <div
        className="experience-rail relative col-start-1 row-span-2 row-start-1 md:col-start-2 md:row-span-1"
        aria-hidden="true"
      >
        <span
          className={`experience-node ${isSchool ? 'experience-node--school' : ''} ${item.ongoing ? 'experience-node--ongoing' : ''}`}
        />
      </div>

      {/* Content */}
      <div className="col-start-2 row-start-2 max-w-[44rem] pb-10 pt-2 md:col-start-3 md:row-start-1 md:pb-12 md:pt-10">
        <h3 className="text-xl font-bold leading-snug text-[#1f2a37] sm:text-2xl">
          {item.role || item.org}
        </h3>
        <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-2">
          {item.role && item.org && (
            <span className={`text-base font-semibold sm:text-lg ${isSchool ? 'text-[#9a5b00]' : 'text-[#145952]'}`}>{item.org}</span>
          )}
          {!isSchool && item.location && (
            <span className="rounded-full bg-[#dcf3ec] px-2.5 py-0.5 text-xs font-semibold text-[#0f4741]">
              {item.location}
            </span>
          )}
          {isSchool && item.gpa && (
            <span className="rounded-full bg-[#fdefd2] px-2.5 py-0.5 text-xs font-semibold text-[#7a4600]">
              GPA {item.gpa}
            </span>
          )}
        </div>

        {item.description && <Description text={item.description} isSchool={isSchool} />}
      </div>
    </li>
  );
}

export default function Timeline({ data }: TimelineProps) {
  const now = new Date();
  const items = Array.isArray(data?.experiences) ? prepareExperiences(data.experiences, now) : [];

  if (items.length === 0) {
    return (
      <div className="mx-auto mb-16 max-w-5xl">
        <EmptyState />
      </div>
    );
  }

  return (
    <div className="mx-auto mb-16 max-w-5xl">
      <CareerOverview items={items} now={now} />
      <ol className="experience-list" aria-label="Experience, most recent first">
        {items.map(item => (
          <Entry key={item.id} item={item} />
        ))}
      </ol>
    </div>
  );
}
