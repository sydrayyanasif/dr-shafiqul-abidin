import { launch } from "./browser.mjs";
import fs from "node:fs";
import assert from "node:assert/strict";
const b = await launch(),
  p = await b.newPage({
    reducedMotion: "reduce",
    permissions: ["clipboard-read", "clipboard-write"],
  });
const host = "http://127.0.0.1:4173/";
const goto = (k) => p.goto(host + k + ".html");
const errors = [],
  violations = [],
  overflows = [];
p.on("pageerror", (e) => errors.push(e.message));
p.on("console", (m) => {
  if (m.type() === "error") errors.push(m.text());
});
const pages = fs.readdirSync("dist").filter((k) => k.endsWith(".html"));
const widths = [
  320, 375, 390, 430, 768, 1024, 1080, 1191, 1280, 1440, 1920, 2560,
];
p.setDefaultTimeout(4000);
try {
  for (const key of pages) {
    const response = await p.goto(host + key);
    assert.equal(response.status(), 200);
    await p.evaluate(() => document.fonts.ready);
    for (const width of /^(work-|ip-|area-)/.test(key) ? [320, 1440] : widths) {
      await p.setViewportSize({ width, height: 900 });
      const overflow = await p.evaluate(
        () => document.documentElement.scrollWidth - innerWidth,
      );
      if (overflow) overflows.push([key, width, overflow]);
    }
    if (!/^(work-|ip-|area-)/.test(key) || key.startsWith("work-vertidax")) {
      await p.addScriptTag({ path: "node_modules/axe-core/axe.min.js" });
      const v = await p.evaluate(async () =>
        (
          await window.axe.run({
            runOnly: {
              type: "tag",
              values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"],
            },
          })
        ).violations.map((x) => [
          x.id,
          x.nodes.map((y) => y.target).slice(0, 3),
        ]),
      );
      if (v.length) violations.push([key, v]);
    }
  }
  await goto("index");
  await p.keyboard.press("Tab");
  assert.equal(
    await p.evaluate(() => document.activeElement.className),
    "skip",
  );
  await p.keyboard.press("Control+k");
  await p.fill("#finder input", "3718");
  await p.click('#hits a[href*="vertidax"]');
  await p.selectOption("#style", "IEEE");
  await p.click("#copy");
  assert.match(
    await p.evaluate(() => navigator.clipboard.readText()),
    /VertiDaX/i,
  );
  for (const format of ["ris", "bib"]) {
    const [d] = await Promise.all([
      p.waitForEvent("download"),
      p.click('a[download][href$=".' + format + '"]'),
    ]);
    assert.ok(d.suggestedFilename().endsWith(format));
  }
  await goto("publications");
  await p.fill("[name=q]", "10.7717/peerj-cs.3718");
  assert.equal(await p.locator("#results article").count(), 1);
  await p.fill("[name=q]", "xyznoresults");
  assert.match(await p.innerText("#count"), /No results/);
  await p.click("[type=reset]");
  await p.click('[aria-label="Page 2"]');
  await p.selectOption("[name=domain]", "AI");
  assert.ok(await p.locator("[data-domain=AI]").count());
  await goto("about");
  await p.click('button[data-place="1"]');
  assert.match(await p.innerText("#place"), /Oman/);
  await goto("network");
  await p.click('[data-sensor="5"]');
  assert.match(await p.innerText("#route"), /Cluster B/);
  await goto("impact");
  await p.selectOption("#graphFilters [name=year]", "2026");
  assert.ok(await p.locator("#collab a").count());
  await goto("gallery");
  await p.click("#photo");
  assert.ok(await p.isVisible("#lightbox"));
  await p.keyboard.press("Escape");
  await p.click("#theme");
  assert.equal(await p.getAttribute("body", "class"), "dark");
  await p.setViewportSize({ width: 375, height: 812 });
  await p.click("#menu");
  await p.locator("nav summary").first().click();
  await p.click('nav a[href="journey.html"]');
  await p.locator("main summary").first().click();
  await goto("contact");
  await p.click("#contact button");
  assert.ok(await p.isVisible(":invalid"));
  await p.evaluate(() => {
    for (const x of document.querySelectorAll("form input,textarea"))
      x.value = x.type === "email" ? "test@example.org" : "test";
  });
  await p.click("#contact button");
  assert.match(await p.innerText("#contact [role=status]"), /Nothing was sent/);
  await goto("index");
  const [pdf] = await Promise.all([
    p.waitForEvent("download"),
    p.click(".hero a[download]"),
  ]);
  assert.match(pdf.suggestedFilename(), /\.pdf$/);
  console.log("Interaction tests passed");
} finally {
  console.log(
    JSON.stringify({
      pages: pages.length,
      widths,
      errors,
      violations,
      overflows,
    }),
  );
  await b.close();
}
assert.deepEqual([errors, overflows, violations], [[], [], []]);
