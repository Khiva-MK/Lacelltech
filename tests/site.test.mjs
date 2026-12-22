import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { renderSite } from "../scripts/render.mjs";

const site = await renderSite();
const pages = ["index", "services", "phone-repair", "iphone-repair", "samsung-repair", "tablet-repair", "computer-repair", "playstation-5-repair", "products", "about", "contact", "repair-quote", "faq", "privacy", "terms"];

for (const name of pages) {
  test(`${name} is a complete HTML page`, () => {
    const source = site[`${name}.html`];
    assert.ok(source, `${name}.html was not generated`);
    assert.match(source, /<!doctype html>/i);
    assert.match(source, /<meta name="viewport"/i);
    assert.equal(source.match(/<h1[ >]/g)?.length, 1, "exactly one h1");
    assert.match(source, /<footer class="footer">/);
    assert.match(source, /<link rel="canonical" href="https:\/\/lacelltech\.ca\//);
  });
}

test("business identity and working forms", () => {
  assert.match(site["index.html"], /5841 Malden Road/);
  assert.match(site["index.html"], /519-962-3005/);
  assert.match(site["index.html"], /lacell-tech-logo\.png/);
  assert.match(site["repair-quote.html"], /data-enquiry-form="repair-quote"/);
  assert.match(site["contact.html"], /data-enquiry-form="contact"/);
});

test("services menu is generated from the repair pages", () => {
  const menu = JSON.parse(site["main.js"].match(/\/\*MENU\*\/(.*?)\/\*END\*\//)[1]);
  assert.deepEqual(menu.map((m) => m.href), ["/iphone-repair", "/samsung-repair", "/tablet-repair", "/computer-repair", "/playstation-5-repair"]);
});

test("text from the CMS is escaped", () => {
  assert.doesNotMatch(site["index.html"], /Phone & Computer/);
  assert.match(site["index.html"], /Phone &amp;<br><span>Computer Repair<\/span>/);
});

test("SEO and staging indexing controls exist", async () => {
  assert.match(site["sitemap.xml"], /lacelltech\.ca\/iphone-repair/);
  assert.match(await readFile("site/robots.txt", "utf8"), /Disallow: \//);
});
