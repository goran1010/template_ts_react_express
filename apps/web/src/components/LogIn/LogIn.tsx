import { useState, use, useEffect, useRef } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { RootContext } from "../../contextData/RootContext";
import { PageMeta } from "../PageMeta";
import { LinkButton } from "../sharedComponents/LinkButton";
import { GitHubLoginLink } from "../sharedComponents/GitHubLoginLink";
import { GoogleLoginLink } from "../sharedComponents/GoogleLoginLink";
import { DividerOr } from "../sharedComponents/DividerOr";
import { LogInForm } from "./LogInForm";

function LogIn() {
  const [loading, setLoading] = useState(false);
  const [searchParams] = useSearchParams();
  const { t, addNotification, userData } = use(RootContext);

  useEffect(() => {
    const loginError = searchParams.get("error");
    if (loginError) {
      addNotification({
        type: "error",
        message: t("auth.login.oauthFailed"),
      });
    }
  }, [searchParams, addNotification, t]);

  const navigate = useNavigate();
  const wasLoggedInOnPageLoad = useRef(Boolean(userData));

  useEffect(() => {
    if (userData) {
      if (wasLoggedInOnPageLoad.current) {
        addNotification({
          type: "warning",
          message: t("auth.login.alreadyLoggedIn"),
        });
      }
      void navigate("/");
    }
  }, [userData, navigate, addNotification, t]);

  return (
    <>
      <PageMeta
        title={t("meta.login.title")}
        description={t("meta.login.description")}
        path="/login"
      />
      <div className="relative min-h-full w-full max-w-xl mx-auto flex items-center justify-center p-4 sm:p-5 bg-(--surface-2) text-(--text-primary) border border-(--border-color) rounded-2xl shadow-(--card-shadow) backdrop-blur-sm">
        <div className="w-full max-w-md p-1 sm:p-2 flex flex-col gap-4">
          <h1 className="text-3xl text-center font-bold">
            {t("auth.login.heading")}
          </h1>
          <LogInForm disabled={loading} onLoadingChange={setLoading} />
          <DividerOr />
          <div className="flex flex-col gap-2">
            <GitHubLoginLink disabled={loading} onLoadingChange={setLoading} />
            <GoogleLoginLink disabled={loading} onLoadingChange={setLoading} />
          </div>
          <DividerOr />
          <div className="flex flex-col items-center gap-2">
            <p>{t("auth.login.noAccountPrefix")}</p>
            <LinkButton to="/signup" className="w-full sm:w-auto sm:min-w-48">
              {t("auth.signup.linkText")}
            </LinkButton>
          </div>
        </div>
      </div>
    </>
  );
}

export { LogIn };
