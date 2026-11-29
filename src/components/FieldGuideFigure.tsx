import { readFileSync } from "node:fs";
import { join } from "node:path";

const DIR = join(process.cwd(), "public", "field-guide");
const cache = new Map<string, string>();

function load(file: string): string {
  let svg = cache.get(file);
  if (svg === undefined) {
    svg = readFileSync(join(DIR, file), "utf8");
    cache.set(file, svg);
  }
  return svg;
}

/**
 * One Field Guide diagram, in its three lives:
 * - wide (md+ screens): the semantic copy — role="img" with <title>/<desc>,
 *   inlined so the diagram text is part of the DOM.
 * - narrow (small screens): the same content relaid for one column, inlined
 *   and aria-hidden so screen readers hear each figure once.
 * - cream (print): an <img> of the ivory-plate variant — the screen variants
 *   are cream line work and would vanish on white paper.
 */
export default function FieldGuideFigure({
  slug,
  className = "",
}: {
  slug: string;
  className?: string;
}) {
  const wide = load(`${slug}-wide.svg`);
  const narrow = load(`${slug}-narrow.svg`)
    .replace(' role="img"', ' role="presentation" aria-hidden="true"')
    .replace(/ aria-labelledby="[^"]*"/, "");

  return (
    <figure className={`fg-figure ${className}`.trim()}>
      <div
        className="fg-screen hidden md:block"
        dangerouslySetInnerHTML={{ __html: wide }}
      />
      <div
        className="fg-screen md:hidden"
        dangerouslySetInnerHTML={{ __html: narrow }}
      />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={`/field-guide/${slug}-wide-cream.svg`}
        alt=""
        aria-hidden="true"
        className="fg-print hidden"
      />
    </figure>
  );
}
