import type { EvidenceItem } from "@/content/copy";
import ExternalLink from "@/components/ExternalLink";

/**
 * Real-world corroboration cards for the Field Guide's Evidence section.
 * Every entry is verified at its linked source before it ships; quotes are
 * verbatim. The `kind` field ("citation" | "case" | "quote" | "testimonial")
 * labels the card, so case studies and testimonials slot in later without a
 * new component.
 */
export default function EvidenceList({ items }: { items: EvidenceItem[] }) {
  return (
    <ul className="grid gap-6 md:grid-cols-2">
      {items.map((item) => (
        <li
          key={item.href}
          className="flex flex-col justify-between rounded-lg border border-ink-700 bg-ink-900/40 p-6"
        >
          {item.kind === "quote" || item.kind === "testimonial" ? (
            <figure>
              <blockquote>
                <p className="font-body text-lg leading-relaxed text-paper-100">
                  “{item.claim}”
                </p>
              </blockquote>
              <figcaption className="mt-4 font-mono text-xs uppercase tracking-[0.18em] text-paper-400">
                {item.source}
              </figcaption>
            </figure>
          ) : (
            <div>
              <p className="font-body text-lg leading-relaxed text-paper-100">
                {item.claim}
              </p>
              <p className="mt-4 font-mono text-xs uppercase tracking-[0.18em] text-paper-400">
                {item.source}
              </p>
            </div>
          )}
          <p className="mt-3 font-sans text-sm text-paper-400">
            <ExternalLink href={item.href} className="underline decoration-ink-600 underline-offset-4 hover:text-paper-200">
              {item.venue}
            </ExternalLink>
            {item.date && <span> · {item.date}</span>}
            {item.note && <span> · {item.note}</span>}
          </p>
        </li>
      ))}
    </ul>
  );
}
