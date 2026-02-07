import { createBrowserRouter, Navigate } from "react-router-dom";
import { ProtectedRoute, PublicRoute } from "./ProtectedRoute";

import RootLayout from "../layout/root";
import LayoutAuth from "../layout/layoutauth";

import Login from "../pages/auth/login";
import Reset from "../pages/auth/reset";
import Forget from "../pages/auth/forget";
import Otp from "../pages/auth/otp";

import Dashboard from "../pages/dashboard/dashboard";
import Dns from "../pages/dns/dns";
import Zone from "../pages/zone/zone";

export const router = createBrowserRouter([
  // 🔐 Protected App Routes
  {
    element: <ProtectedRoute />,
    children: [
      {
        path: "/",
        element: <RootLayout />,
        children: [
          // Default → redirect to dashboard
          { index: true, element: <Navigate to="dashboard" replace /> },

          { path: "dashboard", element: <Dashboard /> },
          { path: "dns", element: <Dns /> },
          { path: "zones", element: <Zone /> },
        ],
      },
    ],
  },

  // 🌐 Public Auth Routes
  {
    path: "/authentication",
    element: <PublicRoute />,
    children: [
      {
        element: <LayoutAuth />,
        children: [
          { path: "login", element: <Login /> },
          { path: "reset", element: <Reset /> },
          { path: "forget", element: <Forget /> },
          { path: "verify", element: <Otp /> },
        ],
      },
    ],
  },
]);
