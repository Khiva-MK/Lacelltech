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

## Publishing

- Hosting: Cloudflare Worker `lacelltech` (wrangler.jsonc), serving `deploy/cloudflare`.
- Every push to `master` on GitHub (Khiva-MK/Lacelltech) builds and deploys automatically via Workers Builds:
  build `node scripts/build-deploy.mjs`, deploy `npx wrangler deploy`.
- Photos and videos are edited by the store in Pages CMS (app.pagescms.org), configured in `.pages.yml`.
  Uploads go to `public/assets`; replacing a file under the same name updates every page using it.
