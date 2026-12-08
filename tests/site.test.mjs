import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

for (const name of ["index","services","phone-repair","iphone-repair","samsung-repair","tablet-repair","computer-repair","playstation-5-repair","products","about","contact","repair-quote","faq","privacy","terms"]) {
  test(`${name} is a complete HTML page`, async () => {
    const source = await readFile(`site/${name}.html`, "utf8");
    assert.match(source, /<!doctype html>/i);
    assert.match(source, /<meta name="viewport"/i);
    assert.match(source, /LaCell Tech/i);
  });
}

test("business identity and staging form safety", async () => {
  const source = await readFile("site/index.html", "utf8");
  assert.match(source, /5841 Malden Road/);
  assert.match(source, /519-962-3005/);
  assert.match(source, /lacell-tech-logo\.png/);
  const quote = await readFile("site/repair-quote.html", "utf8");
  assert.match(quote, /data-staging-form/);
});

test("SEO and staging indexing controls exist", async () => {
  const sitemap = await readFile("site/sitemap.xml", "utf8");
  const robots = await readFile("site/robots.txt", "utf8");
  assert.match(sitemap, /lacelltech\.ca/);
  assert.match(robots, /Disallow: \//);
});
