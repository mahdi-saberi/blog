export const site = {
  author: "مهدی صابری",
  title: "وبلاگ مهدی صابری",
  description: "یادداشت‌هایی درباره تصمیم‌های فنی، کار تیمی و فناوری در صنعت بیمه.",
  url: "https://mahdi-saberi.github.io/blog/",
  github: "https://github.com/mahdi-saberi"
};

const icons = {
  search: '<circle cx="10.8" cy="10.8" r="6.3"/><path d="m16 16 4 4"/>',
  moon: '<path d="M20.5 15.1A8.8 8.8 0 0 1 8.9 3.5a8.8 8.8 0 1 0 11.6 11.6Z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>'
};

function icon(name, className = "") {
  return `<svg class="${className}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]}</svg>`;
}

export function escape(text) {
  const entities = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
  return String(text).replace(/[&<>"']/g, (character) => entities[character]);
}

function header(root, section) {
  const navigation = [
    { id: "home", path: "", label: "خانه" },
    { id: "archive", path: "archive/", label: "نوشته‌ها" },
    { id: "about", path: "about/", label: "درباره من" }
  ];
  return `
    <header class="masthead">
      <div class="shell masthead-inner">
        <a class="brand" href="${root}">
          <span class="brand-mark" aria-hidden="true">م</span>
          <span class="brand-text"><strong>${site.author}</strong><span lang="en" dir="ltr">MAHDI SABERI</span></span>
        </a>
        <nav class="navigation" aria-label="منوی وبلاگ">
          ${navigation.map(({ id, path, label }) => `<a href="${root}${path}"${section === id ? ' aria-current="page"' : ""}>${label}</a>`).join("")}
        </nav>
        <div class="masthead-tools">
          <button class="tool-button search-trigger js-control" type="button" aria-label="جست‌وجوی نوشته‌ها" data-open-search title="جست‌وجو">
            ${icon("search")}<span>جست‌وجو</span>
          </button>
          <button class="tool-button theme-toggle js-control" type="button" aria-label="تم تیره" aria-pressed="false" data-theme-toggle title="تم تیره">
            ${icon("moon", "moon-icon")}${icon("sun", "sun-icon")}
          </button>
        </div>
      </div>
    </header>`;
}

function footer(root) {
  return `
    <footer class="site-footer">
      <div class="shell footer-inner">
        <span>وبلاگ ${site.author}</span>
        <nav aria-label="پیوندهای وبلاگ">
          <a href="${root}about/">درباره من</a>
          <a href="${site.github}" rel="me" lang="en" dir="ltr">GitHub</a>
          <a href="${root}rss.xml" lang="en" dir="ltr">RSS</a>
        </nav>
      </div>
    </footer>`;
}

function searchDialog() {
  return `
    <dialog class="search-dialog" aria-labelledby="search-title" data-search-dialog>
      <div class="dialog-inner">
        <div class="dialog-heading">
          <h2 id="search-title">جست‌وجوی نوشته‌ها</h2>
          <form method="dialog">
            <button type="submit" class="tool-button" aria-label="بستن">${icon("close")}</button>
          </form>
        </div>
        <form class="search-form" role="search" data-search-form>
          <label for="search-input" class="visually-hidden">عنوان، موضوع یا کلیدواژه</label>
          ${icon("search")}
          <input type="search" id="search-input" name="q" placeholder="عنوان، موضوع یا کلیدواژه…" autocomplete="off" autofocus>
        </form>
        <p class="search-status" data-search-status role="status"></p>
        <ul class="search-results" data-search-results></ul>
      </div>
    </dialog>`;
}

export function layout({ title, description, route, section, content, published, notFound = false }) {
  const depth = route.split("/").filter(Boolean).length;
  const root = notFound ? new URL(site.url).pathname : "../".repeat(depth) || "./";
  const fullTitle = title ? `${title} | ${site.title}` : site.title;
  const canonical = new URL(route, site.url).href;
  return `<!doctype html>
<html lang="fa" dir="rtl" data-root="${root}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escape(fullTitle)}</title>
  <meta name="description" content="${escape(description)}">
  ${notFound ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${canonical}">`}
  <meta property="og:type" content="${published ? "article" : "website"}">
  <meta property="og:locale" content="fa_IR">
  <meta property="og:site_name" content="${site.title}">
  <meta property="og:title" content="${escape(fullTitle)}">
  <meta property="og:description" content="${escape(description)}">
  <meta property="og:url" content="${canonical}">
  <meta property="og:image" content="${site.url}assets/atrium.webp">
  <meta name="twitter:card" content="summary_large_image">
${published ? `  <meta property="article:published_time" content="${published}T00:00:00+03:30">\n` : ""}  <link rel="alternate" type="application/rss+xml" title="${site.title}" href="${root}rss.xml">
  <link rel="icon" href="${root}assets/favicon.svg" type="image/svg+xml">
  <link rel="preload" href="${root}assets/vazirmatn.woff2" as="font" type="font/woff2" crossorigin>
  <script>
    (() => {
      let theme;
      try { theme = localStorage.getItem('blog-theme'); } catch {}
      const dark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      document.documentElement.dataset.theme = theme === 'light' || theme === 'dark' ? theme : dark ? 'dark' : 'light';
      document.documentElement.classList.add('js');
    })();
  </script>
  <link rel="stylesheet" href="${root}assets/site.css">
  <script src="${root}assets/site.js" defer></script>
</head>
<body>
  <a class="skip-link" href="#main">رفتن به محتوا</a>
${header(root, section)}
  <main id="main" tabindex="-1">${content}
  </main>
${footer(root)}
${searchDialog()}
</body>
</html>
`;
}

function postMeta(post) {
  return `<div class="post-meta">
    <time datetime="${post.date}">${post.dateLabel}</time>
    <span class="meta-dot" aria-hidden="true"></span>
    <span>${post.readLabel}</span>
  </div>`;
}

function cards(posts, root, heading = "h3") {
  return `<ul class="card-grid" role="list">
    ${posts.map((post) => `<li data-post-topic="${post.topic}">
      <article class="post-card">
        <img class="post-card-image" src="${root}assets/${escape(post.image)}" alt="${escape(post.imageAlt)}" width="${post.imageWidth}" height="${post.imageHeight}" loading="lazy" decoding="async">
        <span class="topic-label ${post.topic}">${escape(post.topicLabel)}</span>
        <${heading}><a href="${root}${post.route}">${escape(post.title)}</a></${heading}>
        <p>${escape(post.description)}</p>
        ${postMeta(post)}
      </article>
    </li>`).join("")}
  </ul>`;
}

export function homepage(posts) {
  return `
    <section class="shell hero" aria-labelledby="hero-title">
      <div class="hero-copy">
        <p class="eyebrow">وبلاگ مهدی صابری</p>
        <h1 id="hero-title">ساختن سیستم‌ها،<br><em>رهبری تیم‌ها</em></h1>
        <p class="hero-description">${site.description}</p>
        <div class="hero-actions">
          <a class="button" href="#posts">مرور نوشته‌ها</a>
          <a class="text-link" href="about/">درباره من</a>
        </div>
      </div>
      <div class="hero-image">
        <img src="assets/atrium.webp" alt="نور آفتاب روی پله‌ها و ستون‌های یک بنای بتنی" width="1260" height="840" fetchpriority="high">
      </div>
    </section>
    <section class="shell home-posts" id="posts" aria-labelledby="posts-title">
      <div class="section-heading">
        <h2 id="posts-title">تازه‌ترین نوشته‌ها</h2>
        <a class="text-link" href="archive/">آرشیو نوشته‌ها</a>
      </div>
      ${cards(posts.slice(0, 3), "./")}
    </section>
    <section class="shell home-about" aria-labelledby="about-title">
      <div class="author-panel">
        <div class="author-panel-title">
          <span class="brand-mark" aria-hidden="true">م</span>
          <div>
            <h2 id="about-title">مهدی صابری</h2>
            <p>مدیر فنی و مدرس فناوری اطلاعات</p>
          </div>
        </div>
        <p>در کارم روی سامانه‌های سازمانی و صنعت بیمه تمرکز دارم. اینجا درباره تصمیم‌هایی می‌نویسم که برای ساخت و اداره این سامانه‌ها باید میان تیم فنی و کسب‌وکار گرفته شوند.</p>
        <a class="text-link" href="about/">درباره من</a>
      </div>
    </section>`;
}

export function archivePage(posts, topics) {
  const filters = Object.entries(topics).filter(([id]) => posts.some((post) => post.topic === id));
  return `
    <section class="shell inner-page archive-page" aria-labelledby="archive-title" data-archive>
      <header class="page-intro">
        <h1 id="archive-title">آرشیو نوشته‌ها</h1>
        <p>یادداشت‌ها را به ترتیب انتشار یا بر اساس موضوع مرور کنید.</p>
      </header>
      <div class="filters" aria-label="موضوع نوشته‌ها" role="group" data-topic-controls hidden>
        <button type="button" class="filter" data-topic="" aria-pressed="true">همه نوشته‌ها</button>
        ${filters.map(([id, label]) => `<button type="button" class="filter" data-topic="${id}" aria-pressed="false">${escape(label)}</button>`).join("")}
      </div>
      <p class="visually-hidden" data-filter-status role="status"></p>
      ${cards(posts, "../", "h2")}
    </section>`;
}

export function aboutPage() {
  return `
    <section class="shell inner-page about-page" aria-labelledby="about-title">
      <div class="about-copy">
        <header class="page-intro">
          <p class="eyebrow">درباره من</p>
          <h1 id="about-title">مهدی صابری</h1>
          <p>مدیر فنی و مدرس فناوری اطلاعات</p>
        </header>
        <div class="prose">
          <p>بخش عمده‌ای از کارم به ساخت و اداره نرم‌افزارهای سازمانی، رهبری تیم‌های فنی و سامانه‌های صنعت بیمه مربوط بوده است. در تدریس هم برایم مهم است که بتوانیم هر مفهوم فنی را با یک مسئله واقعی توضیح دهیم.</p>
          <p>در این وبلاگ می‌خواهم تصمیم‌های پشت یک سامانه را مرور کنم. از اینکه مسئولیت داده را چطور میان ماژول‌ها تعریف کنیم تا اینکه چطور به تیم اختیار بدهیم و از تجربه تحویل نرم‌افزار یاد بگیریم.</p>
          <p>اگر به فناوری بیمه علاقه‌مندید، نوشته‌های مرتبط را در <a href="../archive/?topic=insurance">آرشیو فناوری بیمه</a> پیدا می‌کنید.</p>
        </div>
        <a class="button button-outline" href="${site.github}" rel="me">پروفایل گیت‌هاب</a>
        <a class="button button-outline" href="mailto:mahdi.saberi@gmail.com">mahdi.saberi@gmail.com</a>
      </div>
      <div class="about-visual">
        <img src="../assets/atrium.webp" alt="پلکان و دیوارهای یک بنای بتنی در نور آفتاب" width="1260" height="840">
      </div>
    </section>`;
}

export function postPage(post, related) {
  return `
    <article class="shell article-page">
      <header class="article-header">
        <a class="topic-label ${post.topic}" href="../../archive/?topic=${post.topic}">${escape(post.topicLabel)}</a>
        <h1>${escape(post.title)}</h1>
        <p>${escape(post.description)}</p>
        ${postMeta(post)}
      </header>
      <div class="article-body prose">${post.html}</div>
    </article>
${related.length ? `
      <section class="shell related-posts" aria-labelledby="related-title">
        <div class="section-heading">
          <h2 id="related-title">نوشته‌های دیگر</h2>
          <a class="text-link" href="../../archive/">آرشیو نوشته‌ها</a>
        </div>
        ${cards(related, "../../")}
      </section>` : ""}`;
}
