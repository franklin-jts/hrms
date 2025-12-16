import "./AdminSlideBar.css";
import { NavLink } from "react-router-dom";
import SpaceDashboardIcon from "@mui/icons-material/SpaceDashboard";
import PersonIcon from "@mui/icons-material/Person";
import GroupIcon from "@mui/icons-material/Group";
import TimerIcon from "@mui/icons-material/Timer";
import BarChartIcon from "@mui/icons-material/BarChart";
import PlagiarismIcon from "@mui/icons-material/Plagiarism";
import AssessmentIcon from "@mui/icons-material/Assessment";

const AdminSlideBar = ({ slider }) => {
  const Slider = [
    {
      path: "dashboard",
      name: "Dashboard",
      icon: <SpaceDashboardIcon sx={{ scale: 1.4 }} />,
    },
    {
      path: "empmanagement",
      name: "Employee Management",
      icon: <PersonIcon sx={{ scale: 1.4 }} />,
    },
    { path: "department", name: "Department Management", icon: <p>icon</p> },
    { path: "leave", name: "Leave Management", icon: <p>icon</p> },
    {
      path: "attendance",
      name: "Attendance Management",
      icon: <GroupIcon sx={{ scale: 1.4 }} />,
    },
    {
      path: "shift",
      name: "Shift Management",
      icon: <TimerIcon sx={{ scale: 1.4 }} />,
    },
    {
      path: "performance",
      name: "Performance Management",
      icon: <BarChartIcon sx={{ scale: 1.4 }} />,
    },
    { path: "set-salary", name: "Payroll Management", icon: <p>icon</p> },
    {
      path: "ob-manage",
      name: "Recruitment",
      icon: <PlagiarismIcon sx={{ scale: 1.4 }} />,
    },
    {
      path: "raining-list",
      name: "Training and Development",
      icon: <p>icon</p>,
    },
    {
      path: "company-policy",
      name: "Company Policies",
      icon: <AssessmentIcon sx={{ scale: 1.4 }} />,
    },
    {
      path: "report-and-analytics",
      name: "Reports and Analytics",
      icon: <p>icon</p>,
    },
  ];

  return (
    <div className={slider ? "adminSlideBar" : "adminSlideBars"}>
      <aside>
        <ul>
          {Slider?.map((item, i) => (
            <NavLink to={item.path} id="NavLink" key={i}>
              {({ isActive }) => (
                <li>
                  <label
                    style={{
                      backgroundColor: isActive ? "#019EFF" : "",
                      color: isActive ? "#fff" : "",
                    }}
                  >
                    {item.icon} {item.name}
                  </label>
                </li>
              )}
            </NavLink>
          ))}
        </ul>
        <h1></h1>
      </aside>
    </div>
  );
};

export default AdminSlideBar;
