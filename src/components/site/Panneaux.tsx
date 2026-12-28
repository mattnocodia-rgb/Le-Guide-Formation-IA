import type React from "react";

import { CATEGORIES } from "@/lib/site";

/** Number of the voie (1 to 5) a rubrique stands for, 0 when unknown. */
export function voieNumber(categorySlug: string | null | undefined) {
  return CATEGORIES.findIndex((c) => c.slug === categorySlug) + 1;
}

/** Position used by the staggered animations (signpost panels, itinerary rings). */
export const step = (i: number) => ({ "--i": i }) as React.CSSProperties;

/** Number of a voie, drawn like a road number. */
export function Cartouche({ n, className = "" }: { n: number; className?: string }) {
  return (
    <span className={`cartouche voie-${n} ${className}`}>
      <span className="sr-only">Voie </span>
      {n}
    </span>
  );
}

/** « 9 guides, 59 min » */
export function guidesLabel(count: number, minutes: number) {
  return `${count} guide${count > 1 ? "s" : ""}, ${minutes} min`;
}

export function LogoMark() {
  return (
    <svg aria-hidden="true" width="38" height="42" viewBox="0 0 38 42" className="block shrink-0">
      <rect x="16" width="6" height="42" rx="2" fill="#7C8791" />
      <path d="M4 5h24l8 7-8 7H4z" fill="#0B4EA2" />
      <path d="M34 22H10l-8 7 8 7h24z" fill="#FFC72C" />
    </svg>
  );
}

const PICTOS = {
  play: <path d="M7 4l13 8-13 8z" />,
  tel: (
    <path d="M6.6 10.8a15 15 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.6 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.2.2 2.4.6 3.6a1 1 0 0 1-.25 1z" />
  ),
  groupe: (
    <>
      <circle cx="7.3" cy="5.7" r="3.2" />
      <circle cx="16.7" cy="5.7" r="3.2" />
      <path d="M2 20v-6a4 4 0 0 1 4-4h2.6a2.4 2.4 0 0 1 2.4 2.4V20zM13 20v-7.6a2.4 2.4 0 0 1 2.4-2.4H18a4 4 0 0 1 4 4v6z" />
    </>
  ),
  calendrier: <path d="M7 2h2.5v3h5V2H17v3h4v16H3V5h4zM5.5 10v8.5h13V10z" fillRule="evenodd" />,
};

/** Square service sign with a pictogram, or a date for an upcoming event. */
export function Picto({
  icon,
  date,
}: {
  icon: keyof typeof PICTOS;
  date?: { day: string; month: string } | undefined;
}) {
  return (
    <div aria-hidden="true" className="picto">
      <span>
        {date ? (
          <>
            <span className="pt-1 text-[25px] font-black">{date.day}</span>
            <span className="text-[13px] font-bold">{date.month}</span>
          </>
        ) : (
          <svg width="70%" height="70%" viewBox="0 0 24 24" fill="currentColor">
            {PICTOS[icon]}
          </svg>
        )}
      </span>
    </div>
  );
}
