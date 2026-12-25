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

$("#newsletterForm").addEventListener("submit", e => {
  e.preventDefault();
  $("#formMessage").textContent = "Mahadsanid! Foomkan waa tusaale frontend ah; backend ayaa loo baahan yahay si iimaylka loo kaydiyo.";
  $("#emailInput").value = "";
});

$("#languageToggle").addEventListener("click", () => {
  alert("English version will be connected when bilingual content is added.");
});
