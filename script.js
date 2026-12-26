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
  $(".theme-icon").innerHTML = document.body.classList.contains("dark-mode") ? '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"/></svg>' : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.2 15.1A8.4 8.4 0 0 1 8.9 3.8 8.6 8.6 0 1 0 20.2 15.1Z"/></svg>';
});

$("#tickerPause").addEventListener("click", () => {
  $(".ticker-window").classList.toggle("ticker-paused");
  $("#tickerPause").innerHTML = $(".ticker-window").classList.contains("ticker-paused") ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m8 5 11 7-11 7z"/></svg>' : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14M16 5v14"/></svg>';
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
\n