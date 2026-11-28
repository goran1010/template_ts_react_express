import { useState, useEffect, use } from "react";
import { useNavigate } from "react-router";
import { RootContext } from "../../contextData/RootContext";
import { PageMeta } from "../PageMeta";
import { LinkButton } from "../sharedComponents/LinkButton";
import { GitHubLoginLink } from "../sharedComponents/GitHubLoginLink";
import { GoogleLoginLink } from "../sharedComponents/GoogleLoginLink";
import { DividerOr } from "../sharedComponents/DividerOr";
import { SignUpForm } from "./SignUpForm";

function SignUp() {
  const [loading, setLoading] = useState(false);
  const { addNotification, t, userData } = use(RootContext);
  const navigate = useNavigate();

  useEffect(() => {
    if (userData) {
      addNotification({
        type: "warning",
        message: t("auth.signup.blockedWhileLoggedIn"),
      });
      void navigate("/");
    }
  }, [userData, navigate, addNotification, t]);

  return (
    <>
      <PageMeta
        title={t("meta.signup.title")}
        description={t("meta.signup.description")}
        path="/signup"
      />
      <div className="relative min-h-full w-full max-w-xl mx-auto flex items-center justify-center p-4 sm:p-5 bg-(--surface-2) text-(--text-primary) border border-(--border-color) rounded-2xl shadow-(--card-shadow) backdrop-blur-sm">
        <div className="w-full max-w-md p-1 sm:p-2 flex flex-col gap-4">
          <h1 className="text-3xl text-center font-bold">
            {t("auth.signup.heading")}
          </h1>
          <SignUpForm disabled={loading} onLoadingChange={setLoading} />

          <DividerOr />

          <div className="flex flex-col gap-2">
            <GitHubLoginLink disabled={loading} onLoadingChange={setLoading} />
            <GoogleLoginLink disabled={loading} onLoadingChange={setLoading} />
          </div>

          <DividerOr />

          <div className="flex flex-col items-center gap-2">
            <p>{t("auth.signup.haveAccountPrefix")}</p>
            <LinkButton to="/login" className="w-full sm:w-auto sm:min-w-48">
              {t("auth.login.linkText")}
            </LinkButton>
          </div>
        </div>
      </div>
    </>
  );
}

export { SignUp };
