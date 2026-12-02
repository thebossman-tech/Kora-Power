# Learn KORA one piece at a time

You do not need to understand the whole project on the first reading. Start the app, click through it, then work through these lessons in order. Keep the app running while you make small changes.

## Lesson 1 — See the complete journey

When you open `http://localhost:3000/about`:

1. Your browser sends an HTTP GET request for `/about`.
2. Node.js is running `server.js`.
3. Express matches the `/about` route.
4. EJS reads `views/about.html`, adds the shared header/footer, and replaces its template variables with values.
5. Express sends the finished HTML to your browser.
6. Your browser requests `/styles.css`, `/app.js` and image assets.
7. CSS controls the layout; browser JavaScript adds interactions.

The backend and server are not two separate projects here. Node runs the program, Express handles HTTP, and EJS produces HTML on the server.

**Try it:** open `views/about.html`, change the visible heading, save, and refresh `/about`. Do not change the template tags yet.

## Lesson 2 — Understand the folders

`views` contains pages that the server renders. `public` contains assets that can be served directly to the browser. Server code and secrets do not belong in `public`.

```js
app.use(express.static(path.join(__dirname, "public")));
```

This maps `/styles.css` to `public/styles.css`. The URL is not `/public/styles.css`. `path.join()` builds a filesystem path correctly across operating systems; `__dirname` identifies the server file's directory.

**Try it:** find `--orange` near the top of `public/styles.css`, change the colour, refresh, then undo the change.

## Lesson 3 — Understand dependencies and scripts

`package.json` tells npm what this project needs:

- `express`: HTTP routes, middleware, responses and static files.
- `ejs`: shared templates and dynamic HTML.
- `helmet`: useful HTTP security headers.
- `express-rate-limit`: limits repeated API requests in one running instance.

`npm ci` installs the exact dependency tree in `package-lock.json`. `npm start` runs the `start` script. `npm run dev` runs Node's watch mode so server file changes restart it.

Dependencies do not go into your GitHub upload as a `node_modules` folder. Render installs them from the package files.

## Lesson 4 — Build the four routes

Find `pages` and the loop in `server.js`:

```js
for (const [page, meta] of Object.entries(pages)) {
  const routes =
    page === "index"
      ? ["/", "/index", "/index.html"]
      : [`/${page}`, `/${page}.html`];

  app.get(routes, (req, res) =>
    res.render(page, { ...meta, page, products, devices, liveContact }),
  );
}
```

`app.get()` defines a GET route. `req` is the request from the browser. `res` is the response Express will send. `res.render()` renders a template. The second argument supplies values the template can use. `...meta` copies the page title and description into that object.

If the loop feels difficult, one route written without the loop is conceptually:

```js
app.get("/about", (req, res) => {
  res.render("about", {
    title: "Our story | KORA",
    description: "A considered approach to portable energy.",
    page: "about",
    products,
    devices,
    liveContact,
  });
});
```

The actual project uses the loop to avoid repeating the same structure.

**Try it:** change the About title in the `pages` object. Refresh and check the browser tab title.

## Lesson 5 — Share a header without copying it

Each page begins with:

```ejs
<%- include('partials/header.ejs') %>
```

This inserts a shared template. In the header:

```ejs
<title><%= title %></title>
```

`<% ... %>` runs template JavaScript without printing it. `<%= ... %>` prints HTML-escaped text. `<%- ... %>` prints unescaped HTML, appropriate for the trusted partial template include, not raw visitor input.

Although the page files end with `.html`, they are EJS templates because `app.engine('html', require('ejs').renderFile)` tells Express how to render them.

**Try it:** change a navigation label in `header.ejs`. Check that it changes on all four pages.

## Lesson 6 — Separate browser JavaScript from server JavaScript

`public/app.js` runs in the browser and can access `document`, inputs and buttons. `server.js` runs in Node and can access the server's environment variables. They communicate using HTTP.

For the planner, the browser gathers selected device IDs:

```js
const selected = [
  ...planner.querySelectorAll("input[name=devices]:checked"),
].map((input) => input.value);
```

Then it sends them:

```js
const response = await fetch("/api/power-estimate", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ devices: selected, hours: Number(hours.value) }),
});
const data = await response.json();
```

`fetch()` makes an HTTP request. `POST` sends data for processing. `JSON.stringify()` turns a JavaScript object into JSON text. The header identifies the body's format. `await` pauses that async function until the operation finishes; it does not stop the whole server or browser.

**Try it:** open browser Developer Tools → Network, run the planner, and inspect the request payload and JSON response.

## Lesson 7 — Read the submitted data on Express

The server has:

```js
app.use(express.json({ limit: "12kb" }));
```

This parses JSON request bodies and populates `req.body`. It must run before the route that needs that data.

```js
app.post("/api/power-estimate", apiLimit, (req, res, next) => {
  try {
    res.json(estimatePower(req.body));
  } catch (error) {
    next(error);
  }
});
```

`apiLimit` is middleware that checks the request rate. The handler passes the parsed object to a calculation function. `res.json()` sends JSON back. `next(error)` hands a failure to the error middleware.

**Try it:** compare this route with the GET route for `/api/products`. GET retrieves data; POST here asks the server to process submitted choices.

## Lesson 8 — Explain watts and watt-hours

Open `catalog.js`.

- Watts (W): the rate of energy use or the maximum continuous output a station can supply.
- Watt-hours (Wh): an amount of energy, such as a battery's rated storage capacity.

The example assumes laptop 65 W, router 12 W, LED light 10 W and desk fan 45 W. Real devices vary.

For a laptop and router running four hours:

```text
Combined draw: 65 + 12 = 77 W
Energy: 77 × 4 = 308 Wh
Estimated rated battery capacity: ceil(308 / 0.85) = 363 Wh
```

`0.85` represents the illustrative 85% usable energy assumption after losses. The station must satisfy both required storage and output draw:

```js
products.find(
  (item) =>
    item.capacityWh >= requiredCapacityWh && item.outputWatts >= loadWatts,
);
```

The products are ordered smallest to largest, so `find()` returns the first suitable concept. Constant-load runtime is `capacityWh × 0.85 / loadWatts`. Real loads, surges, temperature and battery age change results.

**Try it:** predict the answer for only the 10 W LED light running for five hours, then check the app. It needs 50 Wh of delivered energy and about 59 Wh of rated battery capacity under these assumptions.

## Lesson 9 — Receive an enquiry inside one variable

In `server.js`:

```js
const enquiry = {
  name: clean(body.name),
  email: clean(body.email),
  interest: clean(body.interest),
  message: clean(body.message),
};
```

This is one object variable containing four relevant enquiry values. Consent is checked separately. `clean()` accepts strings and removes spaces from their ends. Explicitly selecting fields avoids trusting every property a visitor submits.

The browser validates first for quick feedback. The server validates again because someone can bypass browser checks and send requests directly.

`422` means the structured request contains invalid fields. `429` means the rate limit was reached. `503` means the optional delivery provider failed. A demo success explicitly says nothing was sent or stored.

**Try it:** submit fictional details, then inspect the JSON response in Network. Do not claim a demo submission reached an inbox.

## Lesson 10 — Understand the gallery

Each filter button has a `data-filter` attribute. Each image figure has a `data-category`. Browser JavaScript compares these values and changes the figure's `hidden` property. `aria-pressed` tells assistive technology which filter is selected.

Clicking an image opens a native `<dialog>`. The code updates its image, title and description; `showModal()` opens it. The close button and Escape close it. Focus returns to the triggering image button.

**Try it:** navigate the gallery with Tab, Enter and Escape without using your mouse.

## Lesson 11 — Understand responsive CSS

At wide sizes, CSS Grid creates multi-column layouts. Media queries reduce columns as space becomes limited:

```css
.product-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
}
@media (max-width: 560px) {
  .product-grid {
    grid-template-columns: 1fr;
  }
}
```

`minmax(0, 1fr)` allows grid children to shrink without their content forcing the track wider. The mobile menu, readable form controls and horizontally scrollable comparison table address different small-screen needs.

**Try it:** resize the browser to 390 px, 768 px and a full desktop width. Find the media query responsible for each change.

## Lesson 12 — Test, commit and deploy

Read `test/app.test.js`, then run `npm test`. The tests start Express on an available local port and exercise real HTTP routes. Email delivery is replaced with a stub so no real message is sent.

Git records your source history. GitHub hosts that repository. Render installs the dependencies and runs your Node server. Render supplies `PORT`, so the app must not assume production always uses 3000.

Read `DEPLOYMENT.md` after the local app works.

## A useful learning schedule

1. First session: run the app, change copy and colours, understand views/public.
2. Second session: trace one GET page route and the shared header.
3. Third session: inspect and explain the planner request and arithmetic.
4. Fourth session: follow enquiry validation and gallery behaviour.
5. Fifth session: push to GitHub, deploy on Render, and verify the public URLs.

Build these small changes yourself before adding another feature. The goal is to understand and own the project, not only to have a finished ZIP.

## Questions you should be able to answer

- Why does Live Server not render these page templates correctly?
- Why are credentials kept out of public browser files?
- What is the difference between `req.body` and the `enquiry` object?
- Why do both the client and server validate?
- Why does the planner check W and Wh separately?
- What changes when a contact form is in demo mode?
- Why does Render need a Web Service for this assignment?

## Scope and future improvements

This assignment does not require a relational database. The previous employee app was a separate exercise. KORA uses a small in-code product catalog, calculates on the server, and does not store enquiries. A database-backed catalog, authenticated admin area or saved enquiries can be a later project once you understand this version.
