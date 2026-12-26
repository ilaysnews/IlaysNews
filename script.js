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
$("#searchForm").addEventListener("submit", e => {
  e.preventDefault();
  const query = $("#searchInput").value.trim();
  if(query) alert(`Raadinta “${query}” waxa lagu xiri doonaa CMS-ka marka backend-ka la dhiso.`);
});

// Newsletter uses the secure Supabase Edge Function; no public database insert.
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

$("#languageToggle").addEventListener("click", () => {
  alert("English version will be connected when bilingual content is added.");
});
