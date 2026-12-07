# Accessibility and Security Notes

## Implemented baseline
- Semantic landmark structure
- Keyboard-accessible links and forms
- Responsive layouts
- Visible form labels
- Reduced marketing dependence on text in images
- Server-side quote field validation and length limits
- Environment-safe default with no committed credentials
- Powered-by header disabled

## Remaining validation
- Automated Lighthouse audit
- Keyboard-only navigation test
- Screen-reader headings and form labels test
- Contrast validation across yellow-on-light and light-on-dark text
- Email delivery, rate limiting and spam protection implementation
- Security headers and production HTTPS configuration

## Security requirements before launch
- Add CAPTCHA or a bot-resistant provider if supported by the client mail platform
- Add rate limiting at hosting/API edge
- Add secure email notification provider
- Add privacy policy consent text aligned with final analytics use
- Configure CSP, HSTS, X-Content-Type-Options and frame protections at production host
