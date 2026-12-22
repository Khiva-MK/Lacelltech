# LaCell Tech Website

Modern Next.js 16 website for LaCell Tech, 5841 Malden Road, Unit 150, LaSalle, Ontario.

## Run locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Production build

```bash
npm run build
npm start
```

## Important implementation notes

- Quote and contact forms POST to `/api/enquiry` (src/worker.js), which emails lacelltech@gmail.com via Cloudflare Email Routing. The address must be a verified Email Routing destination.
- No appointment availability is represented as confirmed.
- Existing Wix content, profile ratings and social information require client confirmation before publication.
- `.com` to `.ca` migration must be authorized before DNS or redirects are changed.
- Confirm `lacelltech@gmail.com` versus `info@lacelltech.ca` before public contact-email use.

## Business facts used

- Address: 5841 Malden Road, Unit 150, LaSalle, Ontario N9H 1S3
- Phone: 519-962-3005
- Listed hours from the existing Wix site: Mon–Fri 10 AM–7 PM; Sat 11 AM–5 PM
- Sunday: not confirmed

## Publishing and editing

- Hosting: Cloudflare Worker `lacelltech` (wrangler.jsonc), serving `deploy/cloudflare`.
- Every push to `master` on GitHub (Khiva-MK/Lacelltech) builds and deploys automatically via Workers Builds:
  build `node scripts/build-deploy.mjs`, deploy `npx wrangler deploy`.
- The store edits text and photos in Pages CMS (app.pagescms.org); the editing forms are defined in `.pages.yml`.
- Pages are generated, not hand-written:
  - `content/settings.json`: business details used on every page (phone, address, hours, links).
  - `content/pages/*.json`: one file per page (home, about, services, products, contact, faq, repair-quote, privacy, terms).
  - `content/repairs/*.json`: repair pages; the file name is the URL (`xbox-repair.json` → `/xbox-repair`). They also feed the Services menu in `site/main.js` and `sitemap.xml`.
  - `scripts/render.mjs`: the page layouts (shared header and footer included). Change design and markup here.
  - `site/`: CSS, `main.js`, `404.html` and `robots.txt`, copied as-is. Photos and videos live in `public/assets`.
- Preview locally with `npm run dev`: content is re-read on every request. Run `npm test` before pushing.
