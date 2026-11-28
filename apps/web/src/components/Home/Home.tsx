import { use } from "react";
import { RootContext } from "../../contextData/RootContext";
import { PageMeta } from "../PageMeta";

function Home() {
  const { t } = use(RootContext);

  return (
    <>
      <PageMeta
        title={t("meta.home.title")}
        description={t("meta.home.description")}
        path="/"
      />
      <section className="w-full max-w-2xl flex flex-col items-center gap-4 p-6 text-center bg-(--surface-2) text-(--text-primary) border border-(--border-color) rounded-2xl shadow-(--card-shadow) backdrop-blur-sm">
        <h1 className="text-3xl font-bold">{t("home.heading")}</h1>
        <p className="text-(--text-secondary) break-words">{t("home.intro")}</p>
      </section>
    </>
  );
}

export { Home };
