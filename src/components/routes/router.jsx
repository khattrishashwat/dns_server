import { createBrowserRouter } from "react-router-dom";
import { ProtectedRoute, PublicRoute } from "./ProtectedRoute";

import RootLayout from "../layout/root";
import LayoutAuth from "../layout/layoutAuth";



export const router = createBrowserRouter(
  [
    {
      element: <ProtectedRoute />,
      children: [
        {
          path: "/",
          element: <RootLayout />,
          children: [
            { index: true, element: <Home /> },
          ],
        },
      ],
    },
    {
      element: <PublicRoute />,
      children: [
        {
          path: "/",
          element: <LayoutAuth />,
          children: [
            { path: "authentication/login", element: <LoginCover /> },
            { path: "authentication/reset", element: <ResetCover /> },
            { path: "authentication/resetpassword", element: <Password /> },
            { path: "authentication/verify", element: <OtpCover /> },
          ],
        },
      ],
    },
  ],
  {
    basename: "/dns",
  }
);