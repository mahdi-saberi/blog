const root = new URL(document.documentElement.dataset.root, document.baseURI);
const faNumber = new Intl.NumberFormat("fa-IR");

const themeToggle = document.querySelector("[data-theme-toggle]");
const systemTheme = window.matchMedia("(prefers-color-scheme: dark)");
let manualTheme = false;
try {
  const savedTheme = localStorage.getItem("blog-theme");
  manualTheme = savedTheme === "light" || savedTheme === "dark";
} catch {}

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  themeToggle.setAttribute("aria-pressed", String(theme === "dark"));
  themeToggle.title = theme === "dark" ? "تغییر به تم روشن" : "تغییر به تم تیره";
}

applyTheme(document.documentElement.dataset.theme);
themeToggle.addEventListener("click", () => {
  const theme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  manualTheme = true;
  applyTheme(theme);
  try { localStorage.setItem("blog-theme", theme); } catch {}
});
systemTheme.addEventListener("change", ({ matches }) => {
  if (!manualTheme) applyTheme(matches ? "dark" : "light");
});

const archive = document.querySelector("[data-archive]");
if (archive) {
  const controls = archive.querySelector("[data-topic-controls]");
  const buttons = [...controls.querySelectorAll("[data-topic]")];
  const cards = [...archive.querySelectorAll("[data-post-topic]")];
  const status = archive.querySelector("[data-filter-status]");

  function filterArchive() {
    const topic = new URLSearchParams(location.search).get("topic") || "";
    const selected = buttons.find((button) => button.dataset.topic === topic) ?? buttons[0];
    buttons.forEach((button) => button.setAttribute("aria-pressed", String(button === selected)));
    let visible = 0;
    for (const card of cards) {
      card.hidden = Boolean(selected.dataset.topic && card.dataset.postTopic !== selected.dataset.topic);
      if (!card.hidden) visible += 1;
    }
    status.textContent = `${faNumber.format(visible)} نوشته`;
  }

  controls.hidden = false;
  filterArchive();
  controls.addEventListener("click", ({ target }) => {
    const button = target.closest("button[data-topic]");
    if (!button || button.getAttribute("aria-pressed") === "true") return;
    const url = new URL(location.href);
    if (button.dataset.topic) url.searchParams.set("topic", button.dataset.topic);
    else url.searchParams.delete("topic");
    history.pushState(null, "", url);
    filterArchive();
  });
  window.addEventListener("popstate", filterArchive);
}

const dialog = document.querySelector("[data-search-dialog]");
const openSearch = document.querySelector("[data-open-search]");
const searchForm = dialog.querySelector("[data-search-form]");
const searchInput = searchForm.querySelector("input");
const searchStatus = dialog.querySelector("[data-search-status]");
const resultsList = dialog.querySelector("[data-search-results]");
let indexPromise;
let searchIndex;

function normalize(text) {
  return text.toLowerCase()
    .replace(/[يى]/gu, "ی")
    .replace(/ك/gu, "ک")
    .replace(/[\u064b-\u065f\u0670\u0640]/gu, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

function renderResults() {
  if (!searchIndex) return;
  const query = normalize(searchInput.value);
  const terms = query ? query.split(" ") : [];
  const matches = [];
  for (const entry of searchIndex) {
    if (!terms.every((term) => entry.searchBody.includes(term))) continue;
    const score = terms.reduce((sum, term) => sum + Number(entry.searchTitle.includes(term)), 0);
    matches.push({ entry, score });
  }
  matches.sort((a, b) => b.score - a.score);
  searchStatus.textContent = query
    ? matches.length ? `${faNumber.format(matches.length)} نوشته پیدا شد` : "نوشته‌ای پیدا نشد."
    : matches.length ? "تازه‌ترین نوشته‌ها" : "هنوز نوشته‌ای منتشر نشده است.";

  resultsList.replaceChildren();
  for (const { entry } of matches.slice(0, 10)) {
    const item = document.createElement("li");
    const link = document.createElement("a");
    const tag = document.createElement("span");
    const heading = document.createElement("strong");
    const description = document.createElement("span");
    link.href = new URL(entry.url, root).href;
    tag.textContent = entry.topic;
    heading.textContent = entry.title;
    description.textContent = entry.description;
    link.append(tag, heading, description);
    item.append(link);
    resultsList.append(item);
  }
}

async function showSearch() {
  if (dialog.open) return;
  dialog.showModal();
  searchInput.focus();
  if (searchIndex) {
    renderResults();
    return;
  }

  searchStatus.textContent = "در حال آماده‌سازی جست‌وجو…";
  indexPromise ??= fetch(new URL("assets/search.json", root)).then((response) => {
    if (!response.ok) throw new Error("Search index unavailable");
    return response.json();
  });

  try {
    const entries = await indexPromise;
    searchIndex = entries.map((entry) => ({
      ...entry,
      searchTitle: normalize(entry.title),
      searchBody: normalize([entry.title, entry.topic, entry.description, entry.text].join(" "))
    }));
    renderResults();
  } catch {
    indexPromise = undefined;
    searchStatus.textContent = "جست‌وجو در دسترس نیست. می‌توانید نوشته‌ها را در آرشیو مرور کنید.";
  }
}

openSearch.addEventListener("click", showSearch);
searchInput.addEventListener("input", renderResults);
searchForm.addEventListener("submit", (event) => {
  event.preventDefault();
  resultsList.querySelector("a")?.click();
});
dialog.addEventListener("click", ({ target }) => {
  if (target === dialog) dialog.close();
});
document.addEventListener("keydown", (event) => {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    showSearch();
  }
});
