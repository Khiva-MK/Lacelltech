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

- The repair quote API validates submissions but does not send email or store data until client-approved delivery is configured.
- No appointment availability is represented as confirmed.
- Existing Wix content, profile ratings and social information require client confirmation before publication.
- `.com` to `.ca` migration must be authorized before DNS or redirects are changed.
- Confirm `lacelltech@gmail.com` versus `info@lacelltech.ca` before public contact-email use.

## Business facts used

- Address: 5841 Malden Road, Unit 150, LaSalle, Ontario N9H 1S3
- Phone: 519-962-3005
- Listed hours from the existing Wix site: Mon–Fri 10 AM–7 PM; Sat 11 AM–5 PM
- Sunday: not confirmed
