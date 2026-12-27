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
      .eq("is_demo", false)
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
        ? "PREVIEW EDITION · NOT LIVE"
        : "NUQUL HORDHAC AH · WELI MA AHA BOGGA TOOSKA AH"));
      root.lastElementChild.setAttribute("role", "note");
      root.append(make("span", "demo-story-label", english ? "PREVIEW" : "HORDHAC"));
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
      const figure = make("figure", "article-figure");
      const image = make("img", "article-hero");
      image.src = data.image_url;
      image.alt = data.image_caption || title;
      image.loading = "eager";
      figure.append(image);
      const captionText = data.image_caption || "";
      const creditText = data.image_credit || "";
      if (captionText || creditText) {
        const caption = make("figcaption", "article-image-caption");
        if (captionText) caption.append(make("span", "image-caption-text", captionText));
        if (creditText) {
          const credit = make("span", "image-credit");
          if (data.image_credit_url) {
            try {
              const creditUrl = new URL(data.image_credit_url);
              if (creditUrl.protocol === "https:") {
                const creditLink = make("a", "", creditText);
                creditLink.href = creditUrl.href;
                creditLink.target = "_blank";
                creditLink.rel = "noopener noreferrer";
                credit.append(creditLink);
              } else {
                credit.textContent = creditText;
              }
            } catch (_) {
              credit.textContent = creditText;
            }
          } else {
            credit.textContent = creditText;
          }
          caption.append(credit);
        }
        figure.append(caption);
      }
      root.append(figure);
    }

    const copy = make("div", "article-copy");
    const body = value("body");
    body.split(/\n\s*\n/).filter(Boolean).forEach((block) => {
      copy.append(make("p", "", block));
    });
    root.append(copy);

    if (data.source_url && data.source_name) {
      const source = make("aside", "article-source");
      source.append(make("strong", "", english ? "Source" : "Isha xogta"));
      const sourceLink = make("a", "", data.source_name);
      try {
        const parsed = new URL(data.source_url);
        if (parsed.protocol === "https:") {
          sourceLink.href = parsed.href;
          sourceLink.target = "_blank";
          sourceLink.rel = "noopener noreferrer";
          source.append(sourceLink);
        } else {
          source.append(make("span", "", data.source_name));
        }
      } catch (_) {
        source.append(make("span", "", data.source_name));
      }
      if (data.source_date) {
        const sourceDate = new Date(data.source_date + "T12:00:00");
        if (!Number.isNaN(sourceDate.getTime())) {
          source.append(make("time", "", (english ? "Original report: " : "Warbixintii asalka ahayd: ") +
            new Intl.DateTimeFormat(locale, { dateStyle: "long" }).format(sourceDate)));
        }
      }
      root.append(source);
    }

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