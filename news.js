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

    const renderLead = (article, secondaryArticles = []) => {
      const imageLink = article.image_url ? makeStoryLink(article, "lead-image-link", makeImage(article, "lead-image")) : null;
      const copyNode = make("div", "lead-copy");
      copyNode.append(makeTag(article), makeMeta(article));
      copyNode.append(make("h1", "", value(article, "title")));
      const summary = value(article, "summary");
      if (summary) copyNode.append(make("p", "", summary));
      copyNode.append(makeStoryLink(article, "story-link", make("span", "", copy.read)));
      const side = make("div", "lead-secondary");
      secondaryArticles.slice(0, 2).forEach((story, index) => {
        const item = make("article", "lead-secondary-item");
        item.append(make("span", "lead-secondary-number", String(index + 1).padStart(2, "0")));
        item.append(makeTag(story), makeMeta(story));
        const heading = make("h2", "");
        heading.append(makeStoryLink(story, "", make("span", "", value(story, "title"))));
        item.append(heading);
        side.append(item);
      });
      leadRoot.replaceChildren(...(imageLink ? [imageLink, copyNode, side] : [copyNode, side]));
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

    renderLead(articles[0], articles.slice(1, 3));
    gridRoot.replaceChildren(...articles.slice(3, 7).map(renderGridCard));
    latestRoot.replaceChildren(...articles.slice(7, 22).map(renderLatest));
    const ticker=document.getElementById("breakingHeadline");
    if(ticker){ticker.textContent=value(articles[0],"title");ticker.href="/article/"+encodeURIComponent(articles[0].slug);}
    const tickerDate=document.getElementById("breakingDate");if(tickerDate)tickerDate.textContent=formatDate(articles[0]);
    const liveItems=articles.filter(a=>String(a.editorial_type||"").toLowerCase().includes("live"));
    const liveSection=document.getElementById("liveCoverage"),liveRoot=document.getElementById("liveList");
    if(liveItems.length&&liveSection&&liveRoot){liveSection.hidden=false;liveRoot.replaceChildren(...liveItems.slice(0,6).map(a=>{const card=make("article","live-update");card.append(make("time","",formatDate(a)));const h=make("h3");h.append(makeStoryLink(a,"",make("span","",value(a,"title"))));card.append(h);return card;}));}
    const shelves=document.getElementById("categorySections");
    if(shelves&&!categoryFilter){const groups=[{keys:["Somaliland"],so:"Somaliland",en:"Somaliland"},{keys:["Soomaaliya","Somalia"],so:"Soomaaliya",en:"Somalia"},{keys:["Afrika","Africa"],so:"Afrika",en:"Africa"},{keys:["Dunida","World"],so:"Dunida",en:"World"},{keys:["Ganacsiga","Business"],so:"Ganacsiga",en:"Business"},{keys:["Tiknoolajiyada","Technology"],so:"Tiknoolajiyada",en:"Technology"},{keys:["Ciyaaraha","Sports"],so:"Ciyaaraha",en:"Sports"}];
    shelves.replaceChildren(...groups.map(g=>{const matches=articles.filter(a=>g.keys.some(k=>[a.category,a.category_en].some(v=>String(v||"").toLowerCase()===k.toLowerCase()))).slice(0,3);if(!matches.length)return null;
    const sec=make("section","page-shell category-shelf"),head=make("div","editorial-section-head"),wrap=make("div");wrap.append(make("span","eyebrow",english?"LATEST REPORTING":"WARARKA UGU DAMBEEYEY"),make("h2","",english?g.en:g.so));head.append(wrap);
    const more=make("a","plain-link",english?"View all →":"Dhammaan →");more.href="/?category="+encodeURIComponent(g.keys[0]);head.append(more);const grid=make("div","shelf-grid");
    matches.forEach(a=>{const card=make("article","shelf-card");if(a.image_url)card.append(makeStoryLink(a,"",makeImage(a,"")));card.append(makeMeta(a));const h=make("h3");h.append(makeStoryLink(a,"",make("span","",value(a,"title"))));card.append(h);grid.append(card);});sec.append(head,grid);return sec;}).filter(Boolean));}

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