import * as icons from "lucide";
import { geoNaturalEarth1, geoPath } from "d3-geo";
import { feature } from "topojson-client";
import { readFileSync } from "node:fs";
export function icon(name: string) {
  const nodes = icons[name as keyof typeof icons] as [
    string,
    Record<string, string>,
  ][];
  return (
    '<svg aria-hidden="true" class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' +
    nodes
      .map(
        ([tag, attrs]) =>
          "<" +
          tag +
          " " +
          Object.entries(attrs)
            .map(([k, v]) => k + '="' + v + '"')
            .join(" ") +
          "/>",
      )
      .join("") +
    "</svg>"
  );
}
export const logo = (color: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 68 58" fill="${color}"><text x="2" y="47" font-family="Georgia,serif" font-size="53" letter-spacing="-7">SA</text><path d="M32 7L49 4L62 17" fill="none" stroke="${color}"/><circle cx="32" cy="7" r="2"/><circle cx="49" cy="4" r="3"/><circle cx="62" cy="17" r="2"/></svg>`;
export function wave() {
  let seed = 728;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  let a = "",
    b = "";
  const points: number[][] = [];
  for (let i = 0; i < 250; i++) {
    const x = rand() * 1000,
      y = 317 + 96 * Math.sin(x / 83) + (rand() - 0.5) * (145 + x * 0.29);
    for (const [u, v] of points)
      if (Math.hypot(x - u, y - v) < 81)
        a += `M${x | 0} ${y | 0}L${u | 0} ${v | 0}`;
    points.push([x, y]);
    b += `<circle cx="${x | 0}" cy="${y | 0}" r="${i % 8 ? 1.5 : 3}" fill="${i % 9 ? "#52e1e0" : "#ffcf79"}"/>`;
  }
  let c = "";
  for (let i = 0; i < 27; i++)
    c += `M0 ${295 + i * 2} Q170 ${520 - i * 13} 355 315 T690 ${340 + i * 3} T1090 ${65 + i * 9}`;
  return `<svg class="wave" viewBox="0 0 1000 650" aria-hidden="true"><g fill="none" stroke="#31bbb9"><path d="${a}" opacity=".4" stroke-width=".75"/><path d="${c}" opacity=".24" stroke-width=".8"/></g><g class="spark">${b}</g></svg>`;
}
export const portrait = `<figure class="faculty"><img src="portrait.jpg" width="260" height="320" alt="Dr. Shafiqul Abidin in a dark suit, glasses and striped tie"><figcaption><span>Dr. Shafiqul Abidin</span>Associate Professor · AMU</figcaption></figure>`;
export function map() {
  const atlas = JSON.parse(
    readFileSync("node_modules/world-atlas/countries-110m.json", "utf8"),
  );
  const geo = feature(atlas, atlas.objects.countries);
  const proj = geoNaturalEarth1().fitExtent(
    [
      [10, 10],
      [880, 420],
    ],
    geo,
  );
  const markers: [string, number, number, string][] = [
    ["India", 78, 22, "Academic employment and national IP records"],
    ["Oman", 57, 21, "College of Technology"],
    ["Saudi Arabia", 44, 24, "Academic employment"],
    ["Australia", 134, -25, "Two innovation patent records"],
    ["Germany", 10, 51, "Wireless network filing reported by AMU"],
    ["Canada", -106, 56, "Copyright reported by AMU"],
  ];
  return `<h2>International experience</h2><p>Teal marks employment. Gold marks intellectual property jurisdictions. India appears in both groups. Filings do not indicate travel.</p><svg class="map" viewBox="0 0 900 430" role="img" aria-label="World map of the countries listed below"><path fill="currentColor" opacity=".21" d="${geoPath(proj)(geo)}"/>${markers
    .map(([name, x, y], i) => {
      const [a, b] = proj([x, y])!;
      return `<circle cx="${a}" cy="${b}" r="8" fill="${i < 3 ? "#168580" : "#b37a18"}" stroke="${i ? "white" : "#ce9233"}" stroke-width="3" data-place="${i}"><title>${name}</title></circle>`;
    })
    .join(
      "",
    )}</svg><div class="actions">${markers.map(([n, , , d], i) => `<button data-place="${i}" data-note="${d}">${n}</button>`).join("")}</div><p id="place" aria-live="polite">Select a country for details.</p><noscript>${markers.map(([n, , , d]) => n + " — " + d).join("<br>")}</noscript>`;
}
export function sensor() {
  return `<p>Conceptual illustration · Choose a sensor to trace its route to the base station. The highlighted cluster head collects readings from nearby sensors and forwards them together, reducing the number of long-distance transmissions.</p><svg viewBox="0 0 600 340" class="diagram" aria-label="Two clusters of three sensors connected to one base station" role="img">${Array.from({ length: 6 }, (_, i) => `<path id="line${i}" d="M${50 + i * 100} 275 L${i < 3 ? 150 : 450} 150 L300 50"/><circle cx="${50 + i * 100}" cy="275" r="19"/><text x="${50 + i * 100}" y="281">${i + 1}</text>`).join("")}${[
    [300, 50, "Base station"],
    [150, 150, "Cluster A"],
    [450, 150, "Cluster B"],
  ]
    .map(
      ([x, y, n]) =>
        `<rect x="${Number(x) - 70}" y="${Number(y) - 22}" width="140" height="44" rx="7"/><text x="${x}" y="${Number(y) + 6}">${n}</text>`,
    )
    .join(
      "",
    )}</svg><div class="actions">${Array.from({ length: 6 }, (_, i) => `<button data-sensor="${i}">Sensor ${i + 1}</button>`).join("")}</div><p id="route" aria-live="polite"></p>`;
}
