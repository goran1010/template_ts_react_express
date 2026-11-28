import { useEffect } from "react";
import { isRouteErrorResponse, useRouteError } from "react-router";
import { Helmet } from "react-helmet-async";
import { LinkButton } from "./sharedComponents/LinkButton";
import { useLanguage } from "../customHooks/useLanguage";
import { reportError } from "../sentry";

// Rendered as the router's errorElement, outside App and its RootContext,
// so it reads the language directly. The router catches a component that
// throws while rendering, so it never reaches Sentry on its own.
function ErrorPage() {
  const { t } = useLanguage();
  const error = useRouteError();
  const notFound = isRouteErrorResponse(error) && error.status === 404;

  useEffect(() => {
    if (!notFound) reportError(error);
  }, [error, notFound]);

  const title = notFound ? t("meta.notFound.title") : t("meta.error.title");

  return (
    <>
      <Helmet>
        <title>{`${title} | ${t("app.name")}`}</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>
      <main className="flex flex-col items-center gap-4 justify-center h-screen p-3">
        <section className="w-full max-w-md flex flex-col items-center gap-4 p-6 bg-(--surface-2) text-(--text-primary) border border-(--border-color) rounded-2xl shadow-(--card-shadow) backdrop-blur-sm">
          {notFound && (
            <p className="text-6xl font-bold text-(--text-muted)">404</p>
          )}
          <h1 className="text-center text-(--text-secondary)">
            {notFound ? t("error.notFound") : t("error.unexpected")}
          </h1>
          <LinkButton to="/">{t("error.goHome")}</LinkButton>
        </section>
      </main>
    </>
  );
}

export { ErrorPage };
