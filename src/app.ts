declare interface Window {
  catalog: string[][];
  works: { authors: string[]; title: string; year: number; domain: string }[];
}
const el = <T extends HTMLElement = HTMLElement>(s: string) =>
  document.querySelector<T>(s)!;
const all = (s: string) =>
  Array.from(document.querySelectorAll<HTMLElement>(s));
const on = (sel: string, fn: () => void) =>
  el(sel)?.addEventListener("click", fn);
const body = document.body;
function toggle(name: string) {
  body.classList.toggle(name);
  try {
    localStorage.setItem(name, String(body.classList.contains(name)));
  } catch {}
}
for (const name of ["dark", "reader"])
  try {
    if (localStorage.getItem(name) === "true") body.classList.add(name);
  } catch {}
on("#theme", () => toggle("dark"));
on("#reading", () => {
  toggle("reader");
  scrollTo(0, 0);
});
on("#print", () => {
  all("main details").forEach((d) => d.setAttribute("open", ""));
  print();
});
const nav = el("nav"),
  menu = el("#menu");
function menus(open: boolean) {
  nav.classList.toggle("show", open);
  menu.setAttribute("aria-expanded", String(open));
}
menus(false);
on("#menu", () => menus(!nav.classList.contains("show")));
document.addEventListener("click", (e) => {
  const target = e.target as HTMLElement;
  for (const d of all("nav details"))
    if (!d.contains(target)) d.removeAttribute("open");
  if (!target.closest("header")) menus(false);
});
const finder = el<HTMLDialogElement>("#finder"),
  input = el<HTMLInputElement>("#finder input");
const anchor = (key: string, title: string) => {
  const a = document.createElement("a");
  a.href = key + ".html";
  a.textContent = title;
  return a;
};
function findPages() {
  const query = input.value.trim().toLowerCase().split(/\s+/);
  const matches = window.catalog.filter((row) =>
    query.every((q) => row.join(" ").toLowerCase().includes(q)),
  );
  el("#hits").replaceChildren(
    ...matches.map(([key, title]) => anchor(key, title)),
  );
  if (!matches.length)
    el("#hits").textContent = "No matches. Try a shorter title or author name.";
}
on("#search", () => {
  findPages();
  finder.showModal();
  input.focus();
});
on("#close", () => finder.close());
input.oninput = findPages;
document.addEventListener("keydown", (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
    e.preventDefault();
    el("#search").click();
  }
  if (e.key === "Escape") {
    for (const d of all("nav details[open]")) {
      d.removeAttribute("open");
      d.querySelector("summary")?.focus();
    }
    if (nav.classList.contains("show")) {
      menus(false);
      menu.focus();
    }
  }
});
on("#photo", () => el<HTMLDialogElement>("#lightbox").showModal());
on("#dismiss", () => el<HTMLDialogElement>("#lightbox").close());
const form = el<HTMLFormElement>("#filters");
if (form) {
  const params = new URLSearchParams(location.search);
  const records = all("#results article");
  let current = Number(params.get("page")) || 1;
  for (const x of Array.from(form.elements) as HTMLInputElement[])
    if (params.has(x.name)) x.value = params.get(x.name)!;
  function refresh() {
    const entries = Array.from(new FormData(form), ([k, v]) => [
      k,
      String(v).trim(),
    ]);
    const query = new URLSearchParams(entries.filter(([, v]) => v));
    const list = records.filter((r) =>
      entries.every(
        ([k, v]) =>
          !v ||
          k === "order" ||
          (k === "q"
            ? (r.textContent + " " + r.dataset.info + " " + r.dataset.publisher)
                .toLowerCase()
                .includes(v.toLowerCase())
            : r.dataset[k] === v),
      ),
    );
    if (query.get("order") === "Oldest") list.reverse();
    const last = Math.ceil(list.length / 8);
    current = Math.max(1, Math.min(Math.floor(current), last));
    el("#results").replaceChildren(...list.slice(current * 8 - 8, current * 8));
    el("#count").textContent = list.length
      ? `${list.length} results · Page ${current} of ${last}`
      : "No results. Clear filters or try another term.";
    el("#pages").replaceChildren(
      ...Array.from({ length: last }, (_, j) => {
        const b = document.createElement("button");
        b.textContent = String(j + 1);
        b.setAttribute("aria-label", "Page " + (j + 1));
        if (current === j + 1) b.setAttribute("aria-current", "page");
        b.onclick = () => {
          current = j + 1;
          refresh();
          el("#count").tabIndex = -1;
          el("#count").focus();
          el("#count").scrollIntoView();
        };
        return b;
      }),
    );
    query.set("page", String(current));
    if (location.protocol !== "file:")
      history.replaceState(null, "", "?" + query);
  }
  form.oninput = () => {
    current = 1;
    refresh();
  };
  form.onsubmit = (e) => e.preventDefault();
  form.onreset = () =>
    setTimeout(() => {
      current = 1;
      refresh();
    }, 0);
  refresh();
}
const stylePicker = el<HTMLSelectElement>("#style");
if (stylePicker)
  stylePicker.onchange = () =>
    all(".citation").forEach(
      (p, j) => (p.hidden = j !== stylePicker.selectedIndex),
    );
async function copyText(value: string) {
  try {
    await navigator.clipboard.writeText(value);
    el("#copied").textContent = "Copied to clipboard.";
  } catch {
    const field = document.createElement("textarea");
    field.value = value;
    field.setAttribute("aria-label", "Select and copy");
    el("#copied").replaceChildren("Copy the selected text manually.", field);
    field.select();
  }
}
on("#copy", () => copyText(el(".citation:not([hidden])").innerText));
on("#share", () => copyText(location.href));
for (const b of all("button[data-place]")) {
  b.onclick = () => {
    all("[data-place]").forEach((x) =>
      x.classList.toggle("active", b.dataset.place === x.dataset.place),
    );
    el("#place").textContent = b.innerText + " · " + b.dataset.note;
  };
  el('circle[data-place="' + b.dataset.place + '"]').onclick = () => b.click();
}
for (const b of all("[data-sensor]"))
  b.onclick = () => {
    all("[data-sensor],.diagram path").forEach((n) =>
      n.classList.toggle(
        "active",
        n === b || n.id === "line" + b.dataset.sensor,
      ),
    );
    el("#route").textContent =
      b.innerText +
      " → Cluster " +
      (Number(b.dataset.sensor) < 3 ? "A" : "B") +
      " → Base station";
  };
el("[data-sensor]")?.click();
if (window.works) {
  const draw = () => {
    const counts: Record<string, number> = {};
    window.works
      .filter((w) =>
        all("#graphFilters select").every((x) => {
          const { name, value } = x as HTMLSelectElement;
          return !value || String(w[name as keyof typeof w]) === value;
        }),
      )
      .forEach((w) =>
        w.authors
          .filter((a) => !a.toLowerCase().includes("shafiqul abidin"))
          .forEach((n) => (counts[n] = (counts[n] || 0) + 1)),
      );
    const entries = Object.entries(counts).sort((a, b) => b[1] - a[1]);
    renderGraph(entries);
    el("#collab").replaceChildren(
      ...entries.map(([n, v]) => anchor("publications", n + " · " + v)),
    );
    all("#collab a").forEach(
      (a, j) =>
        ((a as HTMLAnchorElement).href +=
          "?q=" + encodeURIComponent(entries[j][0])),
    );
    if (!entries.length)
      el("#collab").textContent = "No shared bylines for this selection.";
  };
  el("#graphFilters").onchange = draw;
  draw();
}
const contact = el<HTMLFormElement>("#contact");
if (contact) {
  contact.oninput = (e) => (e.target as HTMLInputElement).setCustomValidity("");
  contact.onsubmit = (e) => {
    e.preventDefault();
    for (const x of contact.querySelectorAll<HTMLInputElement>(
      "input,textarea",
    ))
      if (!x.value.trim()) {
        x.setCustomValidity("Please enter a value.");
        x.reportValidity();
        return;
      }
    const values = Array.from(new FormData(contact).values(), String);
    el("#contact [role=status]").textContent =
      "Draft requested. If no app opened, email s.abidin.cs@amu.ac.in directly. Nothing was sent by this website.";
    location.href =
      "mailto:s.abidin.cs@amu.ac.in?subject=" +
      encodeURIComponent(values[3] + " — " + values[4]) +
      "&body=" +
      encodeURIComponent(values[5] + "\n\n" + values.slice(0, 3).join("\n"));
  };
}
if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const observer = new IntersectionObserver((entries) =>
    entries.forEach(({ target, isIntersecting }) => {
      if (target.matches(".visual")) {
        target.classList.toggle("paused", !isIntersecting);
        return;
      }
      if (!isIntersecting) return;
      observer.unobserve(target);
      const value = target.textContent!,
        total = Number(value.match(/\d+/)?.[0]),
        start = performance.now();
      target.setAttribute("aria-label", value);
      function frame(t: number) {
        const ratio = Math.min(1, Math.max(0, (t - start) / 800));
        target.textContent = value.replace(
          /\d+/,
          String(Math.round(total * (1 - (1 - ratio) ** 3))),
        );
        if (ratio < 1) requestAnimationFrame(frame);
      }
      requestAnimationFrame(frame);
    }),
  );
  all(".metrics strong,.visual").forEach((n) => observer.observe(n));
}

function renderGraph(entries: [string, number][]) {
  const host = el("#links");
  host.replaceChildren();
  if (!entries.length) return;
  const shown = entries.slice(0, 8);
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 720 420");
  svg.setAttribute("role", "img");
  svg.setAttribute(
    "aria-label",
    "Up to eight most frequent shared bylines. The full linked list follows.",
  );
  function mark(
    tag: string,
    props: Record<string, number | string>,
    text = "",
  ) {
    const node = document.createElementNS(svg.namespaceURI, tag);
    for (const [k, v] of Object.entries(props)) node.setAttribute(k, String(v));
    node.textContent = text;
    svg.appendChild(node);
  }
  shown.forEach(([name, count], index) => {
    const offset = (index * 2 * Math.PI) / shown.length;
    const x = 360 + 215 * Math.cos(offset),
      y = 201 + 155 * Math.sin(offset);
    mark("line", {
      x1: 360,
      y1: 201,
      x2: x,
      y2: y,
      stroke: "#529590",
      "stroke-width": Math.min(6, count),
    });
    mark("circle", {
      cx: x,
      cy: y,
      r: 13 + Math.min(7, count),
      fill: "#196e6d",
    });
    mark("text", { x, y: y + 5, fill: "white" }, String(count));
    mark(
      "text",
      { x, y: y + 38, fill: "currentColor" },
      name.length > 24 ? name.slice(0, 21) + "…" : name,
    );
  });
  mark("circle", { cx: 360, cy: 201, r: 50, fill: "#152e51" });
  mark("text", { x: 360, y: 206, fill: "white" }, "Dr. Abidin");
  host.appendChild(svg);
}
