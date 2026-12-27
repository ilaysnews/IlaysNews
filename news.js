(async function(){
  const { createClient } = window.supabase;
  const db = createClient(window.ILAYS_SUPABASE_URL, window.ILAYS_SUPABASE_PUBLISHABLE_KEY);

  const { data, error } = await db
    .from("articles")
    .select("title,title_en,slug,summary,summary_en,category,category_en,image_url,published_at")
    .eq("status", "published")
    .eq("is_demo", false)
    .order("published_at", { ascending: false, nullsFirst: false })
    .order("updated_at", { ascending: false })
    .limit(20);

  if (error) {
    console.error("ILAYS NEWS: Could not load published articles:", error.message);
    return;
  }

  const articles = data || [];
  if (!articles.length) return;

  const english = window.ILAYS_LANG && window.ILAYS_LANG() === "en";
  const value = (article, field) =>
    (english && article[field + "_en"]) || article[field] || "";

  const setText = (element, text) => {
    if (element && text) element.textContent = text;
  };

  const setImage = (element, article) => {
    if (!element || !article.image_url) return;
    element.src = article.image_url;
    element.alt = value(article, "title");
  };

  const setLink = (element, article) => {
    if (element && article.slug) {
      element.href = "/article/" + encodeURIComponent(article.slug);
    }
  };

  const setTime = (element, article) => {
    if (!element || !article.published_at) return;
    const date = new Date(article.published_at);
    element.textContent = date.toLocaleDateString(english ? "en-US" : "so-SO", {
      month: "short", day: "numeric"
    });
  };

  function fillStory(root, article, selectors) {
    if (!root || !article) return;
    setText(root.querySelector(selectors.title), value(article, "title"));
    setText(root.querySelector(selectors.summary), value(article, "summary"));
    setText(root.querySelector(selectors.category), value(article, "category"));
    setImage(root.querySelector(selectors.image), article);
    setLink(root.querySelector(selectors.link), article);
    setTime(root.querySelector("time, .light-meta"), article);
  }

  // The lead story is always the newest published article.
  const lead = document.querySelector(".lead-story");
  fillStory(lead, articles[0], {
    title: ".lead-copy h1",
    summary: ".lead-copy p",
    category: ".lead-copy .category",
    image: ".lead-image img",
    link: ".read-link"
  });
  setLink(lead && lead.querySelector(".lead-image"), articles[0]);

  // Three supporting stories.
  document.querySelectorAll(".side-story").forEach((card, index) => {
    const article = articles[index + 1];
    if (!article) { card.hidden = true; return; }
    card.hidden = false;
    fillStory(card, article, {
      title: "h2",
      summary: ".summary",
      category: ".category",
      image: "img",
      link: ".small-arrow"
    });
  });

  // Latest-news cards show the next three published articles.
  document.querySelectorAll(".news-card").forEach((card, index) => {
    const article = articles[index + 4];
    if (!article) { card.hidden = true; return; }
    card.hidden = false;
    fillStory(card, article, {
      title: "h3",
      summary: ".card-body p",
      category: ".category",
      image: ":scope > img",
      link: ".read-more"
    });
  });

  // Keep lower homepage sections connected to real published stories too.
  const regionArticle = articles[7];
  const region = document.querySelector(".region-feature");
  if (regionArticle && region) {
    fillStory(region, regionArticle, {
      title: "h3", summary: ".light-meta", category: ".category",
      image: "img", link: null
    });
    setLink(region, regionArticle);
  }

  const africaArticle = articles[8];
  const wide = document.querySelector(".wide-card");
  if (africaArticle && wide) {
    fillStory(wide, africaArticle, {
      title: "h3", summary: "p", category: ".category",
      image: "img", link: ".read-more"
    });
  }

  document.querySelectorAll(".brief-list article").forEach((card, index) => {
    const article = articles[index + 9];
    if (!article) { card.hidden = true; return; }
    card.hidden = false;
    fillStory(card, article, {
      title: "h3", summary: null, category: ".category",
      image: "img", link: null
    });
    setLink(card, article);
  });

  const opinionArticle = articles[12];
  const opinion = document.querySelector(".opinion-grid > article");
  if (opinionArticle && opinion) {
    fillStory(opinion, opinionArticle, {
      title: "h3", summary: "p", category: ".category",
      image: null, link: null
    });
    setImage(document.querySelector(".opinion-image img"), opinionArticle);
    setLink(opinion, opinionArticle);
  }
})();