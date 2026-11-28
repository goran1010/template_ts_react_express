import { App } from "./App";
import { ErrorPage } from "./components/ErrorPage";
import { Home } from "./components/Home/Home";
import { Notes } from "./components/Notes/Notes";
import { LogIn } from "./components/LogIn/LogIn";
import { SignUp } from "./components/SignUp/SignUp";
import { ForgotPassword } from "./components/ForgotPassword/ForgotPassword";
import { ResetPassword } from "./components/ResetPassword/ResetPassword";
import { Profile } from "./components/Profile/Profile";

const routes = [
  {
    path: "/",
    element: <App />,
    errorElement: <ErrorPage />,
    children: [
      { index: true, element: <Home /> },
      { path: "notes", element: <Notes /> },
      { path: "login", element: <LogIn /> },
      { path: "signup", element: <SignUp /> },
      { path: "forgot-password", element: <ForgotPassword /> },
      { path: "reset-password", element: <ResetPassword /> },
      { path: "profile", element: <Profile /> },
    ],
  },
];

export { routes };
