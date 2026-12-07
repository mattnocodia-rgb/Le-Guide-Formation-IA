/** Questions fréquentes, as native <details>: every answer is in the HTML, readable without JavaScript. */
export function Faq({ items }: { items: { question: string; answerHtml: string }[] }) {
  return (
    <section aria-labelledby="faq" className="flex flex-col gap-3">
      <h2 id="faq" className="m-0 mb-2 text-[31px]">
        Questions fréquentes
      </h2>
      {/* Native <details>: every answer is in the HTML and readable without JavaScript. */}
      {items.map((f, i) => (
        <details
          key={f.question}
          open={i === 0}
          className="group bg-sheet shadow-[0_6px_16px_-12px_rgb(31_29_26/0.4)]"
        >
          <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-left text-base font-semibold text-ink [&::-webkit-details-marker]:hidden">
            <h3 className="m-0 font-sans text-base font-semibold tracking-normal">{f.question}</h3>
            <span aria-hidden="true" className="font-hand text-3xl leading-none text-accent-ink">
              <span className="group-open:hidden">+</span>
              <span className="hidden group-open:inline">−</span>
            </span>
          </summary>
          <div
            className="prose-article prose-compact px-5 pb-5 text-ink-soft"
            dangerouslySetInnerHTML={{ __html: f.answerHtml }}
          />
        </details>
      ))}
    </section>
  );
}
