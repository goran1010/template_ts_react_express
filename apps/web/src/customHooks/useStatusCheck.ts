import { useEffect, useRef, useState } from "react";
import { authClient } from "../utils/authClient";

import type { AddNotification, TFunction, UserData } from "../types";

function useStatusCheck(addNotification: AddNotification, t: TFunction) {
  const [userData, setUserData] = useState<UserData>(null);

  // the notification should use the language active when the check settles,
  // without a language switch re-running the check
  const tRef = useRef(t);
  useEffect(() => {
    tRef.current = t;
  }, [t]);

  useEffect(() => {
    let isCancelled = false;

    async function checkLogin() {
      try {
        const { data: session, error } = await authClient.getSession();

        if (isCancelled) return;

        if (error || !session) return;

        setUserData(session.user);
      } catch (err) {
        if (isCancelled) return;

        addNotification({
          type: "error",
          message: tRef.current("messages.loginStatus.error"),
        });

        console.error("Error checking login status:", err);
      }
    }

    void checkLogin();

    return () => {
      isCancelled = true;
    };
  }, [addNotification]);

  return { userData, setUserData };
}

export { useStatusCheck };
