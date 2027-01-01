import {
  readFileSync,
  writeFileSync,
  cpSync,
  mkdirSync,
  rmSync,
} from "node:fs";
import { createHash } from "node:crypto";
import ts from "typescript";
import type { VerificationSource, Publication, Patent, Entry } from "./models";
import {
  menu,
  titles,
  bio,
  career,
  education,
  domains,
  amu,
  project,
  service,
  email,
} from "./data";
import { icon as i, logo, map, wave, portrait, sensor } from "./art";
import { citations } from "./cite";
const read = (path: string) => readFileSync(path, "utf8");
const data = (n: string) => JSON.parse(read("data/" + n + ".json"));
const papers: Publication[] = data("papers").sort(
  (a: Publication, b: Publication) => b.year - a.year,
);
const patents: Patent[] = data("patents"),
  profiles: VerificationSource[] = data("profiles");
const out = (path: string, s: string) => writeFileSync("dist/" + path, s);
const esc = (s: unknown) =>
  String(s ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const link = (url: string, t: string) =>
  `<a href="${esc(url)}">${esc(t)} ${i("ArrowUpRight")}</a>`;
const slug = (p: Publication) =>
  "work-" +
  p.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .slice(0, 44) +
  "-" +
  createHash("sha256")
    .update(p.doi || p.title)
    .digest("hex")
    .slice(0, 6);
const local = (k: string, t = titles[k]) => `<a href="${k}.html">${esc(t)}</a>`;
const group = (...keys: string[]) =>
  `<div class="actions">${keys.map((k) => local(k)).join("")}</div>`;
const rows = (entries: Entry[], expand = false) =>
  entries
    .map(([t, d]) =>
      expand
        ? `<details class="row"><summary>${t}</summary><p>${d}</p></details>`
        : `<section class="row"><h3>${t}</h3><p>${d}</p></section>`,
    )
    .join("");
const pdf = `<a class="btn" href="Shafiqul-Abidin-CV.pdf" download>${i("Download")} Download Academic CV</a>`;
const cvTotals =
  "44 journal articles, 23 conference publications, two books and 13 published chapters. Two further conference papers and two chapters were accepted separately.";
const brand = `<a class="brand" href="index.html"><img src="monogram.svg" width="54" height="49" alt=""><span>Dr. Shafiqul Abidin</span></a>`;
const nav = Object.entries(menu)
  .map(([name, keys]) =>
    keys.length
      ? `<details><summary>${name} ${i("ChevronDown")}</summary><div>${keys.map((k) => local(k)).join("")}</div></details>`
      : local(name === "Home" ? "index" : "contact", name),
  )
  .join("");
const control = (id: string, label: string, icon: string) =>
  `<button id="${id}" aria-label="${label}" title="${label}">${i(icon)}</button>`;
const header = `<a class="skip" href="#main">Skip to content</a><header><div class="wrap bar">${brand}<nav aria-label="Main">${nav}</nav><div class="tools">${control("search", "Search site (Ctrl+K)", "Search")}${control("theme", "Toggle light and dark theme", "Sun")}${control("menu", "Navigation menu", "Menu")}</div></div></header><dialog aria-label="Search site" id="finder">${control("close", "Close search", "X")}<label>Search the portfolio<input type="search" placeholder="Topic, author, DOI or page" autofocus></label><div id="hits"></div></dialog>`;
const footer = `<footer><div class="wrap">${brand}<p>Department of Computer Science · Aligarh Muslim University, India</p><div class="actions">${local("profiles")}${local("contact", "Contact")}${local("cv")}${link(amu, "AMU faculty profile")}<button id="reading">Reading mode</button><button id="print">Print</button></div></div></footer>`;
const pages: Record<string, string> = {};
const person = {
  "@type": "Person",
  name: "Dr. Shafiqul Abidin",
  jobTitle: "Associate Professor",
  worksFor: {
    "@type": "CollegeOrUniversity",
    name: "Aligarh Muslim University",
  },
  sameAs: profiles
    .filter((p) => !p.status.includes("search"))
    .map((p) => p.url),
};
const base = (
  process.env.SITE_URL ||
  process.env.URL ||
  (process.env.VERCEL_URL ? "https://" + process.env.VERCEL_URL : "") ||
  process.env.DEPLOY_PRIME_URL ||
  "http://localhost:4173"
).replace(/\/$/, "");
rmSync("dist", { force: true, recursive: true });
mkdirSync("dist");
cpSync("public", "dist", { recursive: true });
// Never substitute an unreviewed local copy into the release.
const cv = readFileSync("dist/Shafiqul-Abidin-CV.pdf");
if (createHash("sha256").update(cv).digest("hex") !==
    "18ebf107cc0655d35961276ffed749c525dc0985dbf6aa4af3797a7135bc538a") {
  throw new Error("Check the public CV and update the approved digest after review.");
}
for (const f of ["inter", "manrope", "source-serif-4"])
  cpSync(
    "node_modules/@fontsource-variable/" +
      f +
      "/files/" +
      f +
      "-latin-wght-normal.woff2",
    "dist/" + f + ".woff2",
  );
out("monogram.svg", logo("#dfc083"));
out("dark.svg", logo("#1b365d"));
out(
  "favicon.svg",
  logo("#d4b77d").replace(
    "<text",
    '<rect width="68" height="58" fill="#0b1628"/><text',
  ),
);
out(
  "app.js",
  ts.transpile(read("src/app.ts"), { target: ts.ScriptTarget.ES2022 }),
);
const search: string[][] = [];
function page(
  key: string,
  body: string,
  label = "Academic portfolio",
  title = titles[key],
  p?: Publication,
) {
  const home = key === "index",
    url = base + (home ? "/" : "/" + key + ".html");
  const full = home
    ? "Dr. Shafiqul Abidin | Associate Professor, Computer Science | Aligarh Muslim University"
    : title + " | Dr. Shafiqul Abidin";
  const desc = home
    ? bio
    : [
        title,
        p?.venue || label,
        "Dr. Shafiqul Abidin · Computer Science, Aligarh Muslim University",
        p?.year || "",
      ].join(" · ");
  const meta = (n: string, v: unknown) =>
    v ? `<meta name="citation_${n}" content="${esc(v)}">` : "";
  const schema = home
    ? person
    : p
      ? {
          "@type": "ScholarlyArticle",
          headline: title,
          author: p.authors.map((name) => ({ "@type": "Person", name })),
          datePublished: String(p.year),
          identifier: p.doi,
          url: p.source,
        }
      : { "@type": "Article", headline: title, about: person };
  const ld = {
    "@context": "https://schema.org",
    "@graph": [
      schema,
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: base + "/" },
          ...(home
            ? []
            : [{ "@type": "ListItem", position: 2, name: title, item: url }]),
        ],
      },
    ],
  };
  pages[key] =
    `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(full)}</title><meta name="description" content="${esc(desc)}"><link rel="canonical" href="${esc(url)}"><meta property="og:title" content="${esc(full)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:type" content="${home ? "profile" : "article"}"><meta property="og:url" content="${esc(url)}"><meta property="og:image" content="${esc(base)}/social.png"><link rel="icon" href="favicon.svg"><link rel="stylesheet" href="site.css"><script type="application/ld+json">${JSON.stringify(ld).replaceAll("<", "\\u003c")}</script>${p ? meta("title", title) + p.authors.map((a) => meta("author", a)).join("") + meta("publication_date", p.date || p.year) + meta("doi", p.doi) + meta(p.type === "Journal" ? "journal_title" : "conference_title", p.type === "Chapter" ? null : p.venue) : ""}<script src="search.js" defer></script><script src="app.js" defer></script></head><body data-page="${key}">${header}<main id="main">${home ? body : `<section class="banner"><div class="wrap"><div class="eyebrow">${esc(label)}</div><h1>${esc(title)}</h1></div></section><div class="wrap paper">${body}</div>`}</main>${footer}</body></html>`;
  if (key !== "404")
    search.push([
      key,
      title,
      [
        label,
        p?.doi,
        p?.venue,
        p?.authors.join(" "),
        p?.domain,
        p?.year,
        p
          ? ""
          : body
              .replace(/<[^>]+>/g, " ")
              .replace(/\s+/g, " ")
              .slice(0, 1800),
      ].join(" "),
    ]);
}
const card = (p: Publication) =>
  `<article class="record" data-year="${p.year}" data-type="${p.type}" data-domain="${p.domain}" data-publisher="${esc(p.publisher)}" data-status="${esc(p.status)}" data-access="${p.open ? "Open text" : "Other"}" data-info="${esc([p.doi, ...p.authors, p.summary, p.details].join(" "))}"><div class="year">${p.year}</div><div><small>${esc(p.venue)}</small><h3>${local(slug(p), p.title)}</h3><div class="sub">${esc(p.domain)} · ${esc(p.type)}${p.doi ? " · " + esc(p.doi) : ""}</div></div><span>${i("ArrowUpRight")}</span></article>`;
const featured = papers
  .filter((p) =>
    /vertidax|clinical predictive fusion|enhancing anomaly detection in attributed/i.test(
      p.title,
    ),
  )
  .slice(0, 3);
const metrics = [
  ["GraduationCap", "26+", "Years of experience"],
  ["BookOpen", "44", "Journal publications"],
  ["Landmark", "₹3 Cr+", "Research funding"],
  ["Folders", "5", "Funded projects completed"],
  ["UsersRound", "80+", "Projects & dissertations supervised"],
];
page(
  "index",
  `<section class="hero"> <div class="wrap intro"><div class="identity"><div class="eyebrow">Research · Innovation · Academic Leadership</div><h1>Dr. Shafiqul <br>Abidin</h1></div><div class="visual">${wave()}${portrait}</div><div class="copy"><div class="designation">Associate Professor of Computer Science</div><p class="aff">Department of Computer Science<br>Aligarh Muslim University, India</p><p class="mission">Advancing research in intelligent computational systems, secure networks and emerging technologies through academic excellence and innovation.</p><div class="actions"><a class="btn gold" href="research.html">Explore Research ${i("ArrowRight")}</a>${pdf}</div><div class="quick">${local("profiles")}${local("publications", "Research publications")}${local("contact", "Contact")}</div></div></div></section><section class="stats" aria-label="CV-reported impact"><div class="wrap metrics">${metrics.map(([ic, n, t]) => `<div>${i(ic)}<div><strong>${n}</strong><span>${t}</span></div></div>`).join("")}</div></section><div class="wrap featured"><div class="note">CV-reported figures · ${local("impact", "View research impact")}</div><div class="heading"><h2>Featured research</h2><a href="publications.html">All publications ${i("ArrowRight")}</a></div>${(featured.length ? featured : papers.slice(0, 3)).map(card).join("")}<h2>Explore the portfolio</h2>${group("journey", "network", "patents", "projects", "supervision", "editorial")}</div>`,
);
const prof = profiles
  .map(
    (p) =>
      `<section class="row"><small>${p.status}</small><h3>${link(p.url, p.title)}</h3><p>${p.description}</p></section>`,
  )
  .join("");
const funding = `<p class="lead">Five completed national policy projects received more than ₹300 lakh (₹3 crore) in total sanctioned funding.</p><ul>${project.sponsors.map((n) => "<li>" + n + "</li>").join("")}</ul><p>${link(amu, "AMU’s faculty profile")} reports these sponsors collectively. Individual budgets, project reports and investigator roles are unavailable.</p>`;
const supervision = `<p class="lead">Two Ph.D. degrees awarded, one thesis submitted and four scholars pursuing doctoral research at the time of the CV.</p><p>Dr. Abidin has supervised more than 80 undergraduate and postgraduate dissertations and projects. He also evaluates Ph.D. theses and synopses for central and state universities.</p>`;
const teaching = `<p>Across more than 26 years of teaching and professional work, Dr. Abidin has taught undergraduate and postgraduate students, coordinated courses and introduced and revised syllabi at several universities.</p><p>At AMU he coordinates the M.Sc. in Cyber Security and Digital Forensics. His assessment work includes setting and moderating examination papers and conducting the Common Entrance Examination.</p>`;
const editorial = `<h3>Editor-in-Chief</h3><p>${link("https://journals.stmjournals.com/editorial-board/ijwsn/", "International Journal of Wireless Security and Networks")} · ISSN 2584-0703</p><p>${link("https://www.thesai.org/Reviewers/Details/shafiqul-abidin", "Reviewer, The Science and Information Organization")}</p><h3>Additional service reported in the CV</h3><p>IEEE Access, Expert Systems (Wiley), SN Computer Science (Springer), Microprocessors and Microsystems, and Sustainable Operations and Computers. The CV groups review, advisory and editorial activities without specifying each journal’s role.</p>`;
const conferences = `<p>Coordinator, First International Conference on Emerging Computational Intelligence (ICECI), 11–12 February 2023. AMU’s ${link("https://www.amu.ac.in/miscellaneous/iceci-2023/committee", "committee roster")} also lists Dr. Abidin among the publication and finance chairs. He also appears on the <a href="https://www.amu.ac.in/ur/miscellaneous/iceci-2023/list-of-reviewers">reviewer list</a>.</p><p>Technical programme committee member, <a href="https://www.glbitm.org/icdt-2025/tpc.html">International Conference on Disruptive Technologies</a>, 7–8 March 2025. Publication Committee Co-Chair, ${link("https://conference.csd.amu.ac.in/committee.html", "ICECI 2026")}, 4–5 April 2026.</p><p>He has organised seminars, workshops, faculty development programmes and TechExpo events. His CV records attendance at more than 30 training programmes and academic events.</p>`;
const awards = `<h3>2018 · Meritorious Achievements in the Field of Education and Commitment of Teaching</h3><p>International Eminent Educationists’ Forum of India. Reported in the CV and ${link(profiles[8].url, "academic biography")}.</p><p>The CV also records two international training and certification activities without individual credential details.</p>`;
const memberships = `<p class="lead">Dr. Abidin reports six professional society memberships in his CV.</p><p>Society names, grades and current terms have yet to be confirmed.</p>`;
const ip = `<p>The CV counts eight records, four national and four international. AMU reports seven, including a German wireless network filing and a Canadian copyright. These totals reflect different records and do not establish eight patent grants. The documents below identify individual filings.</p>`;
page(
  "about",
  `<p class="lead">${bio}</p><p>His academic path began in physics at Jamia Millia Islamia, followed by computer applications at AMU and doctoral research in information technology. He has worked in India, Oman and Saudi Arabia.</p>${group("journey", "profiles", "cv")}${map()}`,
);
page(
  "journey",
  `<h2>Professional experience</h2>${rows(career, true)}<p>${link(amu, "AMU biography")} · ${link("https://www.ijrat.org/downloads/Vol-7/june-2019/76201924.pdf#page=5", "HMR author biography")} · ${link("https://www.cscjournals.org/download/issuearchive/IJS/Volume8/IJS_V8_I4.pdf#page=7", "Northern India Engineering College affiliation")}</p><h2>Education</h2>${rows(education, true)}<p>Qualifications and dates from the academic CV.</p>${map()}`,
);
page("profiles", prof);
page(
  "projects",
  funding + group("impact", "research", "contact"),
  "Research funding",
);
page(
  "supervision",
  supervision +
    `<h2>Doctoral research in 2023</h2><p>The ${link("https://5.imimg.com/data5/SELLER/Doc/2025/4/502653440/OI/QY/XB/222146313/university-journal-magazines.pdf#page=134", "ICECI conference report, section 3.4")} lists Mohammad Waseem, Wajda Tarannum and Haider Ali under Dr. Abidin’s supervision. This historical list gives no current degree status.</p>` +
    group("contact", "research"),
);
page(
  "teaching",
  teaching +
    `<h2>Teaching resources</h2><p>For course materials and academic project enquiries, ${local("contact", "contact the department faculty member")}.</p>` +
    group("supervision", "conferences", "service"),
);
page(
  "service",
  rows(service) +
    `<p>${link("https://www.amu.ac.in/ur/department/computer-science/other-committees", "AMU programme committees")} · ${link("https://www.amu.ac.in/hi/department/computer-science/alumni-relations", "Alumni relations committee")}</p>` +
    group("editorial", "conferences", "memberships", "awards"),
);
for (const [k, b] of Object.entries({
  editorial,
  conferences,
  awards,
  memberships,
}))
  page(k, b + group("service", "profiles", "cv"), "Academic service");
page(
  "network",
  sensor() + group("research", "publications"),
  "Interactive illustration",
);
page(
  "gallery",
  `<button id="photo" aria-label="Enlarge portrait"><img src="portrait.jpg" alt="Formal portrait of Dr. Shafiqul Abidin" width="260" height="320"></button><p>Dr. Shafiqul Abidin · Associate Professor, Department of Computer Science<br>Aligarh Muslim University · Supplied portrait, undated.</p><dialog id="lightbox" aria-label="Portrait">${control("dismiss", "Close portrait", "X")}<img src="portrait.jpg" alt="Dr. Shafiqul Abidin"><p>Dr. Shafiqul Abidin</p></dialog><h2>Conference archive</h2>${link("https://conference.csd.amu.ac.in/committee.html", "ICECI 2026 committee portraits")}`,
);
page(
  "contact",
  `<p class="lead">Department of Computer Science<br>Aligarh Muslim University<br>Aligarh – 202002, Uttar Pradesh, India</p><p><a href="mailto:${email}">${email}</a> · ${link(amu, "Faculty profile")}</p><form id="contact"><h2>Prepare an enquiry</h2><p>This form opens your email app. Review and send the draft there, or email the address above directly.</p>${["Name", "Email", "Institution or organization"].map((n, j) => `<label>${n}<input name="field${j}" maxlength="120" type="${j === 1 ? "email" : "text"}" required></label>`).join("")}<label>Enquiry category<select name="category">${["Research collaboration", "Ph.D. supervision", "Visiting lecture", "Academic conference", "Grant partnership", "Industry project", "Editorial work", "Computer science research", "Academic consultation"].map((n) => `<option>${n}</option>`).join("")}</select></label><label>Subject<input name="subject" required maxlength="120"></label><label>Message<textarea name="message" required maxlength="1200" rows="6"></textarea></label><button class="gold">Open email draft ${i("Mail")}</button><p role="status"></p></form>${group("profiles")}`,
);

const filter = (k: string, t: string, items: (string | number)[]) =>
  `<label>${t}<select name="${k}"><option value="">All</option>${[...new Set(items.filter(Boolean))].map((x) => `<option>${esc(x)}</option>`).join("")}</select></label>`;
const filters = `<form id="filters"><label class="wide">Search publications<input name="q" type="search" placeholder="Title, author, keyword or DOI"></label>${filter(
  "year",
  "Year",
  papers.map((p) => p.year),
)}${filter(
  "domain",
  "Research area",
  papers.map((p) => p.domain),
)}${filter(
  "type",
  "Type",
  papers.map((p) => p.type),
)}${filter(
  "publisher",
  "Publisher",
  papers.map((p) => p.publisher),
)}${filter(
  "status",
  "Source check",
  papers.map((p) => p.status),
)}${filter("access", "Full text link", ["Open text", "Other"])}<label>Order<select name="order"><option>Newest</option><option>Oldest</option></select></label><button type="reset">Clear filters</button></form>`;
page(
  "publications",
  filters +
    `<p id="count" role="status"></p><div id="results">${papers.map(card).join("")}</div><div class="actions" id="pages" aria-label="Publication pages"></div><h2>Archive scope</h2><p>CV totals · ${cvTotals} This independently compiled selection uses publisher and index records. Classification of proceedings chapters and publication years varies between sources. “Other” means no open link is listed here.</p>` +
    group("books", "impact", "patents", "projects"),
  "Research archive",
);
page(
  "books",
  `<p class="lead">The CV reports two published books, 13 published chapters and two additional accepted chapters.</p><p>Book titles and authorship roles remain unconfirmed. This independent list includes chapters in proceedings volumes and can differ from the CV classification.</p>${papers
    .filter((p) => p.type === "Chapter" || p.type === "Book")
    .map(card)
    .join("")}`,
);
for (const p of papers) {
  const key = slug(p),
    cite = citations(p);
  out(key + ".bib", cite.bib);
  out(key + ".ris", cite.ris);
  const related = papers
    .filter((o) => o !== p && o.domain === p.domain)
    .slice(0, 3);
  page(
    key,
    `<p>${local("publications", "← Publications")} · ${esc(p.domain)} · ${p.status} record</p><p class="lead">${esc(p.venue)}</p><p>${p.authors.map((n) => `<a href="publications.html?q=${encodeURIComponent(n)}">${esc(n)}</a>`).join(", ")}</p><p>${esc(p.publisher)} · ${esc(p.details)}</p>${p.summary ? `<p>${esc(p.summary)}</p>` : ""}<div class="actions">${link(p.source, "Original record")}${p.doi ? link("https://doi.org/" + p.doi, p.doi) : ""}${p.open ? link(p.open, "Open full text") : ""}${p.venue === "Scientific Reports" ? link("https://pubmed.ncbi.nlm.nih.gov/41449223/", "PubMed") : ""}<button id="share">Copy page link</button></div><h2>Cite this work</h2><label>Citation style<select id="style">${["APA", "IEEE", "MLA", "Chicago"].map((x) => `<option>${x}</option>`).join("")}</select></label>${cite.texts.map((s: string, j: number) => `<p class="citation" ${j ? "hidden" : ""}>${esc(s)}</p>`).join("")}<div class="actions"><button id="copy">Copy citation</button><a download href="${key}.bib">BibTeX ↓</a><a download href="${key}.ris">RIS ↓</a></div><p role="status" id="copied"></p>${related.length ? "<h2>Related publications</h2>" + related.map(card).join("") : ""}`,
    p.type + " · " + p.year,
    p.title,
    p,
  );
}
const iprows = patents
  .map(
    (p) =>
      `<article class="row"><small>${p.country} · ${p.number} · ${p.status}</small><h3>${local("ip-" + p.number, p.title)}</h3><p>${esc(p.summary)}</p></article>`,
  )
  .join("");
page("patents", ip + iprows + group("projects", "network"), "Innovation");
for (const p of patents)
  page(
    "ip-" + p.number,
    `<p>${local("patents", "← IP archive")}</p><h2>${p.status}</h2><p class="lead">${esc(p.summary)}</p>${p.details.map((d) => `<p>${esc(d)}</p>`).join("")}<div class="actions">${[p.source, ...(p.links || [])].map((url, j) => link(url, j ? new URL(url).hostname : "Primary document")).join("")}</div>`,
    p.country + " · " + p.number,
    p.title,
  );
page(
  "research",
  `<p class="lead">${bio}</p>${group("network", "impact", "projects", "supervision")}${Object.entries(
    domains,
  )
    .map(
      ([, [title, d]], j) =>
        `<section class="row"><small>${j < 5 ? "Established research area" : "Recent applications"}</small><h2>${local("area-" + j, title)}</h2><p>${d}</p></section>`,
    )
    .join("")}`,
);
Object.entries(domains).forEach(([k, [title, d]], j) =>
  page(
    "area-" + j,
    `<p class="lead">${d}</p>${group("research", ...(j < 3 ? ["network", "patents"] : ["impact"]))}<h2>Selected work</h2>${papers
      .filter((p) => p.domain === k)
      .map(card)
      .join("")}`,
    "Research areas",
    title,
  ),
);
function bars(list: string[], byYear = false) {
  const counts: Record<string, number> = {};
  for (const x of list) counts[x] = (counts[x] || 0) + 1;
  const max = Math.max(...Object.values(counts));
  return Object.entries(counts)
    .sort(([a, x], [b, y]) => (byYear ? Number(b) - Number(a) : y - x))
    .map(
      ([name, n]) =>
        `<div class="chart"><span>${esc(name)}</span><meter aria-label="${esc(name)}" min="0" max="${max}" value="${n}"></meter><b>${n}</b></div>`,
    )
    .join("");
}
page(
  "impact",
  `<h2>Reported in the academic CV</h2><p>${cvTotals}</p><h2>OpenAlex snapshot</h2><p class="lead">59 works · 585 citations · h-index 14 · i10-index 20</p><p>${link(profiles[2].url, "OpenAlex A5018479254")} · 31 December 2026. Platform figures cover its entire author cluster, which may include withdrawn or misassigned works. The full cluster is unaudited.</p><h2>Inside this archive</h2><p>${papers.length} individually indexed works · ${papers.filter((p) => p.open).length} with open text links. Counts below use only the local archive, reviewed 31 December 2026.</p>${bars(papers.map((p) => p.type))}<h2>Publications by year</h2>${bars(
    papers.map((p) => String(p.year)),
    true,
  )}<h2>Primary research area</h2>${bars(papers.map((p) => p.domain))}<details class="row"><summary>Journal distribution</summary>${bars(papers.filter((p) => p.type === "Journal").map((p) => p.venue))}</details><h2>Co-author network</h2><p>Explore direct links to Dr. Abidin by recorded name. Lines show up to eight frequent collaborators. Numbers count shared works in this selection. Select a name below to see all shared works.</p><div class="actions" id="graphFilters">${filter(
    "year",
    "Year",
    papers.map((p) => p.year),
  )}${filter(
    "domain",
    "Research area",
    papers.map((p) => p.domain),
  )}${filter(
    "title",
    "Publication",
    papers.map((p) => p.title),
  )}</div><div id="links"></div><div id="collab"></div>${group("publications", "profiles")}`,
);
out(
  "graph.js",
  "window.works=" +
    JSON.stringify(
      papers.map(({ year, title, authors, domain }) => ({
        year,
        title,
        authors,
        domain,
      })),
    ),
);
pages.impact = pages.impact.replace(
  '<script src="app',
  '<script defer src="graph.js"></script><script src="app',
);
page(
  "cv",
  `<div class="actions">${pdf}</div><p class="lead">${bio}</p><p>${email}</p>${[
    ["Education", rows(education)],
    ["Experience", rows(career)],
    [
      "Research",
      Object.values(domains)
        .map(([t]) => t)
        .join(" · "),
    ],
    ["Publications & books", cvTotals + group("publications", "books")],
    ["Intellectual property", ip + iprows],
    ["Funded projects", funding],
    ["Supervision", supervision],
    ["Teaching", teaching],
    ["Editorial leadership", editorial],
    ["Academic administration", rows(service)],
    ["Conferences", conferences],
    ["Recognition", awards],
    ["Memberships", memberships],
    ["Academic profiles", prof],
  ]
    .map(
      ([t, d]) => `<details class="row"><summary>${t}</summary>${d}</details>`,
    )
    .join("")}`,
);
page("404", group("index", "publications", "contact"), "404", "Page not found");
// A Pages error response retains the missing URL in the address bar.
const errorRoot = new URL(base + "/").pathname;
pages["404"] = pages["404"].replace("<head>", '<head><base href="' + esc(errorRoot) + '">');
out("search.js", "window.catalog=" + JSON.stringify(search));
out(
  "sitemap.xml",
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
    search
      .map(
        ([key]) =>
          "<url><loc>" +
          esc(base) +
          "/" +
          (key === "index" ? "" : key + ".html") +
          "</loc></url>",
      )
      .join("") +
    "</urlset>",
);
out(
  "robots.txt",
  "User-agent: *\nAllow: /\nSitemap: " + base + "/sitemap.xml\n",
);
for (const [key, html] of Object.entries(pages)) out(key + ".html", html);
console.log("Generated", Object.keys(pages).length, "pages");
