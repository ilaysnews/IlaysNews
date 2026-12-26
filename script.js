const $ = (s) => document.querySelector(s);
const dateNode = $("#todayDate");
const today = new Date();
dateNode.textContent = today.toLocaleDateString("so-SO", { weekday:"long", year:"numeric", month:"long", day:"numeric" });
$("#year").textContent = today.getFullYear();

$("#menuToggle").addEventListener("click", () => {
  $("#navLinks").classList.toggle("open");
});
$("#navLinks").querySelectorAll("a").forEach(link => link.addEventListener("click", () => $("#navLinks").classList.remove("open")));

$("#themeToggle").addEventListener("click", () => {
  document.body.classList.toggle("dark-mode");
  $(".theme-icon").textContent = document.body.classList.contains("dark-mode") ? "☀" : "☾";
});

$("#tickerPause").addEventListener("click", () => {
  $(".ticker-window").classList.toggle("ticker-paused");
  $("#tickerPause").textContent = $(".ticker-window").classList.contains("ticker-paused") ? "▶" : "Ⅱ";
});

const modal = $("#searchModal");
$("#searchOpen").addEventListener("click", () => {
  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");
  setTimeout(() => $("#searchInput").focus(), 30);
});
function closeSearch(){ modal.classList.remove("open"); modal.setAttribute("aria-hidden", "true"); }
$("#searchClose").addEventListener("click", closeSearch);
modal.addEventListener("click", e => { if(e.target === modal) closeSearch(); });
document.addEventListener("keydown", e => { if(e.key === "Escape") closeSearch(); });
$("#searchForm").addEventListener("submit", async e => {
  e.preventDefault();
  const query = $("#searchInput").value.trim();
  const results = $("#searchResults");
  const hint = $("#searchHint");
  if (!query) { $("#searchInput").focus(); return; }
  results.replaceChildren();
  hint.textContent = window.ILAYS_LANG?.() === "en" ? "Searching..." : "Waa la raadinayaa...";
  try {
    const english = window.ILAYS_LANG?.() === "en";
    const safe = query.replace(/[,%()]/g, " ").trim();
      const { data, error } = await dbSearch(query);
    if (error) throw error;
    results.replaceChildren();
    if (!data?.length) {
      hint.textContent = english ? "No matching articles found." : "Wax war ah lagama helin raadintaada.";
      return;
    }
    hint.textContent = (english ? "Search results: " : "Natiijooyinka raadinta: ") + data.length;
    data.forEach(article => {
      const link = document.createElement("a");
      link.className = "search-result";
      link.href = "/article/" + encodeURIComponent(article.slug);
      const title = document.createElement("strong");
      title.textContent = (english && article.title_en) || article.title;
      const summary = document.createElement("span");
      summary.textContent = (english && article.summary_en) || article.summary || "";
      link.append(title, summary);
      results.append(link);
    });
  } catch (error) {
    hint.textContent = window.ILAYS_LANG?.() === "en" ? "Search is temporarily unavailable. Please try again." : "Raadintu hadda ma shaqaynayso. Fadlan mar kale isku day.";
    console.error("ILAYS NEWS search failed:", error);
  }
});
let ilaysSearchClient;
async function dbSearch(query) {
  if (!window.supabase || typeof window.supabase.createClient !== "function") {
    throw new Error("Search service did not load. Please refresh and try again.");
  }
  if (!window.ILAYS_SUPABASE_URL || !window.ILAYS_SUPABASE_PUBLISHABLE_KEY) {
    throw new Error("Search is not configured yet.");
  }
  if (!ilaysSearchClient) {
    ilaysSearchClient = window.supabase.createClient(
      window.ILAYS_SUPABASE_URL,
      window.ILAYS_SUPABASE_PUBLISHABLE_KEY
    );
  }

  // Remove PostgREST filter syntax characters from user input so a search
  // term cannot break the OR filter. Keep Somali/English letters and numbers.
  const safe = query.normalize("NFKC")
    .replace(/[^\\p{L}\\p{N}\\s-]/gu, " ")
    .trim()
    .replace(/\\s+/g, " ");
  if (!safe) return { data: [], error: null };

  const pattern = "%" + safe + "%";
  return ilaysSearchClient
    .from("articles")
    .select("title,title_en,summary,summary_en,slug,published_at")
    .eq("status", "published")
    .or([
      "title.ilike." + pattern,
      "title_en.ilike." + pattern,
      "summary.ilike." + pattern,
      "summary_en.ilike." + pattern
    ].join(","))
    .order("published_at", { ascending: false, nullsFirst: false })
    .limit(30);
}

$("#newsletterForm").addEventListener("submit", async e => {
  e.preventDefault();
  const emailInput = $("#emailInput");
  const submitButton = $("#newsletterForm button[type='submit']");
  const message = $("#formMessage");
  const email = emailInput.value.trim().toLowerCase();
  submitButton.disabled = true;
  message.textContent = "Waa la dirayaa...";
  try {
    const response = await fetch(window.ILAYS_SUPABASE_URL + "/functions/v1/newsletter", {
      method: "POST",
      headers: { "Content-Type": "application/json", "apikey": window.ILAYS_SUPABASE_PUBLISHABLE_KEY },
      body: JSON.stringify({ action: "subscribe", email })
    });
    const result = await response.json().catch(() => ({ error: "Adeegga xaqiijinta weli lama hawlgelin. Fadlan mar dambe isku day." }));
    if (!response.ok) throw new Error(result.error || "Diiwaangelintu ma guulaysan.");
    message.textContent = "Fadlan ka eeg iimaylkaaga xiriirka xaqiijinta.";
    emailInput.value = "";
  } catch (error) {
    message.textContent = error.message || "Diiwaangelintu way fashilantay. Fadlan mar kale isku day.";
  } finally {
    submitButton.disabled = false;
  }
});

// Language switching is handled by /language.js on the homepage and article pages.
