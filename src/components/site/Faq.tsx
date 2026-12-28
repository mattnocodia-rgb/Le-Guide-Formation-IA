import { keepTogether } from "@/lib/site";

/** Questions fréquentes, as native <details>: every answer is in the HTML, readable without JavaScript. */
export function Faq({ items }: { items: { question: string; answerHtml: string }[] }) {
  return (
    <section aria-labelledby="faq">
      <h2 id="faq" className="m-0 mb-7 text-[clamp(1.8rem,2.8vw,2.25rem)]">
        Questions fréquentes
      </h2>
      <div className="border-b border-rule">
        {items.map((f, i) => (
          <details key={f.question} open={i === 0} className="group border-t border-rule">
            <summary className="flex cursor-pointer list-none items-start justify-between gap-6 pt-5 pb-4 [&::-webkit-details-marker]:hidden">
              <h3 className="m-0 text-[21px] leading-[1.3] font-extrabold tracking-normal">
                {keepTogether(f.question)}
              </h3>
              <span aria-hidden="true" className="text-[30px] leading-none font-semibold">
                <span className="group-open:hidden">+</span>
                <span className="hidden group-open:inline">−</span>
              </span>
            </summary>
            <div
              className="prose-article prose-compact max-w-[68ch] pr-8 pb-6"
              dangerouslySetInnerHTML={{ __html: f.answerHtml }}
            />
          </details>
        ))}
      </div>
    </section>
  );
}
