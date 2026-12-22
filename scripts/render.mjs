// Renders the LaCell Tech website from the editable content in content/ (managed in Pages CMS).
//   content/settings.json      business details used on every page
//   content/pages/*.json       one file per page (home, about, services, ...)
//   content/repairs/*.json     repair pages; each file becomes /<file name>
// renderSite() returns { "<served path>": "<file text>" } for every generated file.
import { readFile, readdir } from "node:fs/promises";
import { join } from "node:path";

const SITE_URL = "https://lacelltech.ca";

// ---------- helpers ----------
const html = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const attr = (s) => html(s).replace(/"/g, "&quot;");
const lines = (s) => html(String(s ?? "").trim()).replace(/\r?\n/g, "<br>"); // plain text, line breaks kept
const paras = (s) => String(s ?? "").trim().split(/\r?\n\s*\r?\n/).filter(Boolean).map((p) => `<p>${lines(p)}</p>`).join("");
const list = (v) => (Array.isArray(v) ? v : []).filter((x) => x !== null && x !== undefined && x !== "");
const num = (i, pad = 2) => String(i + 1).padStart(pad, "0");
const telLink = (phone) => "+1" + String(phone).replace(/\D/g, "").replace(/^1(?=\d{10}$)/, "");
const has = (section) => section && (section.title || section.kicker || list(section.items).length);

async function readJson(path) {
  try {
    return JSON.parse(await readFile(path, "utf8"));
  } catch (err) {
    throw new Error(`Could not read ${path}: ${err.message}`);
  }
}

// ---------- shared layout ----------
function head(s, { path, seo = {}, extra = "" }) {
  const url = SITE_URL + (path === "/" ? "/" : path);
  const title = seo.title || "LaCell Tech";
  const desc = seo.description || "";
  const image = SITE_URL + (s.share_image || "/assets/og-image.jpg");
  return `<!doctype html><html lang="en-CA"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>${html(title)}</title><link rel="icon" type="image/png" sizes="48x48" href="/assets/favicon-48.png"><link rel="apple-touch-icon" href="/assets/favicon-180.png"><meta name="theme-color" content="#ffffff"><meta property="og:title" content="${attr(seo.share_title || title)}"><meta property="og:description" content="${attr(seo.share_description || desc)}"><meta property="og:type" content="website"><meta property="og:url" content="${attr(url)}"><meta property="og:site_name" content="LaCell Tech"><meta property="og:image" content="${attr(image)}"><meta name="twitter:card" content="summary_large_image"><meta name="description" content="${attr(desc)}"><link rel="canonical" href="${attr(url)}"><link rel="stylesheet" href="/styles.css"><script src="/main.js" defer></script>${extra}</head>`;
}

function header(s) {
  const tel = telLink(s.phone);
  return `<body><div class="announcement"><div class="container"><span>Visit us at Malden Square in LaSalle</span><div><a href="tel:${tel}">Phone <strong>${html(s.phone)}</strong></a></div></div></div><header class="site-header"><div class="container header-inner"><a class="logo" href="/" aria-label="LaCell Tech home"><img src="/assets/lacell-tech-logo.png" alt="LaCell Tech"></a><nav class="main-nav" aria-label="Primary"><a href="/services">Services</a><a href="/products">Products</a><a href="/about">About</a><a href="/contact">Contact</a></nav><div class="header-actions"><a class="phone-icon" href="tel:${tel}" aria-label="Call LaCell Tech">☎</a><a class="button button-primary" href="/repair-quote">Request a repair quote</a><button class="menu-toggle" aria-label="Open menu" aria-expanded="false">☰</button></div><nav class="mobile-drawer" aria-label="Mobile"><a href="/services">Services</a><a href="/products">Products</a><a href="/about">About</a><a href="/contact">Contact</a><a href="/repair-quote">Request a repair quote</a></nav></div></header>`;
}

function footer(s) {
  const year = new Date().getFullYear();
  return `<footer class="footer"><div class="container"><div class="footer-grid"><div><a class="logo" href="/"><img src="/assets/lacell-tech-logo.png" alt="LaCell Tech"></a><p class="footer-about">${lines(s.footer_about)}</p></div><div><h3>Explore</h3><div class="footer-links"><a href="/services">Repair services</a><a href="/products">Products</a><a href="/about">About LaCell Tech</a></div></div><div><h3>Support</h3><div class="footer-links"><a href="/repair-quote">Request a quote</a><a href="/contact">Contact &amp; location</a><a href="/faq">Frequently asked questions</a></div></div><div><h3>Contact</h3><div class="footer-links"><a href="tel:${telLink(s.phone)}">${html(s.phone)}</a><a href="mailto:${attr(s.email)}">${html(s.email)}</a><span>${html(s.address_street)}<br>${html(s.address_city)}, ${html(s.address_province)} ${html(s.address_postal)}</span></div></div></div><div class="footer-bottom"><span>© ${year} LaCell Tech. All rights reserved.</span><span><a href="/privacy">Privacy</a> · <a href="/terms">Terms</a></span></div></div></footer></body></html>`;
}

const page = (s, opts, main) => head(s, opts) + header(s) + `<main>${main}</main>` + footer(s);

// ---------- shared blocks ----------
function pageHero(hero = {}, trail = []) {
  const crumbs = ['<a href="/">Home</a>', ...trail.map(([label, href]) => `<a href="${attr(href)}">${html(label)}</a>`), html(hero.breadcrumb || hero.title)].join(" / ");
  return `<section class="page-hero"><div class="container"><div><div class="breadcrumb">${crumbs}</div><h1>${html(hero.title)}</h1></div><p>${lines(hero.intro)}</p></div></section>`;
}

const sectionHeading = (sec, link = "") =>
  `<div class="section-heading"><div><div class="kicker">${html(sec.kicker)}</div><h2 class="section-title">${lines(sec.title)}</h2></div>${link}</div>`;

const textLink = (text, href, external = false) =>
  text ? `<a class="text-link" href="${attr(href)}"${external ? ' target="_blank" rel="noreferrer"' : ""}>${html(text)}</a>` : "";

const bulletList = (items) => (list(items).length ? `<ul>${list(items).map((b) => `<li>${html(b)}</li>`).join("")}</ul>` : "");

const button = (text, href, style = "button-primary", external = false) =>
  text ? `<a class="button ${style}" href="${attr(href)}"${external ? ' target="_blank" rel="noreferrer"' : ""}>${html(text)}</a>` : "";

const faqList = (questions) =>
  `<div class="faq-list">${list(questions).map((q) => `<details class="faq"><summary>${html(q.question)}</summary><p>${lines(q.answer)}</p></details>`).join("")}</div>`;

const contentCards = (cards) =>
  `<div class="content-grid">${list(cards).map((c) => `<article class="content-card"><span>${html(c.tag)}</span><h2>${html(c.title)}</h2><p>${lines(c.text)}</p>${c.link_text ? `<a href="${attr(c.link || "/repair-quote")}">${html(c.link_text)}</a>` : ""}</article>`).join("")}</div>`;

const trustSection = (t = {}) =>
  `<section class="section trust"><div class="container trust-grid"><div><div class="kicker">${html(t.kicker)}</div><h2>${lines(t.title)}</h2></div><div class="trust-stats">${list(t.stats).map((x) => `<div class="trust-stat"><strong>${html(x.value)}</strong><span>${html(x.label)}</span></div>`).join("")}</div></div></section>`;

const productCards = (cards) =>
  `<div class="product-grid">${list(cards).map((c) => `<article class="product-card"><img src="${attr(c.image)}" alt="${attr(c.image_alt)}"><div><h3>${html(c.title)}</h3><p>${lines(c.text)}</p></div></article>`).join("")}</div>`;

function contactLines(s, { short = false } = {}) {
  const tel = `<a href="tel:${telLink(s.phone)}">${html(s.phone)}</a>`;
  if (short) {
    return `<div class="contact-lines"><div class="contact-line"><b>Call</b>${tel}</div><div class="contact-line"><b>Visit</b><span>${html(s.address_street)}<br>${html(s.address_city)}, ${html(s.address_province)}</span></div></div>`;
  }
  return `<div class="contact-lines"><div class="contact-line"><b>Address</b><span>${html(s.address_street)}<br>${html(s.address_city)}, ${html(s.address_province)} ${html(s.address_postal)}</span></div><div class="contact-line"><b>Phone</b>${tel}</div><div class="contact-line"><b>Email</b><a href="mailto:${attr(s.email)}">${html(s.email)}</a></div><div class="contact-line"><b>Hours</b><span>${html(s.hours_open)}<br><strong>${html(s.hours_closed)}</strong><br><a href="${attr(s.google_maps_link)}" target="_blank" rel="noreferrer">${html(s.hours_link_text)}</a></span></div></div>`;
}

const mapEmbed = (s, title, extra = "") => {
  const q = [s.address_street, s.address_city, s.address_province, s.address_postal].join(" ").replace(/,/g, "").trim().replace(/\s+/g, "+");
  return `<iframe class="map-embed" title="${attr(title)}" loading="lazy"${extra} src="${attr(`https://www.google.com/maps?q=${q}&output=embed`)}"></iframe>`;
};

// ---------- pages ----------
function home(s, c) {
  const { hero = {}, services = {}, products = {}, process = {}, requests = {}, location = {}, media = {}, devices = {}, issues = {}, trade_in = {}, faq = {} } = c;
  const tel = telLink(s.phone);
  const jsonLd = JSON.stringify({
    "@context": "https://schema.org", "@type": "ComputerStore", name: "LaCell Tech",
    telephone: "+1-" + String(s.phone).replace(/\D/g, "").replace(/^1(?=\d{10}$)/, "").replace(/(\d{3})(\d{3})(\d{4})/, "$1-$2-$3"),
    url: SITE_URL,
    address: { "@type": "PostalAddress", streetAddress: s.address_street, addressLocality: s.address_city, addressRegion: s.address_province === "Ontario" ? "ON" : s.address_province, postalCode: s.address_postal, addressCountry: "CA" },
    sameAs: [s.facebook, s.instagram].filter(Boolean),
  }).replace(/</g, "\\u003c");

  const main = [
    `<section class="hero"><div class="container hero-grid"><div class="hero-copy"><div class="kicker">${html(hero.kicker)}</div><h1>${html(hero.headline_start)}<br><span>${html(hero.headline_highlight)}</span> ${html(hero.headline_end)}</h1><p>${lines(hero.text)}</p><div class="hero-actions">${button(hero.button_text, "/repair-quote")}<a class="button button-light" href="tel:${tel}">Call ${html(s.phone)}</a></div><a class="rating-strip" href="${attr(s.google_maps_link)}" target="_blank" rel="noreferrer"><span class="google-g">G</span><span class="rating-copy"><strong>${html(hero.rating_title)}</strong><span>${html(hero.rating_text)}</span></span></a></div><div class="hero-photo"><div class="hero-photo-wrap"><video class="hero-media" autoplay muted loop playsinline preload="metadata" poster="${attr(hero.video_poster)}" aria-label="Official LaCell Tech technology reel"><source src="${attr(hero.video)}" type="video/mp4"></video><button class="hero-video-toggle" type="button" aria-label="Pause official LaCell Tech video">Ⅱ</button></div></div></div></section>`,

    `<section class="section"><div class="container">${sectionHeading(services, textLink(services.link_text, "/services"))}<div class="service-grid">${list(services.cards).map((x) => `<article class="service-card"><div class="service-card-photo"><img src="${attr(x.image)}" alt="${attr(x.image_alt)}" width="1200" height="800"></div><div class="service-card-body"><h3>${html(x.title)}</h3><p>${lines(x.text)}</p>${x.link_text ? `<a href="${attr(x.link)}">${html(x.link_text)}</a>` : ""}</div></article>`).join("")}</div></div></section>`,

    `<section class="section retail"><div class="container">${sectionHeading(products, textLink(products.link_text, "/products"))}${productCards(products.cards)}</div></section>`,

    `<section class="section"><div class="container process-grid"><div class="process-photo"><img src="${attr(process.image)}" alt="${attr(process.image_alt)}" width="1200" height="800"></div><div class="process-copy"><div class="kicker">${html(process.kicker)}</div><h2 class="section-title">${lines(process.title)}</h2><div class="steps">${list(process.steps).map((x, i) => `<div class="step"><span>${num(i)}</span><div><strong>${html(x.title)}</strong><p>${lines(x.text)}</p></div></div>`).join("")}</div>${button(process.button_text, "/repair-quote")}</div></div></section>`,

    trustSection(c.trust),

    `<section class="section" style="background:#fff"><div class="container">${sectionHeading(requests)}${contentCards(requests.cards)}</div></section>`,

    `<section class="section"><div class="container location-grid"><div class="location-copy"><div class="kicker">${html(location.kicker)}</div><h2 class="section-title">${lines(location.title)}</h2><p>${lines(location.text)}</p>${contactLines(s)}${button("Get directions", s.google_maps_link, "button-dark", true)}</div>${mapEmbed(s, "LaCell Tech location map", ' referrerpolicy="no-referrer-when-downgrade"')}</div></section>`,

    list(media.reels).length
      ? `<section class="section official-media"><div class="container">${sectionHeading(media, textLink(media.link_text, s.instagram, true))}<div class="reel-grid">${list(media.reels).map((r) => { const u = String(r.url || "").trim().replace(/\/?$/, "/"); return `<a class="reel-card" href="${attr(u)}" target="_blank" rel="noreferrer"><iframe src="${attr(u + "embed/captioned")}" title="${attr(r.title)}" loading="lazy"></iframe><span>Watch on Instagram</span></a>`; }).join("")}</div></div></section>`
      : "",

    `<section class="device-chooser"><div class="container">${sectionHeading(devices, textLink(devices.link_text, "/services"))}<div class="device-grid" role="list">${list(devices.cards).map((x) => `<a class="device-card" role="listitem" href="${attr(x.link)}"><span class="device-icon">${html(x.icon)}</span><strong>${html(x.title)}</strong><small>${html(x.subtitle)}</small><b>${html(x.link_text)}</b></a>`).join("")}</div></div></section>`,

    `<section class="issue-section"><div class="container"><div class="issue-layout"><div><div class="kicker">${html(issues.kicker)}</div><h2 class="section-title">${lines(issues.title)}</h2><p>${lines(issues.text)}</p>${button(issues.button_text, "/repair-quote", "button-dark")}</div><div class="issue-grid">${list(issues.items).map((x, i) => `<a href="${attr(x.link || "/repair-quote")}"><span>${num(i)}</span><strong>${html(x.title)}</strong><small>${html(x.subtitle)}</small></a>`).join("")}</div></div></div></section>`,

    `<section class="device-enquiry"><div class="container"><div class="enquiry-grid"><div><div class="kicker">${html(trade_in.kicker)}</div><h2>${lines(trade_in.title)}</h2><p>${lines(trade_in.text)}</p></div><div class="enquiry-steps">${list(trade_in.steps).map((x, i) => `<div><span>${i + 1}</span><strong>${html(x.title)}</strong><p>${lines(x.text)}</p></div>`).join("")}</div>${button(trade_in.button_text, "/contact")}</div></div></section>`,

    `<section class="faq-section"><div class="container"><div class="faq-layout"><div><div class="kicker">${html(faq.kicker)}</div><h2 class="section-title">${lines(faq.title)}</h2><p>${lines(faq.text)}</p>${button(faq.button_text, "https://wa.me/" + telLink(s.phone).slice(1), "button-primary", true)}</div>${faqList(faq.questions)}</div></div></section>`,
  ].join("");

  return page(s, { path: "/", seo: c.seo, extra: `<script type="application/ld+json">${jsonLd}</script>` }, main);
}

function splitFeature(f = {}, buttonHref, buttonStyle = "button-primary") {
  return `<img src="${attr(f.image)}" alt="${attr(f.image_alt)}"><div class="feature-copy"><div class="kicker">${html(f.kicker)}</div><h2>${lines(f.title)}</h2>${paras(f.text)}${bulletList(f.bullets)}${button(f.button_text, buttonHref, buttonStyle)}</div>`;
}

const about = (s, c) =>
  page(s, { path: "/about", seo: c.seo },
    pageHero(c.hero) +
    `<section class="inner-section"><div class="container split-feature">${splitFeature(c.feature, "/contact", "button-dark")}</div></section>` +
    trustSection(c.trust));

const services = (s, c) =>
  page(s, { path: "/services", seo: c.seo },
    pageHero(c.hero) +
    `<section class="section"><div class="container"><div class="split-feature">${splitFeature(c.feature, (c.feature && c.feature.button_link) || "/phone-repair")}</div></div></section>` +
    `<section class="inner-section" style="background:#f5f6f7"><div class="container">${sectionHeading(c.categories || {})}${contentCards((c.categories || {}).cards)}</div></section>` +
    `<section class="section"><div class="container">${sectionHeading(c.faq || {})}${faqList((c.faq || {}).questions)}${c.button_text ? `<div style="margin-top:35px">${button(c.button_text, "/repair-quote")}</div>` : ""}</div></section>`);

const products = (s, c) =>
  page(s, { path: "/products", seo: c.seo },
    pageHero(c.hero) +
    `<section class="section"><div class="container">${sectionHeading(c)}${productCards(c.cards)}${c.button_text ? `<div style="margin-top:35px">${button(c.button_text, "/contact")}</div>` : ""}</div></section>`);

const contact = (s, c) => {
  const loc = c.location || {}, form = c.form || {};
  return page(s, { path: "/contact", seo: c.seo },
    pageHero(c.hero) +
    `<section class="section"><div class="container location-grid"><div class="location-copy"><div class="kicker">${html(loc.kicker)}</div><h2 class="section-title">${lines(loc.title)}</h2>${contactLines(s)}${button("Get directions", s.google_maps_link, "button-dark", true)}</div>${mapEmbed(s, "LaCell Tech location")}</div></section>` +
    `<section class="inner-section" style="background:#f5f6f7"><div class="container quote-layout"><div class="quote-aside"><h2>${html(form.title)}</h2>${paras(form.text)}</div><form class="quote-form form-panel" data-enquiry-form="contact"><label>Name<input name="name" required></label><label>Email<input name="email" type="email" required></label><label>Phone<input name="phone" type="tel"></label><label>How can we help?<textarea name="message" rows="5" required></textarea></label><button class="button button-primary" type="submit">${html(form.button_text || "Send enquiry")}</button><div class="form-status"></div></form></div></section>`);
};

const faq = (s, c) =>
  page(s, { path: "/faq", seo: c.seo },
    pageHero(c.hero) + `<section class="section"><div class="container">${faqList(c.questions)}</div></section>`);

const repairQuote = (s, c) => {
  const aside = c.aside || {}, form = c.form || {};
  const options = (items) => `<option value="">Select</option>${list(items).map((o) => `<option>${html(o)}</option>`).join("")}`;
  return page(s, { path: "/repair-quote", seo: c.seo },
    pageHero(c.hero) +
    `<section class="inner-section"><div class="container quote-layout"><aside class="quote-aside"><h2>${html(aside.title)}</h2>${paras(aside.text)}${contactLines(s, { short: true })}</aside><form class="quote-form form-panel" data-enquiry-form="repair-quote"><div class="form-row"><label>Name *<input name="name" required></label><label>Phone number *<input name="phone" type="tel" required></label></div><label>Email address<input name="email" type="email"></label><div class="form-row"><label>Device category *<select name="category" required>${options(form.device_categories)}</select></label><label>Manufacturer<input name="manufacturer" placeholder="Apple, Samsung, etc."></label></div><div class="form-row"><label>Device model<input name="model"></label><label>Repair issue *<select name="issue" required>${options(form.repair_issues)}</select></label></div><label>Additional details<textarea name="details" rows="5" placeholder="Describe what happened and what troubleshooting you have tried."></textarea></label><label>Preferred contact method<select name="preferred"><option>Phone call</option><option>Email</option><option>Text message</option></select></label><button class="button button-primary" type="submit">${html(form.button_text || "Submit repair request")}</button><div class="form-status"></div></form></div></section>`);
};

const legal = (path) => (s, c) =>
  page(s, { path, seo: c.seo },
    pageHero(c.hero) + `<section class="inner-section"><div class="container"><div class="inner-intro">${String(c.body || "").trim()}</div></div></section>`);

function repair(s, c, slug) {
  const issues = c.issues || {}, steps = c.steps || {};
  let main =
    pageHero({ breadcrumb: c.breadcrumb, title: c.title, intro: c.intro }, [["Services", "/services"]]) +
    `<section class="inner-section"><div class="container split-feature">${splitFeature(c.feature, "/repair-quote")}</div></section>`;
  if (list(issues.items).length) {
    main += `<section class="section" style="background:#f5f6f7"><div class="container">${sectionHeading(issues)}<div class="issue-grid" style="color:#171a20">${list(issues.items).map((x, i) => `<a href="/repair-quote"><span>${num(i)}</span><strong>${html(x.title)}</strong><small>${html(x.subtitle)}</small></a>`).join("")}</div></div></section>`;
  }
  if (list(steps.items).length) {
    main += `<section class="section" style="background:#f5f6f7"><div class="container">${sectionHeading(steps)}${contentCards(list(steps.items).map((x, i) => ({ tag: num(i), title: x.title, text: x.text })))}</div></section>`;
  }
  return page(s, { path: "/" + slug, seo: c.seo }, main);
}

// ---------- main.js menu data ----------
function menuData(repairs) {
  return repairs
    .filter((r) => r.menu && r.menu.show)
    .sort((a, b) => (Number(a.menu.order) || 99) - (Number(b.menu.order) || 99))
    .map((r) => ({ href: "/" + r.slug, label: r.menu.label || r.title, subtitle: r.menu.subtitle || "", icon: r.menu.icon || "•", home: r.menu.home_button || "" }));
}

// ---------- site ----------
const PAGES = {
  "index.html": ["home", home],
  "about.html": ["about", about],
  "services.html": ["services", services],
  "products.html": ["products", products],
  "contact.html": ["contact", contact],
  "faq.html": ["faq", faq],
  "repair-quote.html": ["repair-quote", repairQuote],
  "privacy.html": ["privacy", legal("/privacy")],
  "terms.html": ["terms", legal("/terms")],
};

export async function renderSite(root = process.cwd()) {
  const dir = join(root, "content");
  const s = await readJson(join(dir, "settings.json"));
  const out = {};

  for (const [file, [name, render]] of Object.entries(PAGES)) {
    out[file] = render(s, await readJson(join(dir, "pages", `${name}.json`)));
  }

  const repairs = [];
  for (const file of (await readdir(join(dir, "repairs"))).filter((f) => f.endsWith(".json")).sort()) {
    const slug = file.replace(/\.json$/, "");
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) throw new Error(`Repair page file name "${file}" must use lowercase letters, numbers and dashes only.`);
    if (PAGES[`${slug}.html`]) throw new Error(`Repair page "${file}" clashes with an existing page name.`);
    const c = await readJson(join(dir, "repairs", file));
    if (c.published === false) continue;
    repairs.push({ ...c, slug });
    out[`${slug}.html`] = repair(s, c, slug);
  }

  const js = await readFile(join(root, "site", "main.js"), "utf8");
  const marker = /\/\*MENU\*\/[\s\S]*?\/\*END\*\//;
  if (!marker.test(js)) throw new Error("site/main.js is missing its /*MENU*/ ... /*END*/ marker.");
  out["main.js"] = js.replace(marker, () => `/*MENU*/${JSON.stringify(menuData(repairs)).replace(/</g, "\\u003c")}/*END*/`);

  const paths = ["/", "/services", ...repairs.map((r) => "/" + r.slug), "/products", "/about", "/contact", "/repair-quote", "/faq"];
  out["sitemap.xml"] = `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${paths.map((p) => `<url><loc>${SITE_URL}${p === "/" ? "/" : p}</loc></url>`).join("")}</urlset>`;
  return out;
}
