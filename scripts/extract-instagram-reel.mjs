import { chromium } from 'playwright';
import fs from 'node:fs/promises';

const reelUrl = process.argv[2] || 'https://www.instagram.com/reel/DePrOHzOOQj/';
const output = process.argv[3] || 'public/assets/lacell-official-reel.mp4';
const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
const page = await context.newPage();
await page.goto(reelUrl, { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.waitForTimeout(7000);
const videoUrl = await page.evaluate(() => {
  const html = document.documentElement.innerHTML;
  const marker = 'video_versions';
  const markerIndex = html.indexOf(marker);
  if (markerIndex < 0) return null;
  const start = html.indexOf('[', markerIndex);
  let depth = 0;
  let end = -1;
  for (let i = start; i < html.length; i++) {
    if (html[i] === '[') depth++;
    if (html[i] === ']') { depth--; if (depth === 0) { end = i + 1; break; } }
  }
  if (end < 0) return null;
  try { const versions = JSON.parse(html.slice(start, end)); return versions[0]?.url || null; } catch { return null; }
});
if (!videoUrl) throw new Error('No public reel video URL found');
const response = await context.request.get(videoUrl, { headers: { referer: 'https://www.instagram.com/', origin: 'https://www.instagram.com' }, timeout: 120000 });
if (!response.ok()) throw new Error(`Reel download failed: ${response.status()}`);
await fs.mkdir('public/assets', { recursive: true });
await fs.writeFile(output, await response.body());
console.log(`Downloaded ${output}: ${response.headers()['content-type']}`);
await browser.close();
