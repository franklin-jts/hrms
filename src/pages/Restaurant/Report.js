import "./report.css";
import React, { useCallback, useEffect, useState, useMemo } from "react";
import { Form } from "react-bootstrap";
import { IoIosArrowRoundBack } from "react-icons/io";
import { IoEyeOutline } from "react-icons/io5";
import { Link } from "react-router-dom";
import { AgGridReact } from "ag-grid-react";
import Select from "react-select";
import { ToastContainer, toast } from "react-toastify";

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
  initCommonState,
} from "../../redux/slices/commonSlice";
import {
  fetchBranchData,
  initBranchState,
} from "../../redux/slices/branchSlice";
import { useDispatch, useSelector } from "react-redux";
import Widgets from "../../components/Widgets";
import { HasPermission } from "../../services/hasPermission.js";

const paginationPageSize = 10;
const paginationPageSizeSelector = [10, 20, 50, 100];

const Report = () => {
  const themeStore = useSelector((state) => state.theme);
  const isLight = themeStore.theme === "light";

  // ============================================================
  // THEME-AWARE REACT SELECT STYLES
  // ============================================================
  const customStyles = useMemo(
    () => ({
      menuPortal: (base) => ({
        ...base,
        zIndex: 1600,
      }),

      control: (provided, state) => ({
        ...provided,
        backgroundColor: isLight ? "#FFFFFF" : "#161421",
        border: `1px solid ${
          state.isFocused
            ? isLight
              ? "#7C6FFF"
              : "#8660F8"
            : isLight
            ? "#D1D5DB"
            : "#3D3A58"
        }`,
        borderRadius: "12px",
        boxShadow: state.isFocused
          ? isLight
            ? "0 0 0 3px rgba(124, 111, 255, 0.15)"
            : "0 0 0 3px rgba(134, 96, 248, 0.18)"
          : "none",
        minHeight: "38px",
        cursor: "pointer",
        transition: "border-color 0.2s ease, box-shadow 0.2s ease",
        "&:hover": {
          borderColor: isLight ? "#7C6FFF" : "#8660F8",
        },
      }),

      valueContainer: (provided) => ({
        ...provided,
        padding: "2px 12px",
      }),

      placeholder: (provided) => ({
        ...provided,
        color: isLight ? "#6B7280" : "#9998A2",
        fontSize: "13px",
        fontFamily: "'Outfit', sans-serif",
        fontWeight: 400,
      }),

      singleValue: (provided) => ({
        ...provided,
        color: isLight ? "#111827" : "#E3E2EB",
        fontSize: "13px",
        fontFamily: "'Outfit', sans-serif",
      }),

      multiValue: (provided) => ({
        ...provided,
        backgroundColor: isLight
          ? "rgba(124, 111, 255, 0.12)"
          : "rgba(134, 96, 248, 0.2)",
        borderRadius: "4px",
      }),

      multiValueLabel: (provided) => ({
        ...provided,
        color: isLight ? "#111827" : "#E3E2EB",
        fontSize: "12px",
        fontFamily: "'Outfit', sans-serif",
      }),

      multiValueRemove: (provided) => ({
        ...provided,
        color: isLight ? "#6B7280" : "#9998A2",
        borderRadius: "0 4px 4px 0",
        "&:hover": {
          backgroundColor: "#EF4444",
          color: "#FFFFFF",
        },
      }),

      input: (provided) => ({
        ...provided,
        color: isLight ? "#111827" : "#E3E2EB",
        fontFamily: "'Outfit', sans-serif",
        fontSize: "13px",
      }),

      dropdownIndicator: (provided) => ({
        ...provided,
        color: isLight ? "#6B7280" : "#9998A2",
        padding: "6px 8px",
        "&:hover": {
          color: isLight ? "#7C6FFF" : "#8660F8",
        },
      }),

      indicatorSeparator: (provided) => ({
        ...provided,
        backgroundColor: isLight ? "#D1D5DB" : "#3D3A58",
      }),

      clearIndicator: (provided) => ({
        ...provided,
        color: isLight ? "#9CA3AF" : "#9998A2",
        "&:hover": {
          color: "#EF4444",
        },
      }),

      menu: (provided) => ({
        ...provided,
        backgroundColor: isLight ? "#FFFFFF" : "#19152C",
        borderRadius: "12px",
        border: `1px solid ${isLight ? "#E3E3EE" : "#3D3A58"}`,
        boxShadow: isLight
          ? "0 8px 24px rgba(80, 80, 120, 0.13)"
          : "0 8px 32px rgba(0, 0, 0, 0.4)",
        padding: "4px 0",
        zIndex: 9999,
      }),

      menuList: (provided) => ({
        ...provided,
        padding: "4px",
      }),

      option: (provided, state) => ({
        ...provided,
        backgroundColor: state.isSelected
          ? isLight
            ? "#7C6FFF"
            : "#8660F8"
          : state.isFocused
          ? isLight
            ? "rgba(124, 111, 255, 0.08)"
            : "rgba(134, 96, 248, 0.15)"
          : "transparent",
        color: state.isSelected
          ? "#FFFFFF"
          : isLight
          ? "#111827"
          : "#E3E2EB",
        cursor: "pointer",
        padding: "10px 14px",
        borderRadius: "6px",
        fontSize: "13px",
        fontFamily: "'Outfit', sans-serif",
        transition: "background-color 0.2s ease",
      }),

      noOptionsMessage: (provided) => ({
        ...provided,
        color: isLight ? "#6B7280" : "#9998A2",
        fontSize: "13px",
        fontFamily: "'Outfit', sans-serif",
      }),

      loadingMessage: (provided) => ({
        ...provided,
        color: isLight ? "#6B7280" : "#9998A2",
        fontSize: "13px",
      }),
    }),
    [isLight]
  );

  // ============================================================
  // DATE INPUT STYLE (theme-aware inline)
  // ============================================================
  const dateInputStyle = {
    backgroundColor: isLight ? "#FFFFFF" : "#161421",
    color: isLight ? "#111827" : "#E3E2EB",
    border: `1px solid ${isLight ? "#D1D5DB" : "#3D3A58"}`,
    borderRadius: "12px",
    WebkitTextFillColor: isLight ? "#111827" : "#E3E2EB",
  };

  // ============================================================
  // STATE
  // ============================================================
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
  const [searchQuery, setSearchQuery] = useState("");

  // ============================================================
  // DATA FETCHING
  // ============================================================
  const getReport = useCallback(
    (staffId, moduleId, branchId, customDate) => {
      const path = getAuditModuleReportPath(
        user.user_id,
        staffId,
        moduleId,
        branchId,
        customDate
      );
      dispatch(commonGetDataTwo(path));
    },
    []
  );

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
        const newArr = commonStore.commonGetData.map((row) => ({
          value: row.staffId,
          label: row.full_name,
        }));
        setFilteredEmployeeList(newArr);
        setEmployeeList(commonStore.commonGetData);
      }
      dispatch(initCommonState());
    }

    if (commonStore.commonGetOneSuccess || commonStore.commonGetOneError) {
      if (commonStore.commonGetOneSuccess) {
        const newArr = commonStore.commonGetOneData.map((row) => ({
          value: row.id,
          label: row.outletName,
        }));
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
        const newArr = branchStore.brnGetData?.map((row) => ({
          value: row.branchId,
          label: row.branch_name,
        }));
        setBranchList(newArr);
      }
      dispatch(initBranchState());
    }
  }, [dispatch, commonStore, branchStore]);

  // ============================================================
  // HANDLERS
  // ============================================================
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
    // FIX: pass `value` directly — not stale `selectedDate` state
    getReport(
      empArray.toString(),
      modArray.toString(),
      braArray.toString(),
      value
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

  // ============================================================
  // COLUMNS
  // ============================================================
  const columns = useMemo(
    () => [
      {
        headerName: "Title",
        flex: 1,
        height: "100px",
        cellRenderer: (row) => (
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
        ),
      },
      {
        headerName: "Actions",
        cellRenderer: (row) => (
          <div style={{ position: "relative", top: "12px" }}>
            {HasPermission("Audit Report", "view") && (
              <Link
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
            )}
          </div>
        ),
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

  // ============================================================
  // RENDER
  // ============================================================
  return (
    <div className="audit-report-section">

      {/* ── Header ── */}
      <div className="header dark-bg-color">
        <Link to="/audit" className="color-white">
          <IoIosArrowRoundBack className="icon" /> Report
        </Link>
      </div>

      {/* ── Filter Bar ── */}
      <div
        className="search-container dark-bg-color"
        style={{ padding: "0 60px" }}
      >
        {/* Employee Select */}
        <Form.Group>
          <Select
            options={filteredEmployeeList}
            value={selectedEmployee}
            isMulti
            onChange={handleEmployeeChange}
            placeholder="Select a employee..."
            className="input-field"
            styles={customStyles}
            menuPortalTarget={document.body}
          />
        </Form.Group>

        {/* Branch Select */}
        <Form.Group>
          <Select
            options={branchList}
            value={selectedBranch}
            onChange={handleBranchChange}
            isMulti
            placeholder="Select a branch..."
            className="input-field"
            styles={customStyles}
            menuPortalTarget={document.body}
          />
        </Form.Group>

        {/* Module Select */}
        <Form.Group>
          <Select
            options={moduleList}
            value={selectedModule}
            onChange={handleModulesChange}
            isMulti
            placeholder="Select a modules..."
            className="input-field"
            styles={customStyles}
            menuPortalTarget={document.body}
          />
        </Form.Group>

        {/* Date Input */}
        <Form.Group>
          <Form.Control
            type="date"
            value={selectedDate}
            onChange={handleDateChange}
            placeholder="Select a date.."
            className="input-field universal-input-one"
            style={dateInputStyle}
          />
        </Form.Group>
      </div>

      {/* ── Results Table ── */}
      <div className="result-body" style={{ backgroundColor: "transparent" }}>
        <Widgets
          body={
            <div
              className="ag-theme-quartz custom-grid"
              style={{
                height: "calc(100vh - 220px)",
                width: "100%",
                padding: "10px 60px",
                marginTop: "-30px",
              }}
            >
              {commonStore.commonGetTwoLoading ? (
                <Stack spacing={1}>
                  {[...Array(5)].map((_, i) => (
                    <div
                      key={i}
                      style={{
                        display: "flex",
                        alignItems: "center",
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
                  ))}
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