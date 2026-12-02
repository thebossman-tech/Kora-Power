# KORA — Your world. Uninterrupted.

A four-page product website for a fictional portable-energy brand. Built as a portfolio and coursework project by Ogundijo Olatunbosun, using Node.js, Express, EJS, HTML, CSS and browser JavaScript.

**Deployment status:** Source prepared for GitHub and Render. A Render production URL has not yet been created or verified. Replace this status with the verified URLs after deployment.

## Why this concept

KORA connects a practical everyday problem with a premium product experience. It demonstrates the kind of work a small business could commission: clear brand presentation, responsive pages, product comparison, interactive discovery and enquiry handling. All products, specifications and imagery are illustrative. There are no invented sales figures, testimonials, certifications or real products for sale.

## Assignment coverage

| Requirement                        | Implementation                                                    |
| ---------------------------------- | ----------------------------------------------------------------- |
| Product website                    | KORA portable power stations                                      |
| Index/Home                         | `views/index.html` at `/`, `/index`, `/index.html`                |
| About                              | `views/about.html` at `/about`, `/about.html`                     |
| Gallery                            | `views/gallery.html` at `/gallery`, `/gallery.html`               |
| Contact                            | `views/contact.html` at `/contact`, `/contact.html`               |
| Node.js/Express backend and server | `server.js`                                                       |
| GitHub                             | Complete source and commands below                                |
| Render                             | `render.yaml`, Node version, health endpoint and deployment guide |
| Group submission                   | Share the verified GitHub and Render URLs after deployment        |

The 404 template is an error page, not an additional main navigation page.

## Run locally

Install **Node.js 24 LTS**. Open this folder in VS Code, then open its terminal:

```bash
npm ci
npm start
```

Visit **http://localhost:3000**. Stop with Ctrl+C.

For automatic server restarts while learning:

```bash
npm run dev
```

For tests:

```bash
npm test
```

There is no frontend build step and no database setup. Do not use Live Server or open the `.html` templates directly: Express must render the EJS includes and template data.

## Files to understand first

```text
kora-power/
  server.js                Express setup, routes and enquiry endpoint
  catalog.js               Concept products and power calculation
  package.json             Dependencies and npm commands
  package-lock.json        Exact dependency versions
  render.yaml              Render deployment blueprint
  views/
    index.html             Home and power planner
    about.html             Brand story and developer introduction
    gallery.html           Filterable images and comparison table
    contact.html           Enquiry form and FAQs
    404.html               Friendly error page
    partials/
      header.ejs           Shared HTML head and navigation
      footer.ejs           Shared footer and image dialog
  public/
    styles.css             Responsive visual design
    app.js                 Browser interactions and API requests
    assets/                Optimised WebP images and favicon
  test/
    app.test.js            Route, validation, calculation and delivery tests
  docs/
    LEARNING.md            Guided explanation and practice exercises
    DEPLOYMENT.md          GitHub and Render walkthrough
    ASSETS.md              Image provenance and generation briefs
```

The page files have `.html` extensions to match the assignment, but contain EJS template tags rendered by Express. EJS avoids repeating the same header and footer four times. Browser visitors receive ordinary HTML.

## Working interactions

- Mobile navigation with expanded state and Escape handling.
- Gallery category filters and image enlargement using a native accessible dialog.
- A product comparison table with enquiry links that preselect a product.
- Power planner posting device IDs and duration to an Express API.
- Client and server validation for the enquiry form, plus a honeypot and request limits.
- Success, validation, connection and delivery error states.
- Native collapsible FAQ answers and a useful 404 page.
- Responsive layouts, visible keyboard focus, skip link and reduced-motion support.

## API routes

| Method | Route                 | Purpose                                              |
| ------ | --------------------- | ---------------------------------------------------- |
| GET    | `/health`             | Deployment health check                              |
| GET    | `/api/products`       | Illustrative product and device data                 |
| POST   | `/api/power-estimate` | Calculate energy needs and concept match             |
| POST   | `/api/enquiries`      | Validate an enquiry; demo or optional email delivery |

Example power request:

```json
{ "devices": ["laptop", "router"], "hours": 4 }
```

65 W + 12 W = 77 W. Four hours needs 308 Wh. At an assumed 85% usable capacity, the battery needs about 363 Wh; the smallest matching concept is KORA One. These are constant-load illustrative estimates, not real hardware specifications or engineering advice.

## Contact form: honest by default

Without email credentials, the form runs in **demo mode**. It sends data to Express for validation and returns a message saying that nothing was sent or stored. Use fictional details. The page clearly states this before submission. Real development enquiries can use the developer's `mailto:` link.

Optional live delivery is implemented with Resend. This was tested with a mocked provider, not a live email account. To enable it, configure all three server environment variables in Render:

- `RESEND_API_KEY`: your provider secret
- `CONTACT_FROM`: a sender approved by your provider, for example `KORA Website <hello@your-verified-domain.com>`
- `CONTACT_TO`: the inbox that should receive enquiries

When all three are set, the UI describes live email delivery. The server returns `202 Accepted` only when the provider accepts the request; this is not a guarantee of inbox delivery. The app does not keep a database copy. Never commit secrets. To load a local `.env`, copy `.env.example`, fill it, then run `node --env-file=.env server.js`; the normal `npm start` uses environment variables already supplied by Render.

The in-memory rate limiter suits one coursework instance. A real multi-instance deployment needs a shared limiter store and a reviewed contact/privacy policy.

## GitHub and Render

See `docs/DEPLOYMENT.md` for the complete walkthrough. Quick settings:

| Setting               | Value                                         |
| --------------------- | --------------------------------------------- |
| Repository suggestion | `kora-power`                                  |
| Render service        | Web Service, not Static Site                  |
| Runtime               | Node                                          |
| Branch                | `main`                                        |
| Root directory        | Leave blank when these files are at repo root |
| Build command         | `npm ci`                                      |
| Start command         | `npm start`                                   |
| Health check path     | `/health`                                     |
| Node version          | 24                                            |

No paid service or database is required for this demo. Render's free plan is subject to account availability and limits; a free service can sleep after idle time and take around a minute to wake. Check the current dashboard plan before creating it.

## Verification

`npm test` checks the four pages and `.html` aliases, EJS rendering, static images, headers, product API, power arithmetic, invalid requests, enquiry validation, demo semantics, rate limiting, 404s and optional email provider success/failure using a stub. It never sends a real email.

Browser QA results are recorded in `docs/VERIFICATION.md` after inspection. Live GitHub/Render checks remain separate from local tests.

## Explain it in your portfolio

> KORA is a four-page portable-energy concept website combining responsive brand design with a Node.js/Express backend. I implemented reusable server-rendered templates, a filterable gallery, product comparison, a server-calculated power planner and validated enquiry handling. The project demonstrates how I connect product storytelling with practical web functionality.

Use this description only after you have run the app and can explain the work, including where assistance was used. See the learning guide to build that understanding.

## References

- Express documentation: https://expressjs.com/
- EJS documentation: https://ejs.co/
- Render Express deployment: https://render.com/docs/deploy-node-express-app
- Render free-service limitations: https://render.com/docs/free
- Resend send-email API: https://resend.com/docs/api-reference/emails/send-email
