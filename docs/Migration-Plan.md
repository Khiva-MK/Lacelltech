# Domain Migration Plan — Draft, no production changes

## Required access before change
- `.com` and `.ca` registrar credentials
- DNS provider access
- Wix publishing/hosting access
- Search Console properties
- Google Business Profile manager access
- Email DNS and mailbox provider access

## Planned sequence
1. Export DNS records and take screenshots of all current production records.
2. Verify `.ca` ownership and intended registrar.
3. Prepare hosting and HTTPS on the new domain.
4. Build and test old-to-new URL mapping in a staging environment.
5. Add only confirmed 301 mappings; retain unmatched legacy pages only if relevant content exists.
6. Redirect www and non-www variants to a single canonical domain.
7. Preserve MX, SPF, DKIM and DMARC unchanged.
8. Verify old and new domains in Search Console.
9. Submit a sitemap and monitor 404 and index coverage.
10. Update Google Business Profile and public social links only after approval.
11. Keep old-domain redirects for at least one year.

## Rollback
- Revert DNS or host target to the prior configuration.
- Restore prior DNS zone export.
- Remove redirects if a site-level rollback is required.
- Do not cancel old domain or Wix hosting during the first monitoring period.
