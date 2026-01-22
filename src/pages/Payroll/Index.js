import "./style.css";
import { useState, useEffect, useCallback } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import {
  fetchBranchData,
  initBranchState,
} from "../../redux/slices/branchSlice";
import {
  fetchDepartmentData,
  initDepartState,
} from "../../redux/slices/departmentSlice";
import { fetchData, initShiftState } from "../../redux/slices/shiftsSlice";

import { useDispatch, useSelector } from "react-redux";

// Child Components ------------------------------
import PayrollConfigurationList from "./components/PayrollConfigurationList";
import PayrollConfiguration from "./components/PayrollConfiguration";
import PayrollSummary from "./components/PayrollSummary/index";
import RunPayroll from "./components/RunPayroll/index.js";
import Advance from "./components/Advance/index.js";
import Incentive from "./components/Incentive/index.js";
import Reimbursement from "./components/Reimbursement/index.js";
import PaymentHistory from "./components/PaymentHistory/index.js";
import TDS from "./components/TDS/index.js";
import { HasPermission } from "../../services/hasPermission.js";

const Payroll = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const currentHash = location.hash.replace("#", "");
  const dispatch = useDispatch();

  const user = JSON.parse(localStorage.getItem("user_data")) || {}

  const branchState = useSelector((state) => state.branch);
  const departState = useSelector((state) => state.department);
  const shiftState = useSelector((state) => state.shift);

  const getData = useCallback(() => {
    dispatch(fetchBranchData(user.user_id));
    dispatch(fetchDepartmentData(user.user_id));
    dispatch(fetchData(user.user_id));
  }, []);

  // useEffect(() => {
  //   getData();
  // }, []);

  const tabs = [
  
    {
      tab: "Payroll Summary",
      path: "payroll-summary",
      isAccess: HasPermission("Payroll Summary", "view"),
    },
    {
      tab: "Run Payroll",
      path: "run-payroll",
      isAccess: HasPermission("Run Payroll", "view"),
    },
    {
      tab: "Advance",
      path: "advance",
      isAccess: HasPermission("Advance", "view"),
    },
    {
      tab: "Incentive",
      path: "incentive",
      isAccess: HasPermission("Incentive", "view"),
    },
    {
      tab: "Reimbursement",
      path: "reimbursement",
      isAccess: HasPermission("Reimbursement", "view"),
    },
    { tab: "TDS", path: "tds#dashboard", isAccess: HasPermission("TDS", "view") },
    {
      tab: "Payment History",
      path: "payment-history",
      isAccess: HasPermission("Payment History", "view"),
    },
     {
      tab: "Payroll Configuration",
      path: "payroll-configurations",
      isAccess: HasPermission("Payroll Configurations", "view"),
    },
  ];

  
  const [activeTab, setActiveTab] = useState(0);
  const [activeList, setActiveList] = useState(true);

  const [branch, setBranch] = useState([]);
  const [depart, setDepart] = useState([]);
  const [shift, setShift] = useState([]);

  useEffect(() => {
    if (currentHash) {
      const isAccess = tabs.find((item) => item.isAccess == true);
      const findPath = tabs.find((item) => item.path === currentHash);
      
      if (findPath) {
        if (findPath.isAccess) {
          setActiveTab(currentHash);
        } else {
          if (isAccess != undefined && isAccess.path == currentHash) {
            setActiveTab(currentHash);
          } else {
            setActiveTab(isAccess.path);
            navigate(`/payroll#${isAccess.path}`);
          }
        }
      }else{
        if(currentHash == "tds#dashboard" || "tds#form12bb" || "tds#review" || "tds#bulk" || "tds#settings"){
          setActiveTab("tds#dashboard");
        }
      }
    }
  }, [currentHash]);

  // useEffect(() => {
  //   if (branchState.brnGetSuccess) {
  //     setBranch(branchState.brnGetData);
  //     dispatch(initBranchState());
  //   }

  //   if (departState.depGetSuccess) {
  //     setDepart(departState.depGetData);
  //     dispatch(initDepartState());
  //   }

  //   if (shiftState.shiftGetSuccess) {
  //     setShift(shiftState.shiftGetData);
  //     dispatch(initShiftState());
  //   }
  // }, [
  //   branchState.brnGetSuccess,
  //   departState.depGetSuccess,
  //   shiftState.shiftGetSuccess,
  // ]);

  const date = new Date();
  const year = date.getFullYear();
  const month = date.toLocaleString("default", { month: "long" });

  const activateTab = (data) => {
    setActiveTab(data.path);
    navigate(`#${data.path}`);
  };

  return (
    <>
      <div
        className="tab-container payroll-header"
      >
        {tabs.map((row, idx) => {
          return (
            row.isAccess && (
              <div
                className={
                  activeTab === row.path ? `payroll-tab active` : `payroll-tab`
                }
                onClick={() => {
                  activateTab(row);
                }}
                key={idx}
              >
                {row.tab}
              </div>
            )
          );
        })}
      </div>

      <div className="page-body mt-5">
        {activeTab == "payroll-configurations" && (
          <div>
            {activeList ? (
              <PayrollConfigurationList onChange={setActiveList} />
            ) : (
              <PayrollConfiguration onChange={setActiveList} />
            )}
          </div>
        )}

        {activeTab == "payroll-summary" && <PayrollSummary />}
        {activeTab == "run-payroll" && <RunPayroll />}
        {activeTab == "advance" && <Advance />}
        {activeTab == "incentive" && <Incentive />}
        {activeTab == "reimbursement" && <Reimbursement />}
        {activeTab == ("tds#dashboard" || "tds#form12bb" || "tds#review" || "tds#bulk" || "tds#settings") && <TDS />}
        {activeTab == "payment-history" && <PaymentHistory />}
      </div>
    </>
  );
};

export default Payroll;


/*

Moni Sha
9:55 PM
In Employee → User Info → Salary Details → Salary Slip, the company logo and name should be displayed from the Settings → Company Details. Whatever name and logo are configured in company settings must be shown on the salary slip.
You
9:55 PM
ok
Moni Sha
9:59 PM
And in reporting manager dropdown, we gave unassign option as select team leader, select maanger, select head, but we need change the text as remove team leader, remove manager, remove head like this
but initially it should show select manager, select  team leader, select head
Moni Sha
10:00 PM
inside drop down after selected employee then only it should show the Remove team leader, manager, head
You
10:12 PM
k
Moni Sha
10:23 PM
ok
You
10:41 PM
in payroll search filter done
check
Moni Sha
10:41 PM
ok
Moni Sha
10:42 PM
anna you do anna
tomorrow i will check
im going to sleep anna
please make sure to update what i mentioned before and update it
note it
Moni Sha
10:44 PM
when you go out you will not get that what i mentioned so copy and paste it some where anna

*/