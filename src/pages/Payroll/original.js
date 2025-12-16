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
  const location = useLocation()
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
  }, []);

  useEffect(() => {
    getData();
  }, []);

  const [tabs] = useState([
    { tab: "Payroll Configuration", path: "payroll-configurations" },
    { tab: "Payroll Summary", path: "payroll-summary" },
    { tab: "Run Payroll", path: "run-payroll" },
    { tab: "Advance", path: "advance" },
    { tab: "Incentive", path: "incentive" },
    { tab: "Reimbursement", path: "reimbursement" },
    { tab: "TDS", path: "tds" },
    { tab: "Payment History", path: "payment-history" },
  ]);

  const [activeTab, setActiveTab] = useState(0);
  const [activeList, setActiveList] = useState(true);

  const [branch, setBranch] = useState([]);
  const [depart, setDepart] = useState([]);
  const [shift, setShift] = useState([]);

  useEffect(() => {
    if (currentHash) {
      setActiveTab(currentHash);
    }
  }, [currentHash]);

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
  ]);

  const date = new Date();
  const year = date.getFullYear();
  const month = date.toLocaleString("default", { month: "long" });

  const activateTab = (data) => {
    // setActiveTab(data.path)
    // console.log(data)
    navigate(`#${data.path}`);
  }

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

      <div
        className="page-body mt-5"
      >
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
        {activeTab == "tds" && <TDS />}
        {activeTab == "payment-history" && <PaymentHistory />}
        
      </div>
    </div>
  );
};

export default Payroll;
