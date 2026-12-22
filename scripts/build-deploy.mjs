// Builds upload-ready copies of the static site:
//   deploy/public_html - Apache hosting (GoDaddy cPanel); upload its CONTENTS to public_html
//   deploy/cloudflare  - Cloudflare hosting; then run `npx wrangler deploy`
//
//   node scripts/build-deploy.mjs           -> production (search engines allowed)
//   node scripts/build-deploy.mjs --noindex -> keep staging noindex rules
import { cp, mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { renderSite } from "./render.mjs";

const root = process.cwd();
const site = join(root, "site");
const out = join(root, "deploy", "public_html");
const keepNoindex = process.argv.includes("--noindex");

await rm(join(root, "deploy"), { recursive: true, force: true });
await mkdir(out, { recursive: true });

// server.mjs serves /styles.css as visual.css + visual-final.css; reproduce that.
const css = (await readFile(join(site, "visual.css"), "utf8")) + "\n" + (await readFile(join(site, "visual-final.css"), "utf8"));
await writeFile(join(out, "styles.css"), css);

// Pages, main.js and sitemap.xml are generated from content/ (edited in Pages CMS); see scripts/render.mjs.
const rendered = await renderSite(root);
const staticFiles = (await readdir(site)).filter((n) => !["styles.css", "visual.css", "visual-final.css"].includes(n) && !(n in rendered));
const sources = [...staticFiles.map((n) => [n, () => readFile(join(site, n), "utf8")]), ...Object.entries(rendered).map(([n, t]) => [n, async () => t])];

for (const [name, load] of sources) {
  let text = await load();
  if (!keepNoindex && name.endsWith(".html") && name !== "404.html") {
    text = text.replace(/<meta name="robots" content="noindex,nofollow">/g, "");
  }
  if (!keepNoindex && name === "robots.txt") {
    text = "User-agent: *\nAllow: /\n\nSitemap: https://lacelltech.ca/sitemap.xml\n";
  }
  await writeFile(join(out, name), text);
}

await cp(join(root, "public", "assets"), join(out, "assets"), { recursive: true });

await writeFile(join(out, ".htaccess"), `Options -Indexes -MultiViews
DirectoryIndex index.html
ErrorDocument 404 /404.html

<IfModule mod_rewrite.c>
RewriteEngine On

# Force HTTPS and the bare domain (lacelltech.ca)
RewriteCond %{HTTPS} off [OR]
RewriteCond %{HTTP_HOST} ^www\\. [NC]
RewriteCond %{HTTP_HOST} ^(?:www\\.)?(.+)$ [NC]
RewriteRule ^ https://%1%{REQUEST_URI} [L,R=301]

# /page.html -> /page
RewriteCond %{THE_REQUEST} \\s/+([^.\\s?]+)\\.html[\\s?] [NC]
RewriteRule ^ /%1 [L,R=301]

# /page -> page.html
RewriteCond %{REQUEST_FILENAME} !-f
RewriteCond %{REQUEST_FILENAME} !-d
RewriteCond %{DOCUMENT_ROOT}/$1.html -f
RewriteRule ^([^.]+)$ $1.html [L]
</IfModule>

<IfModule mod_headers.c>
<FilesMatch "\\.(jpg|jpeg|png|gif|svg|mp4|ico)$">
Header set Cache-Control "public, max-age=2592000"
</FilesMatch>
<FilesMatch "\\.(html|css|js)$">
Header set Cache-Control "no-cache"
</FilesMatch>
</IfModule>
`);

// Same files for Cloudflare (wrangler.jsonc), minus the Apache-only .htaccess.
const cf = join(root, "deploy", "cloudflare");
await cp(out, cf, { recursive: true, filter: (src) => !src.endsWith(".htaccess") });

console.log(`Built ${out} and ${cf}${keepNoindex ? " (noindex kept)" : ""}`);
