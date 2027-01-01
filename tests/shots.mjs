import { launch } from "./browser.mjs";
const browser = await launch();
const p = await browser.newPage({ reducedMotion: "reduce" });
p.on("pageerror", console.error);
for (const [width, height, name] of [
  [1440, 1080, "Desktop"],
  [768, 1024, "Tablet"],
  [390, 844, "Mobile"],
]) {
  await p.setViewportSize({ width, height });
  await p.goto("http://127.0.0.1:4173/");
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: "docs/" + name + ".png" });
}
await browser.close();
