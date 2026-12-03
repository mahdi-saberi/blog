import { mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { marked } from "marked";
import { aboutPage, archivePage, escape, homepage, layout, postPage, site } from "./layout.mjs";

const articles = new URL("../articles/", import.meta.url);
const output = new URL("../docs/", import.meta.url);
const { posts: entries, topics } = JSON.parse(await readFile(new URL("index.json", articles), "utf8"));
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const persianDate = new Intl.DateTimeFormat("fa-IR", { dateStyle: "long", timeZone: "UTC" });
const persianNumber = new Intl.NumberFormat("fa-IR");
const slugs = new Set();

const posts = [];
for (const entry of entries) {
  const { date, description, slug, title, topic } = entry;
  if (!slugPattern.test(slug) || slugs.has(slug) || !slugPattern.test(topic) || !Object.hasOwn(topics, topic) || !title || !description) {
    throw new Error(`Invalid or duplicated article metadata: ${slug}`);
  }
  const timestamp = new Date(`${date}T00:00:00Z`);
  if (!Number.isFinite(timestamp.getTime()) || timestamp.toISOString().slice(0, 10) !== date) {
    throw new Error(`Invalid date for ${slug}: ${date}`);
  }

  slugs.add(slug);
  const markdown = await readFile(new URL(`${slug}.md`, articles), "utf8");
  const minutes = Math.max(1, Math.ceil(markdown.trim().split(/\s+/u).length / 170));
  posts.push({
    ...entry,
    timestamp,
    dateLabel: persianDate.format(timestamp),
    readLabel: `${persianNumber.format(minutes)} دقیقه مطالعه`,
    topicLabel: topics[topic],
    route: `posts/${slug}/`,
    html: marked.parse(markdown),
    markdown
  });
}
posts.sort((a, b) => b.timestamp - a.timestamp);

const pages = [
  { route: "", section: "home", description: site.description, content: homepage(posts) },
  { route: "archive/", section: "archive", title: "آرشیو نوشته‌ها", description: "آرشیو نوشته‌های مهدی صابری درباره مهندسی نرم‌افزار، رهبری فنی و فناوری بیمه.", content: archivePage(posts, topics) },
  { route: "about/", section: "about", title: "درباره من", description: "درباره مهدی صابری، مدیر فنی و مدرس فناوری اطلاعات.", content: aboutPage() },
  ...posts.map((post) => ({
    route: post.route,
    section: "article",
    title: post.title,
    description: post.description,
    published: post.date,
    content: postPage(post, posts.filter((entry) => entry !== post).slice(0, 2))
  }))
];

const files = new Map(pages.map((page) => [`${page.route}index.html`, layout(page)]));
files.set("404.html", layout({
  notFound: true,
  route: "404.html",
  title: "صفحه پیدا نشد",
  description: "صفحه مورد نظر در این وبلاگ پیدا نشد.",
  content: `<section class="shell inner-page not-found">
    <h1>صفحه پیدا نشد</h1>
    <p>می‌توانید از صفحه اصلی یا آرشیو، نوشته دلخواهتان را پیدا کنید.</p>
    <a class="button" href="${site.url}">بازگشت به خانه</a>
  </section>`
}));
files.set(".nojekyll", "");
files.set("assets/search.json", JSON.stringify(posts.map(({ title, description, topicLabel, route, markdown }) => ({
  title, description, topic: topicLabel, url: route, text: markdown
}))));
files.set("rss.xml", `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${site.title}</title>
    <link>${site.url}</link>
    <atom:link href="${site.url}rss.xml" rel="self" type="application/rss+xml"/>
    <description>${escape(site.description)}</description>
    <language>fa</language>
    ${posts.map((post) => `<item>
      <title>${escape(post.title)}</title>
      <link>${site.url}${post.route}</link>
      <guid>${site.url}${post.route}</guid>
      <pubDate>${post.timestamp.toUTCString()}</pubDate>
      <description>${escape(post.description)}</description>
      <category>${escape(post.topicLabel)}</category>
    </item>`).join("\n    ")}
  </channel>
</rss>
`);
files.set("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  ${pages.map(({ route, published }) => `<url><loc>${site.url}${route}</loc>${published ? `<lastmod>${published}</lastmod>` : ""}</url>`).join("\n  ")}
</urlset>
`);

for (const [file, contents] of files) {
  await mkdir(new URL("./", new URL(file, output)), { recursive: true });
  await writeFile(new URL(file, output), contents);
}

const postOutput = new URL("posts/", output);
let generated = [];
try {
  generated = await readdir(postOutput, { withFileTypes: true });
} catch (error) {
  if (error.code !== "ENOENT") throw error;
}
for (const entry of generated) {
  if (entry.isDirectory() && slugPattern.test(entry.name) && !slugs.has(entry.name)) {
    await rm(new URL(`${entry.name}/`, postOutput), { recursive: true });
  }
}

console.log(`Built ${pages.length} pages and ${posts.length} articles in docs/.`);
