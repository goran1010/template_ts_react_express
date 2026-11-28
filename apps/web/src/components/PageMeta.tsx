import { use } from "react";
import { Helmet } from "react-helmet-async";
import { RootContext } from "../contextData/RootContext";
import { SITE_URL } from "../utils/envConfig";

interface PageMetaProps {
  title: string;
  description?: string;
  path?: string;
  noIndex?: boolean;
}

// Per-page <head> tags for the running app. Crawlers that do not run
// JavaScript read the prerendered copies from scripts/prerender-meta.js.
function PageMeta({
  title,
  description,
  path,
  noIndex = false,
}: PageMetaProps) {
  const { t } = use(RootContext);
  const fullTitle = `${title} | ${t("app.name")}`;

  return (
    <Helmet>
      <title>{fullTitle}</title>
      <meta
        name="robots"
        content={noIndex ? "noindex, nofollow" : "index, follow"}
      />
      <meta property="og:title" content={fullTitle} />
      <meta name="twitter:title" content={fullTitle} />
      {description && <meta name="description" content={description} />}
      {description && <meta property="og:description" content={description} />}
      {description && <meta name="twitter:description" content={description} />}
      {path && <link rel="canonical" href={`${SITE_URL}${path}`} />}
      {path && <meta property="og:url" content={`${SITE_URL}${path}`} />}
    </Helmet>
  );
}

export { PageMeta };
