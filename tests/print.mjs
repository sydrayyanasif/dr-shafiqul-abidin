import { launch } from "./browser.mjs";
import { resolve } from "node:path";
import fs from "node:fs";
const b = await launch(),
  p = await b.newPage({
    viewport: { width: 1200, height: 630 },
    reducedMotion: "reduce",
  });
await p.goto("file://" + resolve("dist/index.html"));
await p.addStyleTag({
  content:
    "header,.stats,.featured,footer,.quick,.mission,.actions{display:none!important}.intro{height:630px;align-content:center}.intro h1{font-size:99px}",
});
await p.evaluate(() => document.fonts.ready);
await p.screenshot({ path: "public/social.png" });
await p.goto("file://" + resolve("dist/cv.html"));
const papers = JSON.parse(fs.readFileSync("data/papers.json")),
  profiles = JSON.parse(fs.readFileSync("data/profiles.json"));
await p.evaluate(
  ({ papers, profiles }) => {
    const items = Array.from(document.querySelectorAll("main details"));
    const block = (j, title) =>
      "<h2>" +
      (title || items[j].querySelector("summary").textContent) +
      "</h2>" +
      items[j].innerHTML.replace(/<summary>.*?<\/summary>/, "");
    const top =
      '<h1>Dr. Shafiqul Abidin</h1><b>Associate Professor · Department of Computer Science</b><p>Aligarh Muslim University · Aligarh 202002, Uttar Pradesh, India</p><a href="mailto:s.abidin.cs@amu.ac.in">s.abidin.cs@amu.ac.in</a> &nbsp; / &nbsp; <a href="' +
      profiles[0].url +
      '">AMU faculty profile</a>';
    const refs = papers
      .filter((p) =>
        /vertidax|clinical predictive|enhancing anomaly|contextual cluster|quantum machine learning/i.test(
          p.title,
        ),
      )
      .map(
        (p) =>
          "<p><b>" +
          p.title +
          "</b><br>" +
          p.venue +
          " · " +
          p.year +
          ' · <a href="https://doi.org/' +
          p.doi +
          '">' +
          p.doi +
          "</a></p>",
      )
      .join("");
    const pages = [
      top + block(0) + block(1) + block(2) + block(12),
      block(3) +
        "<h2>Selected publications</h2>" +
        refs +
        "<h2>Intellectual property</h2><p>Eight IP records reported, four national and four international. Documented filings include Australian innovation patents 2021106066 and 2020101171 and Indian applications 202041014970 and 202041017824. Current legal status remains unverified.</p>" +
        block(5) +
        block(6),
      block(7) +
        block(8) +
        block(9) +
        block(10) +
        block(11) +
        "<h2>Research profiles</h2>" +
        profiles
          .slice(1, 6)
          .map(
            (x) =>
              '<a href="' +
              x.url +
              '">' +
              x.title +
              (x.title === "Google Scholar" ? " search" : "") +
              "</a>",
          )
          .join(" &nbsp; / &nbsp; "),
    ];
    document.body.innerHTML = pages
      .map(
        (s, j) =>
          '<section class="sheet"><div class="label">ACADEMIC CV &nbsp; / &nbsp; ' +
          ["BACKGROUND", "RESEARCH", "ACADEMIC SERVICE"][j] +
          "</div>" +
          s +
          '<div class="foot">DR. SHAFIQUL ABIDIN &nbsp; · &nbsp; CV-REPORTED TOTALS &nbsp; / &nbsp; ' +
          (j + 1) +
          " OF 3</div></section>",
      )
      .join("");
    document.querySelectorAll(".actions,svg").forEach((n) => n.remove());
  },
  { papers, profiles },
);
await p.addStyleTag({
  content:
    "@page{size:A4;margin:0}body{font:9.6pt/1.36 Inter;color:#162943!important}.sheet{height:296mm;padding:15mm 18mm;break-after:page;position:relative}.sheet:last-child{break-after:auto}.label,.foot{color:#176b67!important;font:bold 9pt Manrope;letter-spacing:1.5px;border-top:2px solid #c49d5c;padding-top:10px;margin-bottom:14px}.sheet:nth-child(3){font-size:9.2pt}.foot{position:absolute;bottom:8mm;left:18mm;right:18mm;font-size:8pt}h1{font-size:32pt;margin-bottom:10px}h2,.sheet h2{font-size:17pt;margin:14px 0 7px;color:#0d6260!important}h3,.row h3{font:bold 10pt Inter;margin:3px 0}.row{padding:4px 0;border:0}.row p,p,ul{margin:3px 0 7px}a{color:#106965!important;text-decoration:underline}",
});
await p.evaluate(() => document.fonts.ready);
await p.pdf({
  path: "public/Shafiqul-Abidin-CV.pdf",
  preferCSSPageSize: true,
  printBackground: true,
});
await b.close();
for (const key of ["social.png"])
  fs.copyFileSync("public/" + key, "dist/" + key);
