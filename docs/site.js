const $ = (selector, root = document) => root.querySelector(selector);
const grid = $("#model-grid");
const dialog = $("dialog");
const search = $("#search-input");
const statusFilter = $("#status-filter");
const sizeFilter = $("#size-filter");
const chip = $("#chip");
const ram = $("#ram");
const savedFilter = $("#saved-filter");
const order = $("#order");
const categories = $("#category-filter");
const clear = $("#clear-filters");
const statuses = new Map(Array.from(statusFilter.options, option => [option.value, option.text]));
const pageTitle = document.title;
const params = new URLSearchParams(location.search);
const saved = new Set((readPreference("saved") || "").split(",").filter(Boolean));
let models = [];
let category = "";
let savedOnly = false;
let hardware;

// Private browsing can disable storage. Controls still work for this tab.
function readPreference(key) {
  try { return localStorage.getItem(`atlas.${key}`); } catch { return null; }
}

function store(key, value) {
  try { localStorage.setItem(`atlas.${key}`, value); } catch {}
}

function element(tag, text) {
  const node = document.createElement(tag);
  node.textContent = text;
  return node;
}

function slug(name) {
  return name.toLowerCase().replaceAll(" ", "-");
}

function isReferenceMac() {
  return chip.value === slug(hardware.defaultChip) && Number(ram.value) === hardware.defaultRamGb;
}

function setRamOptions(requested) {
  const sizes = hardware.presets[chip.selectedOptions[0].text];
  ram.replaceChildren(...sizes.map(gb => new Option(`${gb} GB`, gb)));
  // Prefer the previous capacity when possible, otherwise step down to a supported size.
  ram.value = sizes.filter(gb => gb <= requested).pop() ?? sizes[0];
}

function showProfile() {
  $("#chip-label").textContent = chip.selectedOptions[0].text;
  $("#ram-label").textContent = ram.selectedOptions[0].text;
  sizeFilter.title = `Compare downloads with ${ram.value} GB of unified memory`;
}

function setupHardware(config) {
  hardware = config;
  const chips = Object.keys(hardware.presets);
  chip.replaceChildren(...chips.map(name => new Option(name, slug(name))));
  const requested = params.get("chip") || readPreference("chip");
  chip.value = chips.map(slug).includes(requested) ? requested : slug(hardware.defaultChip);
  const capacity = params.get("ram") || (!params.has("chip") && readPreference("ram"));
  setRamOptions(Number(capacity) > 0 ? Number(capacity) : hardware.defaultRamGb);
  chip.disabled = ram.disabled = false;
  showProfile();
  chip.onchange = ram.onchange = event => {
    if (event.target === chip) setRamOptions(Number(ram.value));
    store("chip", chip.value);
    store("ram", ram.value);
    showProfile();
    render();
  };
}

function profileParams() {
  const query = new URLSearchParams();
  // Keep a shared reference profile explicit even if the recipient saved a different Mac.
  if (!isReferenceMac() || params.has("chip") || params.has("ram")) {
    query.set("chip", chip.value);
    query.set("ram", ram.value);
  }
  return query;
}

function withinLimit(model) {
  if (!sizeFilter.value) return true;
  if (model.macSizeGb == null) return false;
  if (sizeFilter.value === "over") return model.macSizeGb > Number(ram.value);
  return model.macSizeGb <= Number(ram.value) * Number(sizeFilter.value) / 100;
}

// This compares two published sizes, not a prediction of runtime or peak working set.
function compareSize(root, model) {
  const row = $(".comparison", root);
  row.title = "Download size compared with total unified memory, not measured RAM usage.";
  if (model.macSizeGb == null) {
    row.textContent = "No size comparison available";
    return;
  }
  const percent = 100 * model.macSizeGb / Number(ram.value);
  const bar = element("span", "");
  bar.className = "scale";
  bar.setAttribute("aria-hidden", "true");
  bar.style.setProperty("--share", `${Math.min(100, percent)}%`);
  row.dataset.level = percent > 100 ? "over" : percent >= 75 ? "close" : "normal";
  const label = percent < 1 ? "<1" : Number(percent.toFixed(1));
  row.replaceChildren(bar, `${label}% of ${ram.value} GB RAM`);
}

function memoryNotes(model) {
  $("#profile").textContent = `${chip.selectedOptions[0].text} · ${ram.value} GB unified memory`;
  compareSize(dialog, model);
  $(".reference").open = false;
  $(".reference").hidden = isReferenceMac();
  $(".reference-note").textContent = model.fit64gb;
  let note = model.fit64gb;
  if (!isReferenceMac()) {
    if (model.macSizeGb == null) note = model.macSizeNote + ".";
    else if (model.macSizeGb >= Number(ram.value)) note = "The download alone matches or exceeds your RAM capacity. Look for a smaller variant.";
    else if (model.macSizeGb >= Number(ram.value) * .75) note = "The download is close to your RAM capacity. Allow extra space for macOS, context, and buffers.";
    else note = "Check the runtime’s memory requirements, especially for long contexts and media generation.";
  }
  $(".fit").textContent = `${note} Download size is not peak memory use.`;
}

function icon(name) {
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  const use = document.createElementNS(ns, "use");
  use.setAttribute("href", `assets/icons.svg#${name}`);
  svg.append(use);
  svg.classList.add("icon");
  svg.setAttribute("aria-hidden", "true");
  return svg;
}

function showSavedCount() {
  const counter = $("#saved-count");
  counter.hidden = !saved.size;
  counter.textContent = saved.size;
  savedFilter.setAttribute("aria-pressed", savedOnly);
}

function setBookmark(button, model) {
  const active = saved.has(model.id);
  button.setAttribute("aria-pressed", active);
  button.setAttribute("aria-label", `Save ${model.name}`);
  button.title = active ? "Remove from saved models" : "Save model";
  const label = $("span", button);
  if (label) label.textContent = active ? "Saved" : "Save";
  button.onclick = () => {
    if (active) saved.delete(model.id);
    else saved.add(model.id);
    store("saved", [...saved].join(","));
    showSavedCount();
    setBookmark(button, model);
    if (savedOnly) {
      render();
      if (!dialog.open) ($(".bookmark", grid) || clear).focus();
    } else if (dialog.contains(button)) {
      const other = $(`[data-id="${model.id}"] .bookmark`, grid);
      if (other) setBookmark(other, model);
    }
  };
}

function fillIdentity(root, model) {
  root.dataset.category = slug(model.category);
  $(".art", root).src = `assets/${root.dataset.category}.png`;
  $(".category", root).textContent = model.category;
  $(".task", root).textContent = model.task;
  const badge = $(".status", root);
  badge.textContent = statuses.get(model.status);
  badge.dataset.status = model.status;
  setBookmark($(".bookmark", root), model);
}

function card(model) {
  const node = $("#card").content.firstElementChild.cloneNode(true);
  node.dataset.id = model.id;
  fillIdentity(node, model);
  const link = $(".name", node);
  link.textContent = model.name;
  link.href = `#${model.id}`;
  $(".format", node).textContent = model.macFormat || "No verified build";
  $(".size", node).textContent = model.macSizeGb ? `~${model.macSizeGb} GB` : "Unknown size";
  compareSize(node, model);
  return node;
}

function sourceLink(repo, label, files) {
  const link = element("a", label);
  link.className = "action";
  link.href = `https://huggingface.co/${repo}${files ? "/tree/main" : ""}`;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  link.title = repo;
  link.append(icon("external"));
  return link;
}

function openLinkedModel() {
  const model = models.find(m => `#${m.id}` === location.hash);
  if (!model) {
    document.title = pageTitle;
    dialog.close();
    return;
  }
  document.title = `${model.name} | Mac AI Model Atlas`;
  fillIdentity(dialog, model);
  $("#model-title").textContent = model.name;
  const specs = [
    ["Parameters", model.parameters],
    ["Format", model.macFormat || "No verified Mac build"],
    ["Download", model.macSizeNote],
    ["Runtime", model.runtime],
    ["License", model.license],
  ];
  $(".spec-table").replaceChildren(...specs.flatMap(([key, value]) => [element("dt", key), element("dd", value)]));
  memoryNotes(model);
  $(".notes").textContent = model.notes;
  const sources = $(".sources");
  sources.replaceChildren();
  if (model.macRepo) sources.append(sourceLink(model.macRepo, "Files on Hugging Face", true));
  if (model.sourceRepo) sources.append(sourceLink(model.sourceRepo, "Original model", false));
  sources.hidden = !sources.children.length;
  $("#copy span").textContent = "Copy link";
  dialog.showModal();
  dialog.scrollTop = 0;
}

window.addEventListener("hashchange", openLinkedModel);
$(".close").onclick = () => dialog.close();
dialog.onclick = event => {
  if (event.target === dialog) dialog.close();
};
dialog.onclose = () => {
  document.title = pageTitle;
  if (models.some(m => `#${m.id}` === location.hash)) {
    history.replaceState(null, "", location.pathname + location.search);
  }
};
$("#copy").onclick = async () => {
  const link = new URL(location.href);
  link.search = profileParams();
  try {
    await navigator.clipboard.writeText(link.href);
    $("#copy span").textContent = "Copied!";
  } catch {
    window.prompt("Copy model link", link.href);
  }
};

function makeCategories() {
  const groups = [...new Set(models.map(m => m.category))];
  if (groups.includes(params.get("category"))) category = params.get("category");
  for (const group of ["", ...groups]) {
    const button = element("button", group || "All");
    button.type = "button";
    button.dataset.category = group;
    button.prepend(icon(group ? slug(group) : "grid"));
    button.onclick = () => {
      category = group;
      render();
    };
    categories.append(button);
  }
  $("#category-count").textContent = groups.length;
}

function bySize(a, b) {
  if (a.macSizeGb == null || b.macSizeGb == null) return (a.macSizeGb == null) - (b.macSizeGb == null);
  return (a.macSizeGb - b.macSizeGb) * (order.value === "large" ? -1 : 1);
}

function render() {
  const terms = search.value.toLowerCase().trim().split(/\s+/);
  const visible = models.filter(model =>
    (!category || category === model.category) &&
    (!statusFilter.value || statusFilter.value === model.status) &&
    withinLimit(model) &&
    (!savedOnly || saved.has(model.id)) &&
    terms.every(term => model.searchText.includes(term))
  );
  if (order.value === "name") visible.sort((a, b) => a.name.localeCompare(b.name));
  if (["small", "large"].includes(order.value)) visible.sort(bySize);
  for (const button of categories.children) {
    button.setAttribute("aria-pressed", button.dataset.category === category);
  }
  const filters = profileParams();
  if (category) filters.set("category", category);
  if (search.value) filters.set("q", search.value);
  if (statusFilter.value) filters.set("status", statusFilter.value);
  if (sizeFilter.value) filters.set("size", sizeFilter.value);
  if (order.value !== "featured") filters.set("sort", order.value);
  if (savedOnly) filters.set("saved", "1");
  const query = filters.size ? `?${filters}` : "";
  if (location.search !== query) history.replaceState(null, "", location.pathname + query + location.hash);

  $("#results-line").textContent = visible.length;
  $("#results-line").setAttribute("aria-label", `${visible.length} models shown`);
  grid.replaceChildren(...visible.map(card));
  $(".empty").hidden = !!visible.length;
  if (!visible.length) {
    const noBookmarks = savedOnly && !saved.size;
    $(".empty h3").textContent = noBookmarks ? "No saved models yet" : "No matching models";
    $(".empty p").textContent = noBookmarks
      ? "Use the bookmark on a model to keep it in this browser."
      : "Try a different search or clear your filters.";
  }
}

function setView(view) {
  grid.dataset.view = view;
  for (const button of $(".view").children) {
    button.setAttribute("aria-pressed", button.dataset.view === view);
  }
}

search.oninput = render;
statusFilter.onchange = render;
sizeFilter.onchange = render;
order.onchange = render;
savedFilter.onclick = () => {
  savedOnly = !savedOnly;
  showSavedCount();
  render();
};
clear.onclick = () => {
  category = search.value = statusFilter.value = sizeFilter.value = "";
  savedOnly = false;
  showSavedCount();
  render();
  search.focus();
};
for (const button of $(".view").children) {
  button.onclick = () => {
    setView(button.dataset.view);
    store("view", button.dataset.view);
  };
}
const themeButton = $("#theme");
themeButton.setAttribute("aria-pressed", document.documentElement.dataset.theme === "dark");
themeButton.onclick = () => {
  const theme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  document.documentElement.dataset.theme = theme;
  themeButton.setAttribute("aria-pressed", theme === "dark");
  store("theme", theme);
};
document.addEventListener("keydown", event => {
  if (event.key !== "/" || event.ctrlKey || event.metaKey || event.altKey || dialog.open) return;
  if (!event.target.matches("input,select,textarea")) {
    event.preventDefault();
    search.focus();
  }
});

async function loadCatalog() {
  const response = await fetch("catalog.json");
  if (!response.ok) throw new Error(`Catalog request failed (${response.status})`);
  const catalog = await response.json();
  const featured = catalog.featured || [];
  const rank = model => featured.includes(model.id) ? featured.indexOf(model.id) : featured.length;
  models = catalog.models.sort((a, b) => rank(a) - rank(b));
  for (const m of models) {
    m.searchText = [m.name, m.category, m.task, m.parameters, m.macRepo, m.sourceRepo,
      m.macFormat, m.runtime, m.license, m.notes].join(" ").toLowerCase();
  }
  $("#model-count").textContent = models.length;
  $("#version").textContent = `v${catalog.catalogVersion}`;
  $("#version").href += `/tag/v${catalog.catalogVersion}`;
  $("#reviewed").textContent = `Reviewed ${catalog.lastReviewed}`;
  setupHardware(catalog.hardware);
  makeCategories();
  search.value = params.get("q") || "";
  if (statuses.has(params.get("status"))) statusFilter.value = params.get("status");
  if (Array.from(sizeFilter.options).some(o => o.value === params.get("size"))) sizeFilter.value = params.get("size");
  if (Array.from(order.options).some(o => o.value === params.get("sort"))) order.value = params.get("sort");
  for (const id of saved) {
    if (!models.some(m => m.id === id)) saved.delete(id);
  }
  savedOnly = params.get("saved") === "1";
  showSavedCount();
  setView(readPreference("view") === "list" ? "list" : "grid");
  render();
  $(".directory").hidden = true;
  $(".controls").hidden = $(".presentation").hidden = false;
  if (category) {
    const selected = $('[aria-pressed="true"]', categories);
    categories.scrollLeft = selected.offsetLeft - categories.offsetLeft - 12;
  }
  openLinkedModel();
  if (location.hash === "#how-to-read") $(".guide").scrollIntoView();
}

loadCatalog().catch(error => {
  $(".load-error").hidden = false;
  console.error(error);
});
