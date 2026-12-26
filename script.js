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

// Newsletter signups are saved in the same Supabase project used by the CMS.
const NEWSLETTER_SUPABASE_URL = "https://ifavddahbpjwfvrzwifb.supabase.co";
const NEWSLETTER_SUPABASE_KEY = "sb_publishable_9sdVLo5gBnElTA44ULDIOA_U5bIZ5DA";
const newsletterClient = window.supabase
  ? window.supabase.createClient(NEWSLETTER_SUPABASE_URL, NEWSLETTER_SUPABASE_KEY)
  : null;

$("#newsletterForm").addEventListener("submit", async e => {
  e.preventDefault();

  const emailInput = $("#emailInput");
  const submitButton = $("#newsletterForm button[type='submit']");
  const message = $("#formMessage");
  const email = emailInput.value.trim().toLowerCase();

  if (!newsletterClient) {
    message.textContent = "Adeegga diiwaangelintu hadda ma shaqaynayo. Fadlan mar kale isku day.";
    return;
  }

  submitButton.disabled = true;
  message.textContent = "Waa la diiwaangelinayaa...";

  try {
    const { error } = await newsletterClient
      .from("newsletter_subscribers")
      .insert({ email });

    if (error) {
      if (error.code === "23505") {
        message.textContent = "Email-kan hore ayuu uga diiwaangashan yahay.";
      } else {
        console.error("Newsletter signup error:", error);
        message.textContent = "Diiwaangelintu way fashilantay. Fadlan mar kale isku day.";
      }
      return;
    }

    message.textContent = "Waad ku mahadsan tahay! Email-kaaga waa la diiwaangeliyey. Wax email ah hadda lama soo dirin.";
    emailInput.value = "";
  } catch (error) {
    console.error("Newsletter signup error:", error);
    message.textContent = "Diiwaangelintu way fashilantay. Fadlan mar kale isku day.";
  } finally {
    submitButton.disabled = false;
  }
});

$("#languageToggle").addEventListener("click", () => {
  alert("English version will be connected when bilingual content is added.");
});
