# Corrective Visual QA

## Automated viewport check
Tested 1920, 1440, 1280, 768, 390 and 360 px across the homepage, services, products, about, contact, quote, FAQ and three service pages.

Initial result:
- No broken page images detected.
- No horizontal overflow on 1920, 1440, 768, 390 or 360 px.
- A desktop overflow was identified on contact and quote layouts at 1280 px and corrected by changing percentage grids to minmax columns.
- Recheck required after server reload.

## Visual notes
- Real Wix brand logo is extracted and used.
- Stock-style illustrative photographs are not represented as actual LaCell store or technician photography.
- Contact and quote forms are explicitly staging-only and do not send or store enquiries.
- The Google rating and review count remain supplied data requiring live GBP revalidation.
- The embedded Google Map is functional but may be blocked in some restricted browser environments.
