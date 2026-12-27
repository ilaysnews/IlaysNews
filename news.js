(async function () {
  const leadRoot = document.getElementById("leadStory");
  const gridRoot = document.getElementById("storyGrid");
  const latestRoot = document.getElementById("latestList");
  if (!leadRoot || !gridRoot || !latestRoot) return;

  const lang = window.ILAYS_LANG?.() || document.documentElement.lang || "so";
  const english = lang === "en";
  const locale = english ? "en-US" : "so-SO";
  const copy = {
    empty: english ? "No real stories have been published yet." : "Weli ma jiraan warar dhab ah oo la daabacay.",
    demo: english ? "PREVIEW EDITION · SOURCED REPORTING · NOT LIVE" : "NUQUL HORDHAC AH · WARAR ILO LEH · WELI MA AHA BOGGA TOOSKA AH",
    read: english ? "Read story" : "Akhri warbixinta",
    latest: english ? "Latest news" : "Wararkii ugu dambeeyay",
    top: english ? "Top stories" : "Wararka ugu muhiimsan",
    publication: "ILAYS NEWS"
  };

  const dateNode = document.getElementById("todayDate");
  const now = new Date();
  if (dateNode) {
    dateNode.textContent = new Intl.DateTimeFormat(locale, {
      weekday: "long", year: "numeric", month: "long", day: "numeric"
    }).format(now);
  }

  try {
    if (!window.supabase?.createClient || !window.ILAYS_SUPABASE_URL || !window.ILAYS_SUPABASE_PUBLISHABLE_KEY) {
      throw new Error("News service is not configured.");
    }

    const db = window.supabase.createClient(
      window.ILAYS_SUPABASE_URL,
      window.ILAYS_SUPABASE_PUBLISHABLE_KEY
    );
    const { data, error } = await db
      .from("articles")
      .select("*")
      .eq("status", "published")
            .order("published_at", { ascending: false, nullsFirst: false })
      .order("created_at", { ascending: false })
      .limit(40);

    if (error) throw error;

    const categoryFilter = new URLSearchParams(location.search).get("category");
    const articles = (data || []).filter(article =>
      article.slug && article.title &&
      (!categoryFilter || article.category === categoryFilter || article.category_en === categoryFilter)
    );

    const value = (article, field) =>
      (english && article[field + "_en"]) || article[field] || "";

    const formatDate = (article) => {
      const dateValue = article.published_at || article.created_at;
      if (!dateValue) return "";
      const date = new Date(dateValue);
      if (Number.isNaN(date.getTime())) return "";
      return new Intl.DateTimeFormat(locale, { dateStyle: "medium" }).format(date);
    };

    const make = (tag, className, text) => {
      const node = document.createElement(tag);
      if (className) node.className = className;
      if (text !== undefined) node.textContent = text;
      return node;
    };

    const demoBanner = make("div", "demo-preview-banner", copy.demo);
    demoBanner.setAttribute("role", "note");
    const intro = document.querySelector(".news-intro");
    if (articles.length && articles.every(article => article.is_demo) && intro && !intro.querySelector(".demo-preview-banner")) intro.insertBefore(demoBanner, document.getElementById("leadStory"));

    const makeMeta = (article) => {
      const meta = make("div", "story-meta");
      const author = article.author_name || article.author || article.byline || copy.publication;
      const authorNode = make("span", "story-author", author);
      const dateNode = make("time", "", formatDate(article));
      if (article.published_at) dateNode.dateTime = article.published_at;
      meta.append(authorNode);
      if (dateNode.textContent) meta.append(dateNode);
      return meta;
    };

    const makeTag = (article) => {
      const tag = make("span", "category-tag", value(article, "category"));
      if (article.is_demo) {
        const demo = make("span", "demo-story-label", english ? "PREVIEW" : "HORDHAC");
        tag.append(demo);
      }
      return tag;
    };

    const makeImage = (article, className) => {
      const image = make("img", className);
      image.src = article.image_url;
      image.alt = value(article, "title");
      image.loading = "lazy";
      image.decoding = "async";
      return image;
    };

    const makeStoryLink = (article, className, child) => {
      const link = make("a", className);
      link.href = "/article/" + encodeURIComponent(article.slug);
      if (child) link.append(child);
      return link;
    };

    const renderLead = (article) => {
      const imageLink = article.image_url ? makeStoryLink(article, "lead-image-link", makeImage(article, "lead-image")) : null;
      const copyNode = make("div", "lead-copy");
      copyNode.append(makeTag(article), makeMeta(article));
      copyNode.append(make("h1", "", value(article, "title")));
      const summary = value(article, "summary");
      if (summary) copyNode.append(make("p", "", summary));
      copyNode.append(makeStoryLink(article, "story-link", make("span", "", copy.read)));
      leadRoot.replaceChildren(...(imageLink ? [imageLink, copyNode] : [copyNode]));
    };

    const renderGridCard = (article) => {
      const card = make("article", "story-card");
      if (article.image_url) card.append(makeStoryLink(article, "story-card-image-link", makeImage(article, "")));
      const copyNode = make("div", "story-card-copy");
      copyNode.append(makeTag(article), makeMeta(article));
      copyNode.append(make("h3", "", ""));
      const heading = copyNode.querySelector("h3");
      heading.append(makeStoryLink(article, "", make("span", "", value(article, "title"))));
      card.append(copyNode);
      return card;
    };

    const renderLatest = (article) => {
      const item = make("article", "latest-item");
      const published = article.published_at || article.created_at;
      if (published) {
        const stamp = new Date(published);
        const time = make("time", "latest-time", Number.isNaN(stamp.getTime())
          ? "" : new Intl.DateTimeFormat(locale, { hour: "2-digit", minute: "2-digit" }).format(stamp));
        if (!Number.isNaN(stamp.getTime())) time.dateTime = stamp.toISOString();
        item.append(time);
      }
      if (article.image_url) item.append(makeStoryLink(article, "latest-image-link", makeImage(article, "")));
      const copyNode = make("div", "latest-item-copy");
      copyNode.append(makeTag(article), makeMeta(article));
      const heading = make("h3", "");
      heading.append(makeStoryLink(article, "", make("span", "", value(article, "title"))));
      copyNode.append(heading);
      const summary = value(article, "summary");
      if (summary) copyNode.append(make("p", "", summary));
      item.append(copyNode);
      return item;
    };

    if (!articles.length) {
      const empty = make("p", "empty-state", copy.empty);
      leadRoot.replaceChildren(empty);
      gridRoot.replaceChildren();
      latestRoot.replaceChildren();
      return;
    }

    renderLead(articles[0]);
    gridRoot.replaceChildren(...articles.slice(1, 5).map(renderGridCard));
    latestRoot.replaceChildren(...articles.slice(5, 15).map(renderLatest));

    // Editorial category shelves are built only from real published articles.
    // A category filter keeps the focused single-category homepage view.
    const editorialRoot = document.getElementById("editorialSections");
    if (editorialRoot) {
      editorialRoot.replaceChildren();
      if (!categoryFilter) {
        const seen = new Set();
        const categories = articles
          .map(article => article.category)
          .filter(category => category && !seen.has(category) && seen.add(category))
          .slice(0, 5);

        categories.forEach(category => {
          const stories = articles.filter(article => article.category === category).slice(0, 3);
          if (stories.length < 2) return;

          const shelf = make("section", "editorial-shelf");
          const heading = make("div", "editorial-list-heading");
          heading.append(make("h2", "", category));
          const more = make("a", "plain-link", english ? "View section" : "Warar dheeraad ah");
          more.href = "/?category=" + encodeURIComponent(category);
          heading.append(more);
          shelf.append(heading);

          const cards = make("div", "editorial-shelf-grid");
          stories.forEach(article => {
            const card = make("article", "editorial-shelf-card");
            if (article.image_url) {
              card.append(makeStoryLink(article, "editorial-shelf-image", makeImage(article, "")));
            }
            const content = make("div", "editorial-shelf-copy");
            content.append(makeMeta(article));
            const title = make("h3", "");
            title.append(makeStoryLink(article, "", make("span", "", value(article, "title"))));
            content.append(title);
            const summary = value(article, "summary");
            if (summary) content.append(make("p", "", summary));
            card.append(content);
            cards.append(card);
          });
          shelf.append(cards);
          editorialRoot.append(shelf);
        });
      }
    }

    if (!categoryFilter) {
      const renderEditorialList = (id, headingText, stories, mode) => {
        const root = document.getElementById(id);
        if (!root || !stories.length) return;
        const section = make("section", "editorial-feature-section " + mode);
        const heading = make("div", "editorial-list-heading");
        heading.append(make("h2", "", headingText));
        section.append(heading);
        const list = make("div", "editorial-feature-list");
        stories.forEach((article, index) => {
          const card = make("article", "editorial-feature-card");
          if (mode === "opinion") {
            const initials = (article.author_name || article.author || "ILAYS NEWS")
              .split(/\\s+/).slice(0, 2).map(part => part[0] || "").join("").toUpperCase();
            card.append(make("span", "editorial-author-avatar", initials));
          } else if (article.image_url) {
            card.append(makeStoryLink(article, "editorial-feature-thumb", makeImage(article, "")));
          }
          const copyNode = make("div", "editorial-feature-copy");
          if (mode === "opinion") copyNode.append(make("span", "editorial-author-name", article.author_name || article.author || "ILAYS NEWS"));
          else copyNode.append(make("span", "editorial-feature-number", String(index + 1).padStart(2, "0")));
          const title = make("h3", "");
          title.append(makeStoryLink(article, "", make("span", "", value(article, "title"))));
          copyNode.append(title);
          if (mode !== "opinion") copyNode.append(make("time", "", formatDate(article)));
          card.append(copyNode);
          list.append(card);
        });
        section.append(list);
        root.append(section);
      };

      const opinionStories = articles.filter(article =>
        /opinion|aragti|faallo|editorial/i.test([article.category, article.category_en, article.title, article.title_en].filter(Boolean).join(" "))
      ).slice(0, 3);
      renderEditorialList("editorialSections", english ? "Opinion" : "Aragti", opinionStories, "opinion");

      const readNext = articles.slice(1, 4);
      renderEditorialList("editorialSections", english ? "Read next" : "Akhri tan xigta", readNext, "read-next");
    }

    if (categoryFilter) {
      const title = document.querySelector(".news-intro .section-heading h2");
      if (title) title.textContent = categoryFilter;
    }
  } catch (error) {
    console.error("ILAYS NEWS: Could not load published articles:", error);
    leadRoot.replaceChildren(makeFallback(error, english));
    gridRoot.replaceChildren();
    latestRoot.replaceChildren();
  }

  function makeFallback(error, english) {
    const message = english
      ? "News could not be loaded right now. Please refresh and try again."
      : "Wararka hadda lama soo rari karo. Fadlan dib u cusboonaysii bogga.";
    const node = document.createElement("p");
    node.className = "empty-state";
    node.textContent = message;
    return node;
  }
})();