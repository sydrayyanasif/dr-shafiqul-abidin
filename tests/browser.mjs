import { chromium } from "playwright";
import chrome from "@sparticuz/chromium";
export const executablePath =
  process.env.CHROME_PATH || (await chrome.executablePath());
export const launch = () =>
  chromium.launch({
    executablePath,
    args: ["--no-sandbox", "--disable-dev-shm-usage", "--disable-gpu"],
  });
