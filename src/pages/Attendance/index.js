import React, { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

import LiveAttendance from "./LiveAttendance";
import DailyAttendance from "./DailyAttendance";
import AttendanceDashboard from "./AttendanceDashboard";
import MonthlyAttendance from "./MonthlyAttendance";
import MonthlyAttendanceReport from "./MonthlyAttendanceReport";

import { HasPermission } from "../../services/hasPermission";
import Widgets from "../../components/Widgets";

const Attendance = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const currentHash = location.hash.replace("#", "");

  const [activeTab, setActiveTab] = useState(0);

  const attendanceTab = [
    {
      name: "Live Attendance",
      path: "live",
      isAccess: HasPermission("Live Attendance", "view"),
    },
    {
      name: "Daily Attendance",
      path: "daily",
      isAccess: HasPermission("Daily Attendance", "view"),
    },
    // { name: "Attendance Dashboard", path: "dashboard", isAccess: HasPermission("Attendance Dashboard", "view") },
    {
      name: "Monthly Attendance",
      path: "monthly",
      isAccess: HasPermission("Monthly Attendance", "view"),
    },
  ];

  useEffect(() => {
    if (currentHash.includes("monthly-attendance-report")) {
      setActiveTab("report");
    } else {



      const isActive = attendanceTab.find((item) => item.isAccess == true && currentHash == item.path);
      // if (isActive) {
      if (isActive.path == currentHash) {
        setActiveTab(currentHash);
      } else {
        setActiveTab(isActive.path);
        // navigate(`/attendance#${isActive.path}`);
      }
      // } else {
      //   setActiveTab(currentHash);
      // }
    }
  }, [currentHash]);

  const handleTab = (path) => {
    setActiveTab(path);
  };

  return (
    <div
      style={{
        position: "fixed",
        width: "calc(100vw)",
        height: "calc(100vh - 80px)",
      }}
    >
      <Widgets
        icon={
          <div
            style={{
              zIndex: "0",
              marginTop: "-12px",
              borderRadius: "none",
              display: "flex",
              alignItems: "center",
              justifyContent: "flex-start",
              gap: "20px",
            }}
          >
            {attendanceTab.map((item, idx) => {
              return (
                item.isAccess && (
                  <Link
                    onClick={() => handleTab(item.path)}
                    style={{ textDecoration: "none" }}
                    to={`#${item.path}`}
                    key={idx}
                    className={
                      activeTab === item.path ||
                        (activeTab === "report" && item.path === "monthly")
                        ? `color-white payroll-tab active`
                        : `color-white payroll-tab`
                    }
                  >
                    {item.name}
                  </Link>
                )
              );
            })}
          </div>
        }
        body={
          <>
            {activeTab == "live" && <LiveAttendance />}
            {activeTab == "daily" && <DailyAttendance />}
            {activeTab == "dashboard" && <AttendanceDashboard />}
            {activeTab == "monthly" && <MonthlyAttendance />}
            {activeTab == "report" && <MonthlyAttendanceReport />}
          </>
        }
      />
    </div>
    // <Widgets
    //   body={
    //     <div
    //       style={{
    //         position: "fixed",
    //         width: "calc(100vw - 40px)",
    //         height: "calc(100vh - 76px)",
    //         backgroundColor: "red",
    //       }}
    //     ></div>
    //   }
    // />

    // <div>

    // </div>
  );
};

export default Attendance;
