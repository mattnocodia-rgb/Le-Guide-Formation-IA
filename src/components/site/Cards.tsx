import { Link } from "@tanstack/react-router";
import type React from "react";

import { Cartouche, voieNumber } from "@/components/site/Panneaux";
import type { ArticleSummary } from "@/lib/content.functions";
import { formatDateFr, keepTogether } from "@/lib/site";

/** Guides as rows: number of the voie, title, last update and reading time. */
export function GuideList({ articles, label }: { articles: ArticleSummary[]; label?: string }) {
  return (
    <ul className="guides" aria-label={label}>
      {articles.map((a) => {
        const n = voieNumber(a.categorySlug);
        return (
          <li key={a.slug}>
            {n ? <Cartouche n={n} /> : <span />}
            <h3>
              <Link to="/$slug" params={{ slug: a.slug }}>
                {keepTogether(a.title)}
              </Link>
            </h3>
            <span className="date text-base text-ink-soft">
              {a.updatedAt ? formatDateFr(a.updatedAt) : ""}
            </span>
            <span className="duree">{a.readingMinutes} min</span>
          </li>
        );
      })}
    </ul>
  );
}

export function EmptyState({ children }: { children: React.ReactNode }) {
  return <p className="encadre m-0 max-w-xl p-6 text-xl font-semibold">{children}</p>;
}

export function LinkedInIcon() {
  return (
    <svg
      aria-hidden="true"
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="shrink-0"
    >
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect x="2" y="9" width="4" height="12" />
      <circle cx="4" cy="4" r="2" />
    </svg>
  );
}
