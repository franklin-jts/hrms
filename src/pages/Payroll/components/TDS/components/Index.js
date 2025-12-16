import React, { useEffect, useState } from "react";
import Dashboard from "./ui/DashboardComponents";
import SettingsPage from "./TabPages/SettingsPage";
import ReviewQueuePage from "./TabPages/ReviewQueuePage";
import BulkActionsPage from "./TabPages/BulkActionsPage";
import ReportsPage from "./TabPages/ReportsPage";
import Form12bb from "../components/ui/Form12BB/Index"
// icons ------------------------------------------------
import { IoSettings } from "react-icons/io5";
import { IoIosPlay } from "react-icons/io";
import { CalendarAlt, RefreshCw } from "../../../../../components/icons/Icons";

const TDSModuleLayout = () => {
    // const [activeMenu, setActiveMenu] = useState(1);

    const pages = [
        { id: 1, label: "Dashboard", component: <Dashboard />, hash: "dashboard" },
        { id: 2, label: "TDS Form 12BB", component: <Form12bb />, hash: "form12bb" },
        { id: 3, label: "Review Queue", component: <ReviewQueuePage />, hash: "review" },
        { id: 4, label: "Bulk Actions", component: <BulkActionsPage />, hash: "bulk" },
        // { id: 3, label: "Reports", component: <ReportsPage /> },
        { id: 5, label: "Settings", component: <SettingsPage />, hash: "settings" },
    ];
    const [activeMenu, setActiveMenu] = useState(null);

    // --- Helper to extract tab from hash ---
    const getTabFromHash = () => {
        const hash = window.location.hash || ""; // e.g. "#tds#dashboard"
        const parts = hash.split("#").filter(Boolean); // ["tds", "dashboard"]
        if (parts.length > 1) {
            const tabHash = parts[1];
            const found = pages.find((p) => p.hash === tabHash);
            return found ? found.id : pages[0].id;
        }
        return pages[0].id;
    };

    // --- On mount: read hash safely ---
    useEffect(() => {
        const id = getTabFromHash();
        setActiveMenu(id);
    }, [window.location.hash]);

  

    // --- Handle tab click ---
    const handleTabClick = (item) => {
        const hash = window.location.hash;
        const parts = hash.split("#").filter(Boolean);
        const base = parts[0] || "tds";
        window.location.hash = `${base}#${item.hash}`;
        setActiveMenu(item.id);
    };

    // find active page based on menu id
    const activePage = pages.find((p) => p.id === activeMenu)?.component;

    return (
        <>
            {/* Top Navbar */}
            <div className="tds-tab">
                <div className="flex items-center gap-2 font-20 font-semibold color-white">
                    <IoSettings className="tds-seeting-icon" /> &nbsp;
                    <span>TDS Module</span>
                </div>

                {/* <IoIosPlay className="font-12 color-white"/> */}

                <div className="tds-tab-items">

                    <div className="d-flex align-items-center gap-3">
                        {pages.map((item) => (
                            <button
                                key={item.id}
                                onClick={() => handleTabClick(item)}
                                className={`text-sm ${activeMenu === item.id ? "tds-tab-item active" : "tds-tab-item"
                                    }`}
                            >
                                {item.label}
                            </button>
                        ))}
                    </div>

                    <div className='d-flex align-items-center gap-2'>
                        <span className='badge-gray border-radius-8px'> <CalendarAlt class_name={""} /> Last Updated: 2 min ago</span>
                        <button className="universal-btn d-flex align-items-center justify-content-center gap-2"><RefreshCw /> Refresh Data</button>
                    </div>
                </div>
            </div>

            {/* Page Content */}
            <div className="p-20-30 relative top-70">{activePage}</div>
        </>
    );
};

export default TDSModuleLayout;
