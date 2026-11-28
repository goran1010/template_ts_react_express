import { Outlet } from "react-router";
import { Navbar } from "./components/Navbar/Navbar";
import { Footer } from "./components/Footer";
import { ScrollToTop } from "./components/ScrollToTop";
import { Notifications } from "./components/Notifications";
import { SkipNavbarLink } from "./components/SkipNavbarLink";
import { RouteAnnouncer } from "./components/RouteAnnouncer";
import { RootContext } from "./contextData/RootContext";
import { useNotification } from "./customHooks/useNotification";
import { useCloseMenu } from "./customHooks/useCloseMenu";
import { useLanguage } from "./customHooks/useLanguage";
import { useStatusCheck } from "./customHooks/useStatusCheck";

function App() {
  const closeMenu = useCloseMenu();

  const { notifications, addNotification, removeNotification } =
    useNotification();
  const { language, setLanguage, t } = useLanguage();

  const { userData, setUserData } = useStatusCheck(addNotification, t);

  return (
    <RootContext
      value={{
        language,
        setLanguage,
        t,
        notifications,
        addNotification,
        removeNotification,
        userData,
        setUserData,
      }}
    >
      <ScrollToTop />

      <RouteAnnouncer />
      <SkipNavbarLink />

      <Navbar closeMenu={closeMenu} />
      <Notifications />
      <main
        id="main-content"
        className="flex-1 flex flex-col items-center w-full max-w-[95ch] mx-auto p-2 md:px-5 relative text-(--text-primary)"
      >
        <Outlet />
      </main>
      <Footer />
    </RootContext>
  );
}

export { App };
