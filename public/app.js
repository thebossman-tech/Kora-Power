// This JavaScript runs in the browser. server.js runs in Node.js.
const menuButton = document.querySelector(".menu-toggle");
const navigation = document.querySelector("#main-nav");
menuButton?.addEventListener("click", () => {
  const expanded = menuButton.getAttribute("aria-expanded") === "true";
  menuButton.setAttribute("aria-expanded", String(!expanded));
  navigation.classList.toggle("open", !expanded);
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && navigation?.classList.contains("open")) {
    navigation.classList.remove("open");
    menuButton.setAttribute("aria-expanded", "false");
    menuButton.focus();
  }
});
navigation?.addEventListener("click", (event) => {
  if (event.target.closest("a")) {
    navigation.classList.remove("open");
    menuButton.setAttribute("aria-expanded", "false");
  }
});

// Gallery filters change what is visible; buttons keep their selected state accessible.
const filterButtons = document.querySelectorAll("[data-filter]");
const galleryItems = document.querySelectorAll(".gallery-item");
filterButtons.forEach((button) =>
  button.addEventListener("click", () => {
    filterButtons.forEach((item) => {
      const active = item === button;
      item.classList.toggle("active", active);
      item.setAttribute("aria-pressed", String(active));
    });
    let visible = 0;
    galleryItems.forEach((item) => {
      item.hidden =
        button.dataset.filter !== "all" &&
        item.dataset.category !== button.dataset.filter;
      if (!item.hidden) visible++;
    });
    document.querySelector("#gallery-count").textContent =
      `${visible} ${visible === 1 ? "perspective" : "perspectives"}`;
  }),
);

// A native dialog supplies modal focus handling and Escape-to-close support.
const dialog = document.querySelector("#image-dialog");
let galleryTrigger;
document.querySelectorAll(".gallery-open").forEach((button) =>
  button.addEventListener("click", () => {
    galleryTrigger = button;
    const image = document.querySelector("#dialog-image");
    image.src = button.dataset.image;
    image.alt = button.querySelector("img").alt;
    document.querySelector("#dialog-title").textContent = button.dataset.title;
    document.querySelector("#dialog-description").textContent =
      button.dataset.description;
    dialog.showModal();
    document.body.classList.add("modal-open");
  }),
);
dialog
  ?.querySelector(".dialog-close")
  .addEventListener("click", () => dialog.close());
dialog?.addEventListener("click", (event) => {
  const rect = dialog.getBoundingClientRect();
  if (
    event.target === dialog &&
    (event.clientX < rect.left ||
      event.clientX > rect.right ||
      event.clientY < rect.top ||
      event.clientY > rect.bottom)
  )
    dialog.close();
});
dialog?.addEventListener("close", () => {
  document.body.classList.remove("modal-open");
  galleryTrigger?.focus();
});

const hours = document.querySelector("#hours");
hours?.addEventListener("input", () => {
  document.querySelector("#hours-output").textContent =
    `${hours.value} ${hours.value === "1" ? "hour" : "hours"}`;
});
const planner = document.querySelector("#planner-form");
planner?.addEventListener("submit", async (event) => {
  event.preventDefault();
  const result = document.querySelector("#planner-result");
  const submit = planner.querySelector("button[type=submit]");
  const selected = [
    ...planner.querySelectorAll("input[name=devices]:checked"),
  ].map((input) => input.value);
  if (!selected.length) {
    result.textContent =
      "Choose at least one device so we can estimate your day.";
    planner.querySelector("input[name=devices]").focus();
    return;
  }
  submit.disabled = true;
  result.textContent = "Planning your power…";
  try {
    const response = await fetch("/api/power-estimate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ devices: selected, hours: Number(hours.value) }),
    });
    const data = await response.json();
    if (!response.ok)
      throw new Error(data.message || "Could not calculate right now.");
    // Use textContent rather than inserting submitted text as HTML.
    const content = document.createElement("div");
    content.className = "result-copy";
    const label = document.createElement("span");
    label.className = "eyebrow";
    label.textContent = "YOUR ILLUSTRATIVE POWER MATCH";
    const title = document.createElement("h3");
    title.textContent = data.product
      ? `Meet ${data.product.name}.`
      : "Your day needs a bigger plan.";
    const details = document.createElement("p");
    details.textContent = `${data.loadWatts} W combined draw · ${data.energyWh} Wh for your day · ${data.requiredCapacityWh} Wh estimated battery capacity needed.`;
    const runtime = document.createElement("p");
    runtime.textContent = data.product
      ? `About ${data.runtimeHours} hours at this constant load on the ${data.product.capacityWh.toLocaleString()} Wh concept, using 85% usable capacity.`
      : "Your selection exceeds this concept range. Consider fewer devices or a shorter duration.";
    const note = document.createElement("p");
    note.textContent = data.disclaimer;
    const link = document.createElement("a");
    link.className = "text-link";
    link.href = data.product ? `/gallery#${data.product.id}` : "/contact";
    link.textContent = data.product
      ? "Explore this concept"
      : "Talk through your needs";
    content.append(label, title, details, runtime, note, link);
    result.replaceChildren(content);
  } catch (error) {
    const message = document.createElement("p");
    message.className = "result-error";
    message.textContent =
      error.message === "Failed to fetch"
        ? "Connection interrupted. Please try again."
        : error.message;
    result.replaceChildren(message);
  } finally {
    submit.disabled = false;
  }
});

const contactForm = document.querySelector("#contact-form");
if (contactForm) {
  const interest = new URLSearchParams(window.location.search).get("interest");
  if (
    [...contactForm.elements.interest.options].some(
      (option) => option.value === interest,
    )
  )
    contactForm.elements.interest.value = interest;
  contactForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const status = document.querySelector("#contact-status");
    const submit = contactForm.querySelector("button[type=submit]");
    document
      .querySelectorAll(".field-error")
      .forEach((item) => (item.textContent = ""));
    contactForm
      .querySelectorAll("[aria-invalid]")
      .forEach((item) => item.removeAttribute("aria-invalid"));
    status.textContent = "";
    status.classList.remove("error");
    // Give immediate browser feedback; the server validates every field again.
    if (!contactForm.reportValidity()) return;
    const data = Object.fromEntries(new FormData(contactForm));
    data.consent = contactForm.elements.consent.checked;
    submit.disabled = true;
    status.textContent = "Checking your enquiry…";
    try {
      const response = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const result = await response.json();
      status.textContent = result.message || "Unable to complete this request.";
      if (!response.ok) {
        status.classList.add("error");
        for (const [name, message] of Object.entries(result.fields || {})) {
          const field = contactForm.elements.namedItem(name);
          if (field) field.setAttribute("aria-invalid", "true");
          const error = document.getElementById(`${name}-error`);
          if (error) error.textContent = message;
        }
        const invalid = contactForm.querySelector("[aria-invalid=true]");
        if (invalid) invalid.focus();
        else status.focus();
      } else {
        contactForm.reset();
        status.focus();
      }
    } catch {
      status.classList.add("error");
      status.textContent =
        "Connection interrupted. We could not confirm the result. Please use the developer email link if you need to get in touch.";
      status.focus();
    } finally {
      submit.disabled = false;
    }
  });
}
