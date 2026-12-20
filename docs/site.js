const grid = document.querySelector("#model-grid");
const categoryFilter = document.querySelector("#category-filter");
const searchInput = document.querySelector("#search-input");
const statusFilter = document.querySelector("#status-filter");
const resultsLine = document.querySelector("#results-line");
const emptyState = document.querySelector("#empty-state");
const statusLabels = {
  candidate: "Candidate",
  "verified-source": "Source verified",
  "runtime-check": "Runtime check",
  experimental: "Experimental",
  "needs-mac-variant": "No Mac variant",
  "needs-source": "Needs source",
};
const categoryIcons = {
  Language: "◉",
  Decision: "◇",
  Vision: "◈",
  Image: "▧",
  Video: "▶",
  Speech: "〰",
  Music: "♫",
  Embedding: "⌘",
  "3D": "⬡",
  "Time Series": "↗",
};

let models = [];
let selectedCategory = "all";

function makeElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function makeLink(label, repo, className) {
  const link = makeElement("a", className, label);
  if (!repo) {
    link.removeAttribute("href");
    link.setAttribute("aria-disabled", "true");
    link.classList.add("link-disabled");
    return link;
  }
  link.href = `https://huggingface.co/${encodeURIComponent(repo).replace("%2F", "/")}`;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  return link;
}

function makeDetail(label, value) {
  const wrapper = makeElement("div", "detail-row");
  wrapper.append(makeElement("dt", "", label), makeElement("dd", "", value || "Not verified"));
  return wrapper;
}

function makeCard(model) {
  const card = makeElement("article", "model-card");
  card.dataset.category = model.category;

  const top = makeElement("div", "card-topline");
  const category = makeElement("span", "category-label");
  const icon = makeElement("span", "category-icon", categoryIcons[model.category] || "✳");
  icon.setAttribute("aria-hidden", "true");
  category.append(icon, document.createTextNode(model.category));
  const status = makeElement("span", `status-badge status-${model.status}`, statusLabels[model.status] || model.status);
  top.append(category, status);

  const title = makeElement("h3", "model-title", model.name);
  const task = makeElement("p", "model-task", model.task);
  const details = makeElement("dl", "model-details");
  details.append(
    makeDetail("Parameters", model.parameters),
    makeDetail("Mac format", model.macFormat || "No verified Mac variant"),
    makeDetail("Runtime", model.runtime),
  );
  const memory = makeElement("div", "memory-note");
  memory.append(makeElement("strong", "", model.macSizeGb ? `≈ ${model.macSizeGb} GB` : "No size estimate"));
  memory.append(makeElement("span", "", model.macSizeNote || "Selected artifact size not verified"));

  const fit = makeElement("p", "fit-note", model.fit64gb);
  const links = makeElement("div", "card-links");
  links.append(
    makeLink("Mac variant ↗", model.macRepo, "card-link card-link-primary"),
    makeLink("Original model ↗", model.sourceRepo, "card-link card-link-secondary"),
  );
  const license = makeElement("p", "license-line", `License: ${model.license}`);

  const notes = makeElement("details", "model-notes");
  const summary = makeElement("summary", "", "Source & download notes");
  notes.append(summary, makeElement("p", "", model.notes));

  card.append(top, title, task, details, memory, fit, links, license, notes);
  return card;
}

function renderCategories() {
  const categories = ["all", ...new Set(models.map((model) => model.category).sort((a, b) => a.localeCompare(b)))];
  categoryFilter.replaceChildren();
  for (const category of categories) {
    const button = makeElement("button", "category-chip", category === "all" ? "All models" : category);
    button.type = "button";
    button.dataset.category = category;
    button.setAttribute("aria-pressed", String(category === selectedCategory));
    button.addEventListener("click", () => {
      selectedCategory = category;
      renderCategories();
      renderModels();
    });
    categoryFilter.append(button);
  }
}

function renderModels() {
  const query = searchInput.value.trim().toLocaleLowerCase();
  const selectedStatus = statusFilter.value;
  const visible = models.filter((model) => {
    if (selectedCategory !== "all" && model.category !== selectedCategory) return false;
    if (selectedStatus !== "all" && model.status !== selectedStatus) return false;
    if (!query) return true;
    const searchable = [
      model.name,
      model.category,
      model.task,
      model.parameters,
      model.macRepo,
      model.sourceRepo,
      model.macFormat,
      model.runtime,
      model.license,
      model.notes,
    ].filter(Boolean).join(" ").toLocaleLowerCase();
    return searchable.includes(query);
  });

  grid.replaceChildren(...visible.map(makeCard));
  resultsLine.textContent = `${visible.length} ${visible.length === 1 ? "model" : "models"} shown${selectedCategory === "all" ? "" : ` in ${selectedCategory}`}`;
  emptyState.hidden = visible.length > 0;
  grid.hidden = visible.length === 0;
}

async function loadCatalog() {
  try {
    const response = await fetch("catalog.json");
    if (!response.ok) throw new Error(`Catalog request failed (${response.status})`);
    const catalog = await response.json();
    models = catalog.models;
    document.querySelector("#model-count").textContent = String(models.length).padStart(2, "0");
    document.querySelector("#category-count").textContent = String(new Set(models.map((model) => model.category)).size).padStart(2, "0");
    document.querySelector("#catalog-meta").textContent = `CATALOG v${catalog.catalogVersion} · REVIEWED ${catalog.lastReviewed}`;
    renderCategories();
    renderModels();
  } catch (error) {
    resultsLine.textContent = "The catalog could not be loaded.";
    emptyState.hidden = false;
    emptyState.querySelector("h3").textContent = "Catalog data unavailable";
    emptyState.querySelector("p").textContent = "Refresh the page, or open the repository to view the catalog JSON.";
    document.querySelector("#catalog-meta").textContent = "Could not load catalog data";
    console.error(error);
  }
}

searchInput.addEventListener("input", renderModels);
statusFilter.addEventListener("change", renderModels);
document.querySelector("#clear-filters").addEventListener("click", () => {
  searchInput.value = "";
  statusFilter.value = "all";
  selectedCategory = "all";
  renderCategories();
  renderModels();
  searchInput.focus();
});
document.addEventListener("keydown", (event) => {
  if (event.key === "/" && !["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement.tagName)) {
    event.preventDefault();
    searchInput.focus();
  }
});

loadCatalog();
