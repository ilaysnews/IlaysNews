const $ = (selector) => document.querySelector(selector);

const today = new Date();
const yearNode = $("#year");
if (yearNode) yearNode.textContent = today.getFullYear();

const themeToggle = $("#themeToggle");
const themeIcon = $(".theme-icon");
const savedTheme = localStorage.getItem("ilays-theme");
if (savedTheme === "dark") document.body.classList.add("dark-mode");
if (themeIcon) themeIcon.textContent = document.body.classList.contains("dark-mode") ? "☀" : "☾";
themeToggle?.addEventListener("click", () => {
  document.body.classList.toggle("dark-mode");
  const dark = document.body.classList.contains("dark-mode");
  localStorage.setItem("ilays-theme", dark ? "dark" : "light");
  if (themeIcon) themeIcon.textContent = dark ? "☀" : "☾";
  themeToggle.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
});

const menuToggle = $("#menuToggle");
const siteMenu = $("#siteMenu");
menuToggle?.addEventListener("click", () => {
  const opening = siteMenu.hidden;
  siteMenu.hidden = !opening;
  menuToggle.setAttribute("aria-expanded", String(opening));
  menuToggle.setAttribute("aria-label", opening ? "Close menu" : "Open menu");
  $(".menu-glyph").textContent = opening ? "×" : "☰";
});
siteMenu?.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    siteMenu.hidden = true;
    menuToggle?.setAttribute("aria-expanded", "false");
    if ($(".menu-glyph")) $(".menu-glyph").textContent = "☰";
  });
});
document.addEventListener("click", (event) => {
  if (!siteMenu || siteMenu.hidden) return;
  if (!siteMenu.contains(event.target) && !menuToggle?.contains(event.target)) {
    siteMenu.hidden = true;
    menuToggle?.setAttribute("aria-expanded", "false");
    if ($(".menu-glyph")) $(".menu-glyph").textContent = "☰";
  }
});

const modal = $("#searchModal");
const searchInput = $("#searchInput");
const openSearch = () => {
  modal?.classList.add("open");
  modal?.setAttribute("aria-hidden", "false");
  window.setTimeout(() => searchInput?.focus(), 30);
};
const closeSearch = () => {
  modal?.classList.remove("open");
  modal?.setAttribute("aria-hidden", "true");
};
$("#searchOpen")?.addEventListener("click", openSearch);
$("#searchClose")?.addEventListener("click", closeSearch);
modal?.addEventListener("click", (event) => {
  if (event.target === modal) closeSearch();
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeSearch();
    if (siteMenu && !siteMenu.hidden) {
      siteMenu.hidden = true;
      menuToggle?.setAttribute("aria-expanded", "false");
      if ($(".menu-glyph")) $(".menu-glyph").textContent = "☰";
    }
  }
});

let searchClient;
async function dbSearch(query) {
  if (!window.supabase?.createClient || !window.ILAYS_SUPABASE_URL || !window.ILAYS_SUPABASE_PUBLISHABLE_KEY) {
    throw new Error("Search is not configured.");
  }
  if (!searchClient) {
    searchClient = window.supabase.createClient(
      window.ILAYS_SUPABASE_URL,
      window.ILAYS_SUPABASE_PUBLISHABLE_KEY
    );
  }
  const safe = query.normalize("NFKC").replace(/[,%()]/g, " ").replace(/\s+/g, " ").trim();
  if (!safe) return { data: [], error: null };
  const pattern = "%" + safe + "%";
  return searchClient
    .from("articles")
    .select("*")
    .eq("status", "published")
    .eq("is_demo", true)
    .or(["title.ilike." + pattern, "summary.ilike." + pattern, "category.ilike." + pattern].join(","))
    .order("published_at", { ascending: false, nullsFirst: false })
    .limit(30);
}

$("#searchForm")?.addEventListener("submit", async (event) => {
  event.preventDefault();
  const query = searchInput?.value.trim() || "";
  const results = $("#searchResults");
  const hint = $("#searchHint");
  if (!query || !results || !hint) return;
  results.replaceChildren();
  const english = window.ILAYS_LANG?.() === "en";
  hint.textContent = english ? "Searching…" : "Waa la raadinayaa…";
  try {
    const { data, error } = await dbSearch(query);
    if (error) throw error;
    if (!data?.length) {
      hint.textContent = english ? "No matching published articles." : "Wax war ah lagama helin raadintaada.";
      return;
    }
    hint.textContent = (english ? "Search results: " : "Natiijooyinka raadinta: ") + data.length;
    data.forEach((article) => {
      if (!article.slug) return;
      const link = document.createElement("a");
      link.className = "search-result";
      link.href = "/article/" + encodeURIComponent(article.slug);
      if (article.is_demo) {
        const demo = document.createElement("small");
        demo.className = "demo-story-label";
        demo.textContent = english ? "DEMO · PREVIEW ONLY" : "TUSAALE · HORDHAC KELIYA";
        link.append(demo);
      }
      const title = document.createElement("strong");
      title.textContent = (english && article.title_en) || article.title || "";
      const summary = document.createElement("span");
      summary.textContent = (english && article.summary_en) || article.summary || "";
      link.append(title, summary);
      results.append(link);
    });
  } catch (error) {
    hint.textContent = english ? "Search is temporarily unavailable. Please try again." : "Raadintu hadda ma shaqaynayso. Fadlan mar kale isku day.";
    console.error("ILAYS NEWS search failed:", error);
  }
});

$("#newsletterForm")?.addEventListener("submit", async (event) => {
  event.preventDefault();
  const emailInput = $("#emailInput");
  const submitButton = $("#newsletterForm button[type='submit']");
  const message = $("#formMessage");
  const email = emailInput?.value.trim().toLowerCase();
  if (!email || !submitButton || !message) return;
  submitButton.disabled = true;
  message.textContent = window.ILAYS_LANG?.() === "en" ? "Submitting…" : "Waa la dirayaa…";
  try {
    const response = await fetch(window.ILAYS_SUPABASE_URL + "/functions/v1/newsletter", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "apikey": window.ILAYS_SUPABASE_PUBLISHABLE_KEY
      },
      body: JSON.stringify({ action: "subscribe", email })
    });
    const result = await response.json().catch(() => ({ error: "The subscription service is unavailable." }));
    if (!response.ok) throw new Error(result.error || "Subscription failed.");
    message.textContent = window.ILAYS_LANG?.() === "en"
      ? "Please check your email for the confirmation link."
      : "Fadlan ka eeg iimaylkaaga xiriirka xaqiijinta.";
    emailInput.value = "";
  } catch (error) {
    message.textContent = error.message || (window.ILAYS_LANG?.() === "en" ? "Subscription failed. Try again." : "Diiwaangelintu way fashilantay. Mar kale isku day.");
  } finally {
    submitButton.disabled = false;
  }
});