/* eslint-disable no-console -- build script reports progress on stdout */
// Runs after `vite build`. Social crawlers (Discord, Slack, Facebook, X) do not
// run JavaScript, so every public page gets a static dist/<path>/index.html
// with its own title, description and Open Graph tags baked in. Static hosts
// serve those files before falling back to the SPA shell. The same route list
// produces sitemap.xml and robots.txt.
import { existsSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { parseEnv } from "node:util";

interface Route {
  path: string;
  key: string;
}

interface LocaleTree {
  [key: string]: string | LocaleTree;
}

const webDir = join(import.meta.dirname, "..");
const distDir = join(webDir, "dist");
const imagesDir = join(webDir, "public", "images", "og-images");

const locale = JSON.parse(
  readFileSync(join(webDir, "src", "locales", "en.json"), "utf-8"),
) as LocaleTree;

function t(path: string): string {
  let node: string | LocaleTree | undefined = locale;
  for (const key of path.split(".")) {
    if (typeof node !== "object") {
      node = undefined;
      break;
    }
    node = node[key];
  }
  if (typeof node !== "string") {
    throw new Error(`Missing locale key: ${path}`);
  }
  return node;
}

// Titles and descriptions come from meta.<key> in en.json. An image at
// public/images/og-images/og-image-<key>.png (1200x630) replaces the default
// og-image.png for that page.
const routes: Route[] = [
  { path: "/", key: "home" },
  { path: "/notes", key: "notes" },
  { path: "/login", key: "login" },
  { path: "/signup", key: "signup" },
];

function siteUrl() {
  const envFile = join(webDir, ".env");
  const fromEnvFile = existsSync(envFile)
    ? parseEnv(readFileSync(envFile, "utf-8"))["VITE_SITE_URL"]
    : undefined;
  const url =
    process.env["VITE_SITE_URL"] ?? fromEnvFile ?? "https://example.com";
  return url.replace(/\/+$/, "");
}

const SITE_URL = siteUrl();
const APP_NAME = t("app.name");

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function replaceTitle(html: string, title: string) {
  return html.replace(/<title>[^<]*<\/title>/, `<title>${title}</title>`);
}

function replaceMeta(
  html: string,
  attribute: "name" | "property",
  name: string,
  content: string,
) {
  const pattern = new RegExp(
    `(<meta\\s+${attribute}="${name}"\\s+content=")([^"]*)(")`,
  );
  return html.replace(pattern, `$1${content}$3`);
}

const indexHtml = readFileSync(join(distDir, "index.html"), "utf-8");

function renderRoute(route: Route) {
  const title = escapeHtml(`${t(`meta.${route.key}.title`)} | ${APP_NAME}`);
  const description = escapeHtml(t(`meta.${route.key}.description`));

  let html = indexHtml;
  html = replaceTitle(html, title);
  html = replaceMeta(html, "name", "description", description);
  html = replaceMeta(html, "property", "og:title", title);
  html = replaceMeta(html, "property", "og:description", description);
  html = replaceMeta(html, "property", "og:url", `${SITE_URL}${route.path}`);
  html = replaceMeta(html, "name", "twitter:title", title);
  html = replaceMeta(html, "name", "twitter:description", description);

  const image = `og-image-${route.key}.png`;
  if (existsSync(join(imagesDir, image))) {
    html = html.replaceAll("og-image.png", image);
  }

  const outDir = join(distDir, route.path);
  mkdirSync(outDir, { recursive: true });
  writeFileSync(join(outDir, "index.html"), html);
}

function writeSitemap() {
  const entries = routes
    .map((route) => `  <url><loc>${SITE_URL}${route.path}</loc></url>`)
    .join("\n");
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries}
</urlset>
`;
  writeFileSync(join(distDir, "sitemap.xml"), xml);
}

function writeRobots() {
  const robots = `User-agent: *
Allow: /

Sitemap: ${SITE_URL}/sitemap.xml
`;
  writeFileSync(join(distDir, "robots.txt"), robots);
}

for (const route of routes) {
  renderRoute(route);
}
writeSitemap();
writeRobots();

console.log(
  `Pre-rendered meta tags for ${String(routes.length)} routes, wrote sitemap.xml and robots.txt for ${SITE_URL}.`,
);
