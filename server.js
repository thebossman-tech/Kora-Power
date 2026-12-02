const express = require("express");
const path = require("node:path");
const helmet = require("helmet");
const { rateLimit } = require("express-rate-limit");
const { products, devices, estimatePower } = require("./catalog");

// Factory lets tests start an isolated app without opening a fixed port.
function createApp(options = {}) {
  const app = express();
  const env = options.env || process.env;
  const sendRequest = options.fetch || globalThis.fetch;
  const liveContact = Boolean(
    env.RESEND_API_KEY && env.CONTACT_FROM && env.CONTACT_TO,
  );
  app.disable("x-powered-by");
  // Render has one reverse proxy between the internet and this Express process.
  app.set("trust proxy", 1);
  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'"],
          styleSrc: ["'self'", "https://fonts.googleapis.com"],
          fontSrc: ["'self'", "https://fonts.gstatic.com"],
          imgSrc: ["'self'", "data:"],
          connectSrc: ["'self'"],
          objectSrc: ["'none'"],
          upgradeInsecureRequests: null,
        },
      },
    }),
  );
  app.use(express.json({ limit: "12kb" }));
  app.use(express.urlencoded({ extended: false, limit: "12kb" }));
  app.use(
    express.static(path.join(__dirname, "public"), {
      maxAge: "1d",
      dotfiles: "deny",
    }),
  );
  app.engine("html", require("ejs").renderFile);
  app.set("view engine", "html");
  app.set("views", path.join(__dirname, "views"));

  // Four real pages; .html aliases also satisfy direct assignment URLs.
  const pages = {
    index: {
      title: "KORA — Your world. Uninterrupted.",
      description:
        "Explore a fictional portable power collection for work, home and life outdoors.",
    },
    about: {
      title: "Our story | KORA",
      description:
        "A considered approach to portable energy, designed around everyday life.",
    },
    gallery: {
      title: "In the wild | KORA",
      description:
        "Explore the KORA concept collection and the places it could go.",
    },
    contact: {
      title: "Find your power fit | KORA",
      description:
        "Try the KORA enquiry experience or contact the developer behind this portfolio concept.",
    },
  };
  for (const [page, meta] of Object.entries(pages)) {
    const routes =
      page === "index"
        ? ["/", "/index", "/index.html"]
        : [`/${page}`, `/${page}.html`];
    app.get(routes, (req, res) =>
      res.render(page, { ...meta, page, products, devices, liveContact }),
    );
  }
  app.get("/health", (req, res) => res.json({ status: "ok" }));
  app.get("/api/products", (req, res) =>
    res.json({ concept: true, products, devices }),
  );
  const apiLimit = rateLimit({
    windowMs: 60 * 1000,
    limit: 40,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: {
      message: "A few too many requests. Please try again in a minute.",
    },
  });
  app.post("/api/power-estimate", apiLimit, (req, res, next) => {
    try {
      res.json(estimatePower(req.body));
    } catch (error) {
      next(error);
    }
  });
  const contactLimit = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: {
      message: "Please wait 15 minutes before sending another enquiry.",
    },
  });
  app.post("/api/enquiries", contactLimit, async (req, res, next) => {
    const body = req.body || {};
    const clean = (value) => (typeof value === "string" ? value.trim() : "");
    // A single variable receives the submitted enquiry, just like the employee assignment.
    const enquiry = {
      name: clean(body.name),
      email: clean(body.email),
      interest: clean(body.interest),
      message: clean(body.message),
    };
    if (body.website)
      return res
        .status(422)
        .json({ message: "Unable to accept this enquiry." });
    const fields = {};
    if (enquiry.name.length < 2 || enquiry.name.length > 100)
      fields.name = "Enter a name between 2 and 100 characters.";
    if (
      enquiry.email.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(enquiry.email)
    )
      fields.email = "Enter a valid email address.";
    if (
      !["go", "one", "max", "not-sure", "collaboration"].includes(
        enquiry.interest,
      )
    )
      fields.interest = "Select an option from the list.";
    if (enquiry.message.length < 10 || enquiry.message.length > 2000)
      fields.message = "Enter a message between 10 and 2,000 characters.";
    if (body.consent !== true && body.consent !== "on")
      fields.consent =
        "Please confirm that you understand how this form works.";
    if (Object.keys(fields).length)
      return res
        .status(422)
        .json({ message: "Please check the highlighted fields.", fields });
    // In demo mode, no personal data is stored, logged or emailed.
    if (!liveContact)
      return res.json({
        mode: "demo",
        message:
          "Demo complete. Your enquiry passed server validation. Nothing was sent or stored.",
      });
    try {
      const result = await sendRequest("https://api.resend.com/emails", {
        method: "POST",
        signal: AbortSignal.timeout(10000),
        headers: {
          Authorization: `Bearer ${env.RESEND_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: env.CONTACT_FROM,
          to: [env.CONTACT_TO],
          reply_to: enquiry.email,
          subject: `KORA website enquiry: ${enquiry.interest}`,
          text: `Name: ${enquiry.name}\nEmail: ${enquiry.email}\nInterest: ${enquiry.interest}\n\n${enquiry.message}`,
        }),
      });
      if (!result.ok)
        throw new Error("Delivery provider rejected the request.");
      return res
        .status(202)
        .json({
          mode: "live",
          message:
            "Your enquiry was accepted for email delivery. Thank you for getting in touch.",
        });
    } catch (error) {
      // Do not expose credentials or personal enquiry text in errors.
      return res
        .status(503)
        .json({
          message:
            "Your enquiry could not be sent. Please try again later or use the developer contact link.",
        });
    }
  });
  app.use((req, res) => {
    if (req.path.startsWith("/api/"))
      return res.status(404).json({ message: "API route not found." });
    res
      .status(404)
      .render("404", {
        title: "Page not found | KORA",
        description: "Return to KORA.",
        page: "",
        products,
        devices,
        liveContact,
      });
  });
  app.use((error, req, res, next) => {
    const status =
      error.status === 422
        ? 422
        : error.status === 413
          ? 413
          : error.status === 400
            ? 400
            : 500;
    res
      .status(status)
      .json({
        message:
          status === 422
            ? error.message
            : status === 413
              ? "This request is too large."
              : status === 400
                ? "Please send a valid request."
                : "Something went wrong. Please try again.",
      });
  });
  return app;
}
if (require.main === module) {
  // The optional --port flag also supports local preview tools. Render supplies PORT.
  const portFlag = process.argv.indexOf("--port");
  const port = Number(
    process.env.PORT || (portFlag >= 0 ? process.argv[portFlag + 1] : 3000),
  );
  const server = createApp().listen(port, "0.0.0.0", () =>
    console.log("KORA is running on port", server.address().port),
  );
  process.on("SIGTERM", () => server.close(() => process.exit(0)));
}
// Export the Express app for Vercel.
module.exports = createApp();

// Preserve the factory used by our tests.
module.exports.createApp = createApp;
