import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

test("homepage contains primary business details", async () => {
  const source = await readFile("src/app/page.tsx", "utf8");
  assert.match(source, /5841 Malden Road/);
  assert.match(source, /519-962-3005/);
  assert.match(source, /Request a repair quote/);
});

test("quote API exists and validates required fields", async () => {
  const source = await readFile("src/app/api/quote/route.ts", "utf8");
  assert.match(source, /Required fields missing/);
  assert.match(source, /clean\.name/);
});

test("technical SEO files exist", async () => {
  const sitemap = await readFile("src/app/sitemap.ts", "utf8");
  const robots = await readFile("src/app/robots.ts", "utf8");
  assert.match(sitemap, /lacelltech\.ca/);
  assert.match(robots, /sitemap\.xml/);
});
