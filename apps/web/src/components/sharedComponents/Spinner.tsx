import { use } from "react";
import { RootContext } from "../../contextData/RootContext";

function Spinner({ size = "md" }: { size?: "sm" | "md" }) {
  const { t } = use(RootContext);

  const sizeClass = size === "sm" ? "h-4" : "h-12 max-h-[70%]";

  return (
    <div
      role="status"
      aria-label={t("loading")}
      className={
        size === "sm"
          ? "inline-flex items-center"
          : "w-full h-full flex justify-center items-center"
      }
    >
      <div
        className={`animate-spin border-3 border-(--border-color) border-t-3 border-t-(--accent) rounded-full aspect-square ${sizeClass}`}
      />
      <span className="sr-only">{t("loading")}</span>
    </div>
  );
}

export { Spinner };
