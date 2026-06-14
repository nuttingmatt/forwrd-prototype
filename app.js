const apps = [
  {
    id: "google-maps",
    name: "Google Maps",
    detail: "Update Home and Work labels",
    group: "Everyday essentials",
    priority: "Start here",
    logo: "assets/logos/google-maps.png",
    glyph: "G",
    color: "linear-gradient(135deg,#4285f4 0 44%,#34a853 44% 66%,#fbbc05 66% 82%,#ea4335 82%)",
    deepLink: "comgooglemaps://",
    fallback: "https://maps.google.com",
    instructions: [
      "Open Google Maps and tap your profile picture.",
      "Choose Your places or Saved, then open the Labeled section.",
      "Select Home, replace the old address, and save your changes.",
    ],
  },
  {
    id: "uber",
    name: "Uber",
    detail: "Change your saved Home address",
    group: "Everyday essentials",
    logo: "assets/logos/uber.png",
    glyph: "U",
    color: "#111111",
    deepLink: "uber://",
    fallback: "https://m.uber.com",
    instructions: [
      "Open Uber and go to Account, then Settings.",
      "Choose Saved places and select Home.",
      "Enter your new address and confirm the saved place.",
    ],
  },
  {
    id: "lyft",
    name: "Lyft",
    detail: "Update your saved destination",
    group: "Everyday essentials",
    logo: "assets/logos/lyft.png",
    glyph: "L",
    color: "#ff00bf",
    deepLink: "lyft://",
    fallback: "https://www.lyft.com",
    instructions: [
      "Open Lyft and tap the menu or Saved places.",
      "Select Home from your saved locations.",
      "Replace the address and save the updated location.",
    ],
  },
  {
    id: "doordash",
    name: "DoorDash",
    detail: "Add your new delivery address",
    group: "Delivery & shopping",
    priority: "Popular",
    logo: "assets/logos/doordash.png",
    glyph: "D",
    color: "#ff3008",
    deepLink: "doordash://",
    fallback: "https://www.doordash.com",
    instructions: [
      "Open DoorDash and tap the delivery address at the top.",
      "Choose Add a new address or edit a saved address.",
      "Enter your new address, add delivery details, and save it.",
    ],
  },
  {
    id: "amazon",
    name: "Amazon",
    detail: "Change your default shipping address",
    group: "Delivery & shopping",
    logo: "assets/logos/amazon.png",
    glyph: "a",
    color: "#17223b",
    deepLink: "com.amazon.mobile.shopping://",
    fallback: "https://www.amazon.com/a/addresses",
    instructions: [
      "Open Amazon and go to Your Account.",
      "Choose Your Addresses under account settings.",
      "Add the new address and set it as your preferred default.",
    ],
  },
  {
    id: "instacart",
    name: "Instacart",
    detail: "Update your delivery location",
    group: "Delivery & shopping",
    logo: "assets/logos/instacart.png",
    glyph: "I",
    color: "#43b02a",
    deepLink: "instacart://",
    fallback: "https://www.instacart.com",
    instructions: [
      "Open Instacart and go to Account settings.",
      "Choose Your addresses and add a new address.",
      "Enter delivery instructions, then save it as your default.",
    ],
  },
  {
    id: "venmo",
    name: "Venmo",
    detail: "Review your personal information",
    group: "Money & services",
    priority: "Important",
    logo: "assets/logos/venmo.png",
    glyph: "V",
    color: "#008cff",
    deepLink: "venmo://",
    fallback: "https://venmo.com/account/settings/profile",
    instructions: [
      "Open Venmo and go to the Me tab.",
      "Open Settings, then Identity Verification or Personal information.",
      "Review the address shown and follow the prompts to update it.",
    ],
  },
  {
    id: "usps",
    name: "USPS",
    detail: "Forward mail to your new home",
    group: "Money & services",
    priority: "Important",
    logo: "assets/logos/usps.png",
    glyph: "✉",
    color: "#0b4ea2",
    deepLink: "https://moversguide.usps.com",
    fallback: "https://moversguide.usps.com",
    instructions: [
      "Open the official USPS Change of Address form.",
      "Choose whether the move is individual, family, or business.",
      "Enter the old and new addresses, select the move date, and submit.",
    ],
  },
];

const state = {
  address: {},
  completed: new Set(JSON.parse(localStorage.getItem("forwrd-completed") || "[]")),
  filter: "all",
};

const form = document.querySelector("#address-form");
const onboarding = document.querySelector("#onboarding");
const dashboard = document.querySelector("#dashboard");
const appList = document.querySelector("#app-list");
const template = document.querySelector("#app-card-template");
const toast = document.querySelector("#toast");
let toastTimer;

function showToast(message) {
  clearTimeout(toastTimer);
  toast.textContent = message;
  toast.classList.add("is-visible");
  toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 2200);
}

function serializeAddress(data) {
  return {
    oldStreet: data.get("oldStreet").trim(),
    oldUnit: data.get("oldUnit").trim(),
    oldCity: data.get("oldCity").trim(),
    oldState: data.get("oldState"),
    oldZip: data.get("oldZip").trim(),
    street: data.get("newStreet").trim(),
    unit: data.get("newUnit").trim(),
    city: data.get("newCity").trim(),
    state: data.get("newState"),
    zip: data.get("newZip").trim(),
    moveDate: data.get("moveDate"),
  };
}

function fullAddress() {
  const { street, unit, city, state: region, zip } = state.address;
  return `${street}${unit ? `, ${unit}` : ""}, ${city}, ${region} ${zip}`;
}

function populateAddressPanel() {
  document.querySelector("#new-address-title").textContent = fullAddress();
  document.querySelector("#copy-street").textContent = state.address.street;
  document.querySelector("#copy-unit").textContent = state.address.unit || "Not provided";
  document.querySelector("#copy-unit-button").classList.toggle("is-empty", !state.address.unit);
  document.querySelector("#copy-city").textContent = state.address.city;
  document.querySelector("#copy-state").textContent = state.address.state;
  document.querySelector("#copy-zip").textContent = state.address.zip;
}

function renderApps() {
  appList.innerHTML = "";
  const groups = [...new Set(apps.map((app) => app.group))];

  groups.forEach((groupName) => {
    const group = document.createElement("section");
    group.className = "app-group";
    group.innerHTML = `<h3 class="group-heading">${groupName}</h3><div class="app-grid"></div>`;
    const grid = group.querySelector(".app-grid");

    apps.filter((app) => app.group === groupName).forEach((app) => {
      const card = template.content.firstElementChild.cloneNode(true);
      card.dataset.id = app.id;
      const icon = card.querySelector(".app-icon");
      const logo = document.createElement("img");
      logo.src = app.logo;
      logo.alt = "";
      logo.addEventListener("error", () => {
        logo.remove();
        icon.textContent = app.glyph;
        icon.style.background = app.color;
      });
      icon.append(logo);
      card.querySelector(".priority-tag").textContent = app.priority || "";
      card.querySelector("h3").textContent = app.name;
      card.querySelector("p").textContent = app.detail;

      const checkbox = card.querySelector("input");
      checkbox.checked = state.completed.has(app.id);
      card.classList.toggle("is-done", checkbox.checked);
      card.querySelector(".complete-label").textContent = checkbox.checked ? "Updated" : "Mark done";

      checkbox.addEventListener("change", () => {
        checkbox.checked ? state.completed.add(app.id) : state.completed.delete(app.id);
        localStorage.setItem("forwrd-completed", JSON.stringify([...state.completed]));
        card.classList.toggle("is-done", checkbox.checked);
        card.querySelector(".complete-label").textContent = checkbox.checked ? "Updated" : "Mark done";
        updateProgress();
        applyFilter();
        showToast(checkbox.checked ? `${app.name} marked complete` : `${app.name} moved back to your list`);
      });

      card.querySelector(".open-app-button").addEventListener("click", () => openApp(app));
      const instructionsButton = card.querySelector(".instructions-button");
      const instructionsPanel = card.querySelector(".instructions-panel");
      const instructionsList = instructionsPanel.querySelector("ol");
      instructionsPanel.id = `${app.id}-instructions`;
      instructionsButton.setAttribute("aria-controls", instructionsPanel.id);
      app.instructions.forEach((instruction) => {
        const item = document.createElement("li");
        item.textContent = instruction;
        instructionsList.append(item);
      });
      instructionsButton.addEventListener("click", () => {
        const isOpen = instructionsButton.getAttribute("aria-expanded") === "true";
        instructionsButton.setAttribute("aria-expanded", String(!isOpen));
        instructionsPanel.hidden = isOpen;
        card.classList.toggle("has-open-instructions", !isOpen);
        instructionsButton.querySelector("span").textContent = isOpen ? "⌄" : "⌃";
      });
      instructionsPanel.querySelector(".instruction-copy-button").addEventListener("click", () => {
        copyAddressPart("full");
      });
      grid.append(card);
    });

    appList.append(group);
  });
  applyFilter();
  updateProgress();
}

function openApp(app) {
  showToast(`Opening ${app.name}…`);
  if (app.deepLink.startsWith("http")) {
    window.open(app.deepLink, "_blank", "noopener");
    return;
  }

  const started = Date.now();
  window.location.href = app.deepLink;
  setTimeout(() => {
    if (Date.now() - started < 1800 && document.visibilityState === "visible") {
      window.open(app.fallback, "_blank", "noopener");
    }
  }, 900);
}

function updateProgress() {
  const count = state.completed.size;
  const percent = Math.round((count / apps.length) * 100);
  document.querySelector("#progress-count").textContent = `${count} of ${apps.length}`;
  document.querySelector("#progress-percent").textContent = `${percent}%`;
  const ring = document.querySelector("#progress-ring");
  ring.style.setProperty("--progress", `${percent * 3.6}deg`);
  ring.setAttribute("aria-label", `${percent} percent complete`);
  document.querySelector("#completion-banner").classList.toggle("is-visible", count === apps.length);
}

function applyFilter() {
  document.querySelectorAll(".app-card").forEach((card) => {
    const done = state.completed.has(card.dataset.id);
    const shouldShow =
      state.filter === "all" ||
      (state.filter === "done" && done) ||
      (state.filter === "todo" && !done);
    card.classList.toggle("is-hidden", !shouldShow);
  });

  document.querySelectorAll(".app-group").forEach((group) => {
    const hasVisibleCards = [...group.querySelectorAll(".app-card")].some(
      (card) => !card.classList.contains("is-hidden")
    );
    group.style.display = hasVisibleCards ? "" : "none";
  });
}

async function copyAddressPart(part) {
  const values = {
    full: fullAddress(),
    street: state.address.street,
    unit: state.address.unit,
    city: state.address.city,
    state: state.address.state,
    zip: state.address.zip,
  };
  if (part === "unit" && !values.unit) {
    showToast("No apartment or unit number was added");
    return;
  }
  try {
    await navigator.clipboard.writeText(values[part]);
    showToast(part === "full" ? "Full address copied" : `${part[0].toUpperCase() + part.slice(1)} copied`);
  } catch {
    const temp = document.createElement("textarea");
    temp.value = values[part];
    document.body.append(temp);
    temp.select();
    document.execCommand("copy");
    temp.remove();
    showToast("Address copied");
  }
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  state.address = serializeAddress(new FormData(form));
  localStorage.setItem("forwrd-address", JSON.stringify(state.address));
  populateAddressPanel();
  renderApps();
  onboarding.classList.remove("is-active");
  dashboard.classList.add("is-active");
  window.scrollTo({ top: 0, behavior: "smooth" });
});

document.querySelector("#back-button").addEventListener("click", () => {
  dashboard.classList.remove("is-active");
  onboarding.classList.add("is-active");
  window.scrollTo({ top: 0, behavior: "smooth" });
});

document.querySelectorAll("[data-copy-target]").forEach((button) => {
  button.addEventListener("click", () => copyAddressPart(button.dataset.copyTarget));
});

document.querySelectorAll("[data-filter]").forEach((button) => {
  button.addEventListener("click", () => {
    state.filter = button.dataset.filter;
    document.querySelectorAll("[data-filter]").forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
    applyFilter();
  });
});

document.querySelector("#reminder-button").addEventListener("click", () => {
  const timing = document.querySelector("#reminder-select").value;
  if (!timing) {
    showToast("Choose a reminder time first");
    return;
  }
  showToast(`Reminder set for ${timing.toLowerCase()}`);
});

document.querySelector(".help-button").addEventListener("click", () => {
  showToast("FORWRD guides you through every address update");
});

const savedAddress = JSON.parse(localStorage.getItem("forwrd-address") || "null");
if (savedAddress) {
  const fieldMap = {
    oldStreet: savedAddress.oldStreet,
    oldUnit: savedAddress.oldUnit,
    oldCity: savedAddress.oldCity,
    oldState: savedAddress.oldState,
    oldZip: savedAddress.oldZip,
    newStreet: savedAddress.street,
    newUnit: savedAddress.unit,
    newCity: savedAddress.city,
    newState: savedAddress.state,
    newZip: savedAddress.zip,
    moveDate: savedAddress.moveDate,
  };
  Object.entries(fieldMap).forEach(([name, value]) => {
    if (form.elements[name] && value) form.elements[name].value = value;
  });
}
