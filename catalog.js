// Concept specifications: illustrative data, not a real manufacturer's claims.
const products = [
  {
    id: "go",
    name: "KORA Go",
    capacityWh: 256,
    outputWatts: 300,
    tag: "Pack light. Go further.",
    use: "Phones, cameras and lighter days out.",
    image: "/assets/studio.webp",
  },
  {
    id: "one",
    name: "KORA One",
    capacityWh: 1024,
    outputWatts: 1200,
    tag: "Your everyday, uninterrupted.",
    use: "A focused workday or a little time off-grid.",
    image: "/assets/hero.webp",
  },
  {
    id: "max",
    name: "KORA Max",
    capacityWh: 2048,
    outputWatts: 2400,
    tag: "More room for possibility.",
    use: "Longer sessions and more shared essentials.",
    image: "/assets/work.webp",
  },
];
const devices = {
  laptop: { label: "Laptop", watts: 65 },
  router: { label: "Wi-Fi router", watts: 12 },
  light: { label: "LED light", watts: 10 },
  fan: { label: "Desk fan", watts: 45 },
};

function estimatePower(input) {
  if (
    !input ||
    !Array.isArray(input.devices) ||
    input.devices.length < 1 ||
    input.devices.length > 4 ||
    input.devices.some(
      (id) => typeof id !== "string" || !Object.hasOwn(devices, id),
    ) ||
    new Set(input.devices).size !== input.devices.length ||
    typeof input.hours !== "number" ||
    !Number.isFinite(input.hours) ||
    input.hours < 1 ||
    input.hours > 12
  ) {
    const error = new Error(
      "Choose at least one listed device and a duration between 1 and 12 hours.",
    );
    error.status = 422;
    throw error;
  }
  const loadWatts = input.devices.reduce(
    (sum, id) => sum + devices[id].watts,
    0,
  );
  const energyWh = loadWatts * input.hours;
  // Assume 85% usable energy after conversion losses. This is an estimate.
  const requiredCapacityWh = Math.ceil(energyWh / 0.85);
  const product = products.find(
    (item) =>
      item.capacityWh >= requiredCapacityWh && item.outputWatts >= loadWatts,
  );
  return {
    loadWatts,
    energyWh,
    requiredCapacityWh,
    efficiency: 0.85,
    product: product || null,
    runtimeHours: product
      ? Math.round(((product.capacityWh * 0.85) / loadWatts) * 10) / 10
      : null,
    disclaimer:
      "Illustrative estimate using 85% usable capacity. Actual device draw, temperature, battery condition and surge loads affect runtime. Check appliance labels and manufacturer guidance.",
  };
}
module.exports = { products, devices, estimatePower };
