import React, { useState, useEffect } from "react";
import { Outlet } from "react-router-dom";
import SideBar from "./Sidebar";
import Header from "./Header";

const RootLayout = () => {
  const [sidebarActive, setSidebarActive] = useState(false);

  // Handle sidebar toggle from Header
  useEffect(() => {
    const handleToggleSidebar = (e) => {
      setSidebarActive(e.detail.active);
    };

    window.addEventListener("toggleSidebar", handleToggleSidebar);
    return () =>
      window.removeEventListener("toggleSidebar", handleToggleSidebar);
  }, []);

  // Notify Header about sidebar state changes
  useEffect(() => {
    const event = new CustomEvent("sidebarStateChanged", {
      detail: { active: sidebarActive },
    });
    window.dispatchEvent(event);
  }, [sidebarActive]);

  // Handle window resize
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth > 768) {
        setSidebarActive(false);
      }
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);
  const handleNavigate = () => {
    console.log("Navigation clicked");
    setSidebarActive(false);
  };

  return (
    <div className="dashboard-container">
      <div className="overlay" id="overlay"></div>

      <Header />
      <SideBar active={sidebarActive} onNavigate={handleNavigate} />
      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
};

export default RootLayout;
