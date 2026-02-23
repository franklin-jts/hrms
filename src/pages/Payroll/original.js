import "./style.css";
import { useState, useEffect, useCallback } from "react";
import { Col, Form, Row } from "react-bootstrap";
import ButtonCom from "../../components/button/button";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { HiArrowLongRight } from "react-icons/hi2";
import { TiDeleteOutline } from "react-icons/ti";
import { GoVideo } from "react-icons/go";
import Card from "react-bootstrap/Card";
import Accordion from "react-bootstrap/Accordion";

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
import TDS from "./components/TDS/index.js"

const Payroll = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const currentHash = location.hash.replace('#', '');
  const dispatch = useDispatch();

  const [user] = useState(
    localStorage.getItem("user_data")
      ? JSON.parse(localStorage.getItem("user_data"))
      : null
  );

  const branchState = useSelector((state) => state.branch);
  const departState = useSelector((state) => state.department);
  const shiftState = useSelector((state) => state.shift);

  const getData = useCallback(() => {
    dispatch(fetchBranchData(user.user_id));
    dispatch(fetchDepartmentData(user.user_id));
    dispatch(fetchData(user.user_id));
  }, [dispatch, user.user_id]);

  useEffect(() => {
    getData();
  }, [getData]);

  // Define tabs in the CORRECT ORDER (Payroll Summary first, Payroll Configuration last)
  const [tabs] = useState([
    { tab: "Payroll Summary", path: "payroll-summary" },
    { tab: "Run Payroll", path: "run-payroll" },
    { tab: "Advance", path: "advance" },
    { tab: "Incentive", path: "incentive" },
    { tab: "Reimbursement", path: "reimbursement" },
    { tab: "TDS", path: "tds" },
    { tab: "Payment History", path: "payment-history" },
    { tab: "Payroll Configuration", path: "payroll-configurations" },
  ]);

  // Initialize activeTab with a string, not a number
  const [activeTab, setActiveTab] = useState("payroll-summary");
  const [activeList, setActiveList] = useState(true);

  const [branch, setBranch] = useState([]);
  const [depart, setDepart] = useState([]);
  const [shift, setShift] = useState([]);

  // Handle hash changes
  useEffect(() => {
    if (currentHash) {
      // Check if the hash matches any tab
      const tabExists = tabs.some(tab => tab.path === currentHash);
      if (tabExists) {
        setActiveTab(currentHash);
      } else {
        // If hash doesn't match, default to payroll-summary
        setActiveTab("payroll-summary");
        navigate("#payroll-summary", { replace: true });
      }
    } else {
      // No hash, set to payroll-summary
      setActiveTab("payroll-summary");
    }
  }, [currentHash, navigate, tabs]);

  useEffect(() => {
    if (branchState.brnGetSuccess) {
      setBranch(branchState.brnGetData);
      dispatch(initBranchState());
    }

    if (departState.depGetSuccess) {
      setDepart(departState.depGetData);
      dispatch(initDepartState());
    }

    if (shiftState.shiftGetSuccess) {
      setShift(shiftState.shiftGetData);
      dispatch(initShiftState());
    }
  }, [
    branchState.brnGetSuccess,
    departState.depGetSuccess,
    shiftState.shiftGetSuccess,
    dispatch,
  ]);

  const date = new Date();
  const year = date.getFullYear();
  const month = date.toLocaleString("default", { month: "long" });

  const activateTab = (tab) => {
    setActiveTab(tab.path);
    navigate(`#${tab.path}`);
  };

  return (
    <div className="" style={{ position: "fixed", height: "100%", width: "100%", overflow: "auto", zIndex: "4" }}>
      <div className="tab-container" style={{ borderTop: "2px solid lightgray", borderBottom: "2px solid lightgray", marginTop: "-5px", height: "50px" }}>
        {tabs.map((row, idx) => {
          return ( 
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
          );
        })}
      </div>

      <div className="page-body mt-5">
        {activeTab === "payroll-summary" && <PayrollSummary />}
        {activeTab === "run-payroll" && <RunPayroll />}
        {activeTab === "advance" && <Advance />}
        {activeTab === "incentive" && <Incentive />}
        {activeTab === "reimbursement" && <Reimbursement />}
        {activeTab === "tds" && <TDS />}
        {activeTab === "payment-history" && <PaymentHistory />}
        {activeTab === "payroll-configurations" && (
          <div>
            {activeList ? (
              <PayrollConfigurationList onChange={setActiveList} />
            ) : (
              <PayrollConfiguration onChange={setActiveList} />
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Payroll;