import React, { useEffect, useState } from "react";
import Dashboard from "./ui/DashboardComponents";
import SettingsPage from "./TabPages/SettingsPage";
import ReviewQueuePage from "./TabPages/ReviewQueuePage";
import BulkActionsPage from "./TabPages/BulkActionsPage";
import Form12bb from "../components/ui/Form12BB/Index";

// Icons
import { IoSettings } from "react-icons/io5";
import { CalendarAlt, RefreshCw } from "../../../../../components/icons/Icons";

const TDSModuleLayout = () => {
  const pages = [
    { id: 1, label: "Dashboard", component: <Dashboard />, hash: "dashboard" },
    { id: 2, label: "TDS Form 12BB", component: <Form12bb />, hash: "form12bb" },
    { id: 3, label: "Review Queue", component: <ReviewQueuePage />, hash: "review" },
    { id: 4, label: "Bulk Actions", component: <BulkActionsPage />, hash: "bulk" },
    { id: 5, label: "Settings", component: <SettingsPage />, hash: "settings" },
  ];

  const [activeMenu, setActiveMenu] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(new Date());

  // Format as "2 min ago"
  const formatTimeAgo = (date) => {
    const now = new Date();
    const diffMins = Math.floor((now - date) / 60000);

    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins} min${diffMins > 1 ? "s" : ""} ago`;

    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? "s" : ""} ago`;

    return "Long ago";
  };

  // Get active tab from URL hash
  const getTabFromHash = () => {
    const hash = window.location.hash.slice(1);
    const parts = hash.split("#");
    const tabHash = parts[1] || parts[0] || "dashboard";
    const found = pages.find((p) => p.hash === tabHash);
    return found ? found.id : 1;
  };

  useEffect(() => {
    const id = getTabFromHash();
    setActiveMenu(id);

    const saved = localStorage.getItem("tdsLastUpdated");
    const now = new Date();
    setLastUpdated(saved ? new Date(saved) : now);
    localStorage.setItem("tdsLastUpdated", now.toISOString());
  }, []);

  useEffect(() => {
    const handleHashChange = () => {
      const id = getTabFromHash();
      setActiveMenu(id);
    };
    window.addEventListener("hashchange", handleHashChange);
    return () => window.removeEventListener("hashchange", handleHashChange);
  }, []);

  const handleTabClick = (item) => {
    const currentHash = window.location.hash.slice(1);
    const base = currentHash.split("#")[0] || "tds";
    window.location.hash = `${base}#${item.hash}`;
  };

  // Refresh ONLY TDS Module - No Full Page Reload
  const handleRefresh = () => {
    const now = new Date();
    setLastUpdated(now);
    localStorage.setItem("tdsLastUpdated", now.toISOString());

    // Dispatch custom event for child components to listen and refetch data
    window.dispatchEvent(
      new CustomEvent("tdsModuleRefresh", {
        detail: { timestamp: now },
      })
    );

    // Optional: Show toast if you have react-toastify
    // toast.success("TDS data refreshed!");
  };

  const activePage = pages.find((p) => p.id === activeMenu)?.component;

  return (
    <>
      {/* Top Bar - Responsive & Clean */}
      <div
        style={{
          backgroundColor: "#0f0f1a",
          color: "#ffffff",
          padding: "12px 16px",
          borderBottom: "1px solid #333333",
          minWidth: "100%",
          boxSizing: "border-box",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "16px",
            maxWidth: "1400px",
            margin: "0 auto",
          }}
        >
          {/* Left: Title + Tabs */}
          <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: "24px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "12px", flexShrink: 0 }}>
              <IoSettings style={{ fontSize: "26px", color: "#f5f5f5ff" }} />
              <span style={{ fontSize: "20px", fontWeight: "bold", whiteSpace: "nowrap" }}>
                TDS Module
              </span>
            </div>

            <div style={{ display: "flex", gap: "24px", flexWrap: "wrap", alignItems: "center" }}>
              {pages.map((item) => (
                <div key={item.id} style={{ position: "relative" }}>
                  <button
                    onClick={() => handleTabClick(item)}
                    style={{
                      background: "none",
                      border: "none",
                      color: "#ffffff",
                      fontSize: "15px",
                      fontWeight: "500",
                    //   padding: "8px 12px",
                      cursor: "pointer",
                      opacity: activeMenu === item.id ? 1 : 0.7,
                      transition: "opacity 0.3s ease",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {item.label}
                  </button>

                  {activeMenu === item.id && (
                    <div
                      style={{
                        position: "absolute",
                        bottom: "-12px",
                        left: "50%",
                        transform: "translateX(-50%)",
                        width: "80%",
                        height: "3px",
                        backgroundColor: "#9b51e0",
                        borderRadius: "2px",
                      }}
                    />
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Right: Last Updated + Refresh */}
          <div style={{ display: "flex", alignItems: "center", gap: "16px", flexShrink: 0 }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                padding: "10px 16px",
                backgroundColor: "rgba(255, 255, 255, 0.08)",
                border: "1px solid rgba(255, 255, 255, 0.15)",
                borderRadius: "12px",
                fontSize: "13px",
                whiteSpace: "nowrap",
              }}
            >
              <CalendarAlt style={{ fontSize: "16px", color: "#aaaaaa" }} />
              <span style={{ color: "#cccccc" }}>
                Last Updated: <strong style={{ color: "#ffffff" }}>{formatTimeAgo(lastUpdated)}</strong>
              </span>
            </div>

            <button
              onClick={handleRefresh}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "8px",
                padding: "10px 24px",
                background: "linear-gradient(90deg, #a78bfa 0%, #8b5cf6 100%)",
                color: "#ffffff",
                fontSize: "14px",
                fontWeight: "500",
                border: "none",
                borderRadius: "12px",
                minWidth: "150px",
                boxShadow: "0 4px 15px rgba(139, 92, 246, 0.4)",
                cursor: "pointer",
                whiteSpace: "nowrap",
                transition: "all 0.3s ease",
              }}
            >
              <RefreshCw style={{ fontSize: "16px" }} />
              <span>Refresh Data</span>
            </button>
          </div>
        </div>
      </div>

      {/* Page Content */}
      <div style={{ padding: "24px", minHeight: "calc(100vh - 80px)" }}>
        {activePage}
      </div>
    </>
  );
};

export default TDSModuleLayout;