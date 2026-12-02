# Verification record — 29 November 2026

## Automated checks

12 Node test cases pass. They exercise:

- Four main pages and `.html` aliases with server-rendered shared navigation.
- CSS, browser JavaScript, all three local WebP images and the favicon.
- Security headers and removal of the Express identification header.
- Concept catalog API.
- Correct W/Wh arithmetic, conversion loss and smallest suitable product choice.
- Missing/duplicate/unknown device inputs, inherited property names and invalid durations.
- Explicit demo enquiry semantics.
- Field-specific invalid enquiry feedback, consent and honeypot checks.
- Contact request limiting.
- Page and API 404 status codes.
- Invalid JSON and oversized requests.
- Optional email provider success/failure using a stub; no real email was sent.

## Browser checks completed

The site was opened in Chrome through the managed local preview.

- Home hero and About layout inspected at a desktop viewport of about 1363 CSS pixels.
- About page showed no horizontal overflow or broken loaded images in the inspected viewport.
- Default power planner selection returned KORA One: 77 W, 308 Wh for four hours, 363 Wh estimated required battery capacity, about 11.3 hours illustrative runtime on the suggested model.
- Gallery Everyday filter showed one perspective; All moments restored the full gallery.
- A gallery image opened with the expected modal title/description and closed using its button.
- KORA One comparison link opened Contact with KORA One selected.
- A fictional enquiry passed validation and displayed the explicit no-send/no-storage demo result.
- Browser extension metadata errors were observed from a Chrome extension; these were not application script errors.

## Remaining checks

- A physical-phone/mobile viewport session and complete keyboard/screen-reader audit have not been completed. Responsive CSS is implemented at 1100, 800 and 560 px breakpoints.
- The optional live email provider path has only been tested with a stub.
- No new GitHub repository has been created or pushed yet; creating the repository requires browser sign-in, which was not present.
- No Render production deployment has been created or verified. Render connection was declined; instructions and render.yaml are included for deployment in the user's account.
- No assignment group message has been sent; the destination has not been specified.

Local preview URLs are development previews, not a replacement for the required public Render link.
