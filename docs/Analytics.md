# Analytics Implementation Plan

## Configurations to prepare after authorization
- GA4 property and cross-domain setup
- Search Console property for lacelltech.ca
- GTM container only if client-approved
- Optional Meta Pixel after privacy review
- Consent controls aligned with actual cookies and tracking

## Event catalogue
- `phone_click`
- `directions_click`
- `repair_quote_start`
- `repair_quote_submit_success`
- `email_click`
- `social_click`
- `product_enquiry`
- `review_click`

## UTM convention
- `utm_source`: traffic platform
- `utm_medium`: referral/paid/social/email
- `utm_campaign`: named campaign
- `utm_content`: creative or CTA variant
- `utm_term`: paid keyword only where relevant

No analytics IDs or tracking claims are active in the current implementation.
