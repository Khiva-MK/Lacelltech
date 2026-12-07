# Website Architecture

- `/` — homepage
- `/services` — repair and technology services overview
- `/products` — retail and accessory enquiry overview
- `/about` — business and local identity
- `/repair-quote` — validated repair request form
- `/contact` — location and contact information
- `/faq` — frequently asked questions
- `/privacy` — privacy policy
- `/terms` — terms of use
- `/api/quote` — server-side quote validation endpoint

The implementation uses static generation where possible and server-side Next.js routing. Dedicated service URLs should be added only after exact services are confirmed.
