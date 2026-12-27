(async function () {
  const { createClient } = window.supabase;
  const db = createClient(window.ILAYS_SUPABASE_URL, window.ILAYS_SUPABASE_PUBLISHABLE_KEY);
  const slug = decodeURIComponent(location.pathname.split("/").filter(Boolean).pop() || "");
  const root = document.getElementById("articleContent");
  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  const english = window.ILAYS_LANG?.() === "en";
  const locale = english ? "en-US" : "so-SO";
  const make = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  };

  try {
    const { data, error } = await db
      .from("articles")
      .select("*")
      .eq("slug", slug)
      .eq("status", "published")
      .maybeSingle();

    if (error) throw error;
    root.replaceChildren();
    if (!data) {
      root.replaceChildren(
        make("div", "article-missing"),
      );
      const missing = root.firstElementChild;
      missing.append(
        make("span", "eyebrow", "ILAYS NEWS"),
        make("h1", "", english ? "Story not found" : "Warbixinta lama helin"),
        make("p", "article-error", english ? "This story is unavailable or may have been removed." : "Maqaalka aad raadisay lama heli karo ama waa la raray."),
        make("a", "article-back", english ? "Back to homepage" : "Ku noqo bogga hore")
      );
      missing.lastElementChild.href = "/";
      return;
    }

    const value = (field) => (english && data[field + "_en"]) || data[field] || "";
    const title = value("title");
    document.title = title + " — ILAYS NEWS";

    if (data.is_demo) {
      root.append(make("div", "demo-preview-banner", english
        ? "PREVIEW ONLY · DEMO ARTICLE · NOT LIVE"
        : "TUSAALE HORDHAC AH · MA AHA WAR TOOS AH"));
      root.lastElementChild.setAttribute("role", "note");
      root.append(make("span", "demo-story-label", english ? "DEMO" : "TUSAALE"));
    }

    root.append(make("span", "article-category", value("category")));
    root.append(make("h1", "", title));

    const summary = value("summary");
    if (summary) root.append(make("p", "article-summary", summary));

    const meta = make("div", "article-meta");
    const author = data.author_name || data.author || data.byline || "ILAYS NEWS";
    meta.append(make("span", "", author));
    const dateValue = data.published_at || data.created_at;
    if (dateValue) {
      const date = new Date(dateValue);
      if (!Number.isNaN(date.getTime())) {
        const time = make("time", "", new Intl.DateTimeFormat(locale, { dateStyle: "long" }).format(date));
        if (data.published_at) time.dateTime = data.published_at;
        meta.append(time);
      }
    }
    root.append(meta);

    if (data.image_url) {
      const image = make("img", "article-hero");
      image.src = data.image_url;
      image.alt = title;
      image.loading = "eager";
      root.append(image);
    }

    const copy = make("div", "article-copy");
    const body = value("body");
    body.split(/\n\s*\n/).filter(Boolean).forEach((block) => {
      copy.append(make("p", "", block));
    });
    root.append(copy);

    const back = make("a", "article-back", english ? "← More news" : "← Wararka kale");
    back.href = "/";
    root.append(back);
  } catch (error) {
    console.error("ILAYS NEWS: Could not load article:", error);
    root.replaceChildren(make("p", "article-error", english
      ? "This story could not be loaded. Please try again."
      : "Warbixinta lama soo rari karo. Fadlan mar kale isku day."));
  }
})();