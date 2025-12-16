import "./report.css";
import React, { useCallback, useEffect, useState, useMemo } from "react";
import { Form } from "react-bootstrap";
import { IoIosArrowRoundBack } from "react-icons/io";
import { IoEyeOutline } from "react-icons/io5";
import { Link } from "react-router-dom";
import { AgGridReact } from "ag-grid-react";
import Select from "react-select";
import { ToastContainer, toast } from "react-toastify";
import Card from "react-bootstrap/Card";
import Placeholder from "react-bootstrap/Placeholder";

import Skeleton from "@mui/material/Skeleton";
import Stack from "@mui/material/Stack";

import {
  getEmployeeStaffListPath,
  getOutletListPath,
  getAuditModuleReportPath,
} from "../../services/config";
import {
  commonGetData,
  commonGetDataOne,
  commonGetDataTwo,
  commonSaveData,
  initCommonState,
} from "../../redux/slices/commonSlice";
import {
  fetchBranchData,
  initBranchState,
} from "../../redux/slices/branchSlice";
import { useDispatch, useSelector } from "react-redux";
import Widgets from "../../components/Widgets";
import { HasPermission } from "../../services/hasPermission.js";

import { customSelectStyles } from "../../services/commonServices.js";

const paginationPageSize = 10;
const paginationPageSizeSelector = [10, 20, 50, 100];



const Report = () => {

  const themeStore = useSelector((state) => state.theme)

  const customStyles = {
  menuPortal: (base) => ({
    ...base,
    zIndex: 1600,
    width: "340px", // Higher than MUI Dialog (1300)
  }),


control: (provided) => ({
    ...provided,
    border: "1px solid #ababab",
    borderRadius: "12px",
    boxShadow: "none",
    backgroundColor: "transparent",
  }),

  // 👇 Menu ka background ek hi color
  menu: (provided) => ({
    ...provided,
    backgroundColor: themeStore.theme === "light" ? "#F0F2F8" : "#181818",
    borderRadius: "12px",
    boxShadow: "0 4px 10px rgba(0, 0, 0, 0.1)", // subtle shadow
    padding: "4px 0",
  }),

  // 👇 Options ke liye hover aur normal state alag
  option: (provided, state) => ({
    ...provided,
    backgroundColor: state.isFocused
      ? themeStore.theme === "light"
        ? "#e2e2e4ff" // light hover
        : "#2a2a2a" // dark hover
      : "transparent", // normal transparent
    color: themeStore.theme === "light" ? "#111" : "#fff",
    cursor: "pointer",
    padding: "10px 14px",
    borderRadius: "4px",
    transition: "background-color 0.2s ease",
  }),
}

  const user = JSON.parse(localStorage.getItem("user_data")) || {};
  const dispatch = useDispatch();
  const commonStore = useSelector((state) => state.common);
  const branchStore = useSelector((state) => state.branch);

  const [employeeList, setEmployeeList] = useState([]);
  const [filteredEmployeeList, setFilteredEmployeeList] = useState([]);
  const [selectedEmployee, setSelectedEmployee] = useState([]);

  const [branchList, setBranchList] = useState([]);
  const [selectedBranch, setSelectedBranch] = useState([]);

  const [moduleList, setModuleList] = useState([]);
  const [selectedModule, setSelectedModule] = useState([]);

  const [selectedDate, setSelectedDate] = useState("");

  const [outletList, setOutletList] = useState([]);
  const [filteredOutletList, setFilteredOutletList] = useState([
    {
      id: 1,
      outletName: "First Outlet",
    },
  ]);
  const [searchQuery, setSearchQuery] = useState("");

  const getReport = useCallback((staffId, moduleId, branchId, customDate) => {
    const path = getAuditModuleReportPath(
      user.user_id,
      staffId,
      moduleId,
      branchId,
      customDate
    );
    dispatch(commonGetDataTwo(path));
  }, []);

  const getEmployeeList = useCallback(() => {
    dispatch(commonGetData(`${getEmployeeStaffListPath}${user.user_id}`));
    dispatch(fetchBranchData());
    const path = getOutletListPath + user.user_id;
    dispatch(commonGetDataOne(path));
    getReport([], [], [], []);
  }, []);

  useEffect(() => {
    getEmployeeList();
  }, []);

  useEffect(() => {
    if (commonStore.commonGetSuccess) {
      if (commonStore.commonGetData) {
        const newArr = commonStore.commonGetData.map((row) => {
          return { value: row.staffId, label: row.full_name };
        });
        setFilteredEmployeeList(newArr);
        setEmployeeList(commonStore.commonGetData);
      }
      dispatch(initCommonState());
    }
    if (commonStore.commonGetOneSuccess || commonStore.commonGetOneError) {
      if (commonStore.commonGetOneSuccess) {
        const newArr = commonStore.commonGetOneData.map((row) => {
          return { value: row.id, label: row.outletName };
        });
        setModuleList(newArr);
      }
      dispatch(initCommonState());
    }

    if (commonStore.commonGetTwoSuccess || commonStore.commonGetTwoError) {
      if (commonStore.commonGetTwoSuccess && commonStore.commonGetTwoData) {
        setOutletList(commonStore.commonGetTwoData.auditModels);
        console.log(commonStore.commonGetTwoData);
      }
      if (commonStore.commonGetTwoError) {
        toast.error(commonStore.commonGetTwoMessage);
        setOutletList([]);
      }
      dispatch(initCommonState());
    }

    if (branchStore.brnGetSuccess) {
      if (branchStore.brnGetData) {
        const newArr = branchStore.brnGetData?.map((row) => {
          return { value: row.branchId, label: row.branch_name };
        });
        setBranchList(newArr);
      }

      dispatch(initBranchState());
    }
  }, [dispatch, commonStore, branchStore]);

  const handleEmployeeChange = (obj) => {
    setSelectedEmployee(obj);
    const empArray = obj ? obj.map((item) => item.value) : [];
    const modArray = selectedModule.map((item) => item.value);
    const braArray = selectedBranch.map((item) => item.value);

    getReport(
      empArray.toString(),
      modArray.toString(),
      braArray.toString(),
      selectedDate || []
    );
  };

  const handleBranchChange = (obj) => {
    setSelectedBranch(obj);
    const empArray = selectedEmployee.map((item) => item.value);
    const modArray = selectedModule.map((item) => item.value);
    const braArray = obj ? obj?.map((item) => item.value) : [];

    getReport(
      empArray.toString(),
      modArray.toString(),
      braArray.toString(),
      selectedDate || []
    );
  };

  const handleDateChange = ({ target: { value } }) => {
    setSelectedDate(value);
    const empArray = selectedEmployee.map((item) => item.value);
    const modArray = selectedModule.map((item) => item.value);
    const braArray = selectedBranch.map((item) => item.value);
    getReport(
      empArray.toString(),
      modArray.toString(),
      braArray.toString(),
      selectedDate
    );
  };

  const handleModulesChange = (obj) => {
    setSelectedModule(obj);
    const empArray = selectedEmployee.map((item) => item.value);
    const modArray = obj ? obj.map((item) => item.value) : [];
    const braArray = selectedBranch.map((item) => item.value);
    getReport(
      empArray.toString(),
      modArray.toString(),
      braArray.toString(),
      selectedDate || []
    );
  };

  const setQuestionnaireData = (data) => {
    localStorage.setItem("auditAnswer", JSON.stringify(data));
  };

  const columns = useMemo(
    () => [
      {
        headerName: "Title",
        flex: 1,
        height: "100px",
        cellRenderer: (row) => {
          return (
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                justifyContent: "start",
              }}
            >
              <span style={{ fontSize: "16px" }}>
                {row.data.fullName} ({row.data.employeeId})
              </span>
              <span style={{ position: "relative", top: "-15px" }}>
                {row.data.auditModelName}
              </span>
            </div>
          );
        },
      },

      {
        headerName: "Actions",
        cellRenderer: (row) => {
          return (
            <div style={{ position: "relative", top: "12px" }}>

              {
                HasPermission("Audit Report", "view") &&  <Link
                onClick={() => setQuestionnaireData(row.data)}
                to={`/audit/report/questionnaire?outletId=${row.data.outletId}&staffId=${row.data.staffId}&staffName=${row.data.fullName}`}
              >
                <IoEyeOutline
                  style={{
                    cursor: "pointer",
                    fontSize: 25,
                    marginRight: "10px",
                  }}
                  className="eye-icon"
                />
              </Link>
              }
             
            </div>
          );
        },
        ignoreRowClick: true,
        allowOverflow: true,
        button: true,
        width: "200px",
      },
    ],
    []
  );

  const filterEmployeeList = (val) => {
    setSearchQuery(val);
    const filteredEmployee = employeeList.filter((v) =>
      v.full_name.toLowerCase().includes(val.toLowerCase())
    );
    setFilteredEmployeeList(filteredEmployee);
  };

  return (
    <div className="audit-report-section">
      <div className="header dark-bg-color">
        <Link to="/audit" className=" color-white">
          <IoIosArrowRoundBack className="icon" /> Report
        </Link>
      </div>
      <div
        className="search-container dark-bg-color"
        style={{ padding: "0 60px" }}
      >
        <Form.Group>
          <Select
            options={filteredEmployeeList}
            value={selectedEmployee}
            isMulti
            onChange={handleEmployeeChange}
            placeholder="Select a employee..."
            className="input-field"
            styles={customStyles}
          />
          {/* <Form.Select className="input-field universal-input-one">
            <option value={""}>Select Employee</option>
            {employeeList?.map((row, idx) => (
              <option value={row.staffId}>{row.full_name}</option>
            ))}
          </Form.Select> */}
        </Form.Group>

        <Form.Group>
          <Select
            options={branchList}
            value={selectedBranch}
            onChange={handleBranchChange}
            isMulti
            placeholder="Select a branch..."
            className="input-field"
            styles={customStyles}
          />
          {/* <Form.Select className="input-field universal-input-one">
            <option value={""}>Select Branch</option>
          </Form.Select> */}
        </Form.Group>

        <Form.Group>
          <Select
            options={moduleList}
            value={selectedModule}
            onChange={handleModulesChange}
            isMulti
            placeholder="Select a modules..."
            className="input-field"
            styles={customStyles}
          />
          {/* <Form.Select className="input-field universal-input-one">
            <option value={""}>Select Branch</option>
          </Form.Select> */}
        </Form.Group>

        <Form.Group>
          <Form.Control
            type="date"
            value={selectedDate}
            onChange={handleDateChange}
            placeholder="Select a date.."
            className="input-field universal-input-one"
          />
        </Form.Group>
        {/* |
        <input
          className="search-employee"
          type="text"
          placeholder="Filter Employee..."
          value={searchQuery}
          onChange={(e) => filterEmployeeList(e.target.value)}
          style={{ width: "100%", height: "38px" }}
        /> */}
      </div>
      <div className="result-body" style={{ backgroundColor: " transparent" }}>
        <Widgets
          body={
            <div
              className="ag-theme-quartz custom-grid"
              style={{
                height: "calc(100vh - 220px)",
                width: "100%",
                padding: "10px 60px",
                marginTop: "-30px"
              }}
            >
              {commonStore.commonGetTwoLoading ? (
                // <Placeholder as={Card.Text} animation="glow">
                //   <Placeholder xs={10} /> <Placeholder xs={2} />
                // </Placeholder>
                <Stack spacing={1}>
                  <div
                    style={{
                      display: "flex",
                      alignItem: "center",
                      justifyContent: "space-between",
                      gap: "50px",
                    }}
                  >
                    <Skeleton
                      variant="text"
                      sx={{ fontSize: "2rem" }}
                      style={{ width: "100%" }}
                    />
                    <Skeleton variant="circular" width={40} height={40} />
                  </div>

                  <div
                    style={{
                      display: "flex",
                      alignItem: "center",
                      justifyContent: "space-between",
                      gap: "50px",
                    }}
                  >
                    <Skeleton
                      variant="text"
                      sx={{ fontSize: "2rem" }}
                      style={{ width: "100%" }}
                    />
                    <Skeleton variant="circular" width={40} height={40} />
                  </div>

                  <div
                    style={{
                      display: "flex",
                      alignItem: "center",
                      justifyContent: "space-between",
                      gap: "50px",
                    }}
                  >
                    <Skeleton
                      variant="text"
                      sx={{ fontSize: "2rem" }}
                      style={{ width: "100%" }}
                    />
                    <Skeleton variant="circular" width={40} height={40} />
                  </div>

                  <div
                    style={{
                      display: "flex",
                      alignItem: "center",
                      justifyContent: "space-between",
                      gap: "50px",
                    }}
                  >
                    <Skeleton
                      variant="text"
                      sx={{ fontSize: "2rem" }}
                      style={{ width: "100%" }}
                    />
                    <Skeleton variant="circular" width={40} height={40} />
                  </div>

                  <div
                    style={{
                      display: "flex",
                      alignItem: "center",
                      justifyContent: "space-between",
                      gap: "50px",
                    }}
                  >
                    <Skeleton
                      variant="text"
                      sx={{ fontSize: "2rem" }}
                      style={{ width: "100%" }}
                    />
                    <Skeleton variant="circular" width={40} height={40} />
                  </div>
                </Stack>
              ) : (
                <AgGridReact
                  rowData={Array.isArray(outletList) ? outletList : []}
                  columnDefs={columns}
                  getRowHeight={() => 66}
                  pagination={true}
                  paginationPageSize={paginationPageSize}
                  paginationPageSizeSelector={paginationPageSizeSelector}
                />
              )}
            </div>
          }
        />
      </div>

      <ToastContainer
        position="top-right"
        autoClose={2000}
        className="toast-custom"
      />
    </div>
  );
};

export default Report;
