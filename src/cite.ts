import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import type { Publication } from "./models";
const load = createRequire(import.meta.url);
const { Cite, plugins } = load("@citation-js/core");
for (const key of ["csl", "bibtex", "ris"]) load("@citation-js/plugin-" + key);
const styles = [
  "apa",
  "ieee",
  "modern-language-association",
  "chicago-author-date",
];
for (const name of styles)
  plugins.config
    .get("@csl")
    .styles.add(name, readFileSync("styles/" + name + ".csl", "utf8"));
export function citations(p: Publication) {
  const data = new Cite([
    {
      id: "abidin" + p.year,
      type:
        p.type === "Chapter"
          ? "chapter"
          : p.type === "Conference"
            ? "paper-conference"
            : p.type === "Book"
              ? "book"
              : "article-journal",
      title: p.title,
      author: p.authors.map((n) => {
        const a = n.trim().split(" ");
        return { family: a.pop(), given: a.join(" ") };
      }),
      issued: { "date-parts": [[p.year]] },
      "container-title": p.venue,
      publisher: p.publisher,
      DOI: p.doi || undefined,
      volume: p.metadata?.volume,
      issue: p.metadata?.issue,
      page: p.metadata?.page || p.metadata?.["article-number"],
      ISBN: p.metadata?.ISBN?.[0],
      ISSN: p.metadata?.ISSN?.[0],
    },
  ]);
  return {
    texts: styles.map((template) =>
      data.format("bibliography", { template, format: "text" }),
    ),
    bib: data.format("bibtex"),
    ris: data.format("ris"),
  };
}
