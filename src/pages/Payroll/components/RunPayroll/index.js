import "../../style.css";
import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { Col, Form, Row, InputGroup } from "react-bootstrap";
import ButtonCom from "../../../../components/button/button";
import { useNavigate } from "react-router-dom";
import { AgGridReact } from "ag-grid-react";
import DatePicker from "react-datepicker";
import { LuCalendarDays } from "react-icons/lu";
import { CiMenuKebab } from "react-icons/ci";
import { MdOutlineFileDownload } from "react-icons/md";
import { MdClear } from 'react-icons/md';
import { RxCross2 } from "react-icons/rx";
import { LiaRupeeSignSolid } from "react-icons/lia";
import TableSkeleton from "../../../../components/table/TableSkeleton.js";
import Tooltip from "@mui/material/Tooltip";
import Zoom from "@mui/material/Zoom";
import { ToastContainer, toast } from "react-toastify";
import Dropdown from "react-bootstrap/Dropdown";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";

import { FiInfo } from "react-icons/fi";

import SalaryDetails from "../../../EmployeeManagement/SalaryDetails/SalaryDetails.js";
import AddCtc from "../AddCtc.js";

import {
  getCapitalizeWord,
  getInitials,
  getInitialColor,
  generateForm22Doc,
  csvDataWithNestedObject,
  downloadAsPdf,
  exportToExcel,
  downloadCSV,
  formattedRunPayrollSalarySlip,
  formatIndianAmountType
} from "../../../../services/commonServices.js";
import CustomPagination from "../../../../components/CustomPagination";

import {
  fetchBranchData,
  initBranchState,
} from "../../../../redux/slices/branchSlice";
import {
  fetchDepartmentData,
  initDepartState,
} from "../../../../redux/slices/departmentSlice";
import {
  fetchData,
  initShiftState,
} from "../../../../redux/slices/shiftsSlice";

import { useDispatch, useSelector } from "react-redux";
import { Height } from "@mui/icons-material";

import {
  getRunPayrollEmployeePath,
  calculateEarnedSalaryPath,
  savePaymentHistoryPath,
  saveFinalizePayrollPath,
} from "../../../../services/config.js";
import {
  commonSaveData,
  commonSaveDataOne,
  initCommonState,
} from "../../../../redux/slices/commonSlice.js";

import Widgets from "../../../../components/Widgets/index.js";

import { HasPermission } from "../../../../services/hasPermission.js";

import RunPayrollSalary from "../../../../components/Excel/RunPayrollSalary";

const paginationPageSize = 10;
const paginationPageSizeSelector = [10, 20, 50, 100];

const RunPayroll = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const user = JSON.parse(localStorage.getItem("user_data")) || {};

  const branchState = useSelector((state) => state.branch);
  const departState = useSelector((state) => state.department);
  const shiftState = useSelector((state) => state.shift);
  const commonStore = useSelector((state) => state.common);

  const [runPayrollList, setRunPayrollList] = useState([]);
  const [runPayrollListOne, setRunPayrollListOne] = useState([]);
  const [branch, setBranch] = useState([]);
  const [depart, setDepart] = useState([]);
  const [shift, setShift] = useState([]);
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);

  const [addCtc, setAddCtc] = useState({});
  const [addAllowance, setAddAllowance] = useState([]);
  const [addNewAllowance, setAddNewAllowance] = useState([]);
  const [salaryCtc, setSalaryCtc] = useState({});

  const [isActive, setIsActive] = useState(false);
  const [isAddCtcActive, setIsAddCtcActive] = useState(false);
  const [staffName, setStaffName] = useState(null);
  const [staffId, setStaffId] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");

  const date_1 = new Date();
  const year_1 = date_1.getFullYear();
  const month_1 = String(date_1.getMonth() + 1).padStart(2, "0");

  const [state, setState] = useState({
    payrollMonth: "",
    branchId: "",
    shiftId: "",
  });

  const [startLeavingDate, setStartLeavingDate] = useState(null);
  const [endLeavingDate, setEndLeavingDate] = useState(null);
  const [gridApi, setGridApi] = useState(null);

  const onGridReady = (params) => {
    setGridApi(params.api);
  };

  const [maxMonth, setMaxMonth] = useState("");
  useEffect(() => {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    setMaxMonth(`${year}-${month}`);
    setState((prev) => ({
      ...prev,
      payrollMonth: `${year}-${month}`,
    }));
    
  }, []);

  const getData = useCallback(() => {
    dispatch(fetchBranchData(user.user_id));
    dispatch(fetchDepartmentData(user.user_id));
    dispatch(fetchData(user.user_id));

    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    
    handlePaymentHistory(`${year}-${month}-01`);
  }, []);

  // useEffect(() => {
  //   getData();
  // }, []);

  const getRunPayroll = (payrollMonth, branchId, shiftId) => {
    if (state.payrollMonth != "" || state.branchId != "") {
      const data = {
        path: calculateEarnedSalaryPath,
        data: {
          userId: user.user_id,
          selectedDate: `${payrollMonth}-01`,
          branchId: branchId,
          shiftId: shiftId,
        },
      };
      dispatch(commonSaveDataOne(data));
    }
  };

  const handlePaymentHistory = (date) => {
    const data = {
      path: savePaymentHistoryPath,
      data: {
        userId: user.user_id,
        selectedDate: `${date}-01`,
        branchId: "",
        shiftId: "",
        staffId: "",
      },
    };
    dispatch(commonSaveData(data));
  };

  const handelChange = ({ target: { name, value } }) => {
    setState((prev) => ({
      ...prev,
      [name]: value,
    }));
    if (name == "payrollMonth") {
      getRunPayroll(value, state.branchId, state.shiftId);
      handlePaymentHistory(value);
      return;
    }
    if (name == "branchId") {
      getRunPayroll(state.payrollMonth, value, state.shiftId);
      return;
    }
    if (name == "shiftId") {
      getRunPayroll(state.payrollMonth, state.branchId, value);
      return;
    }
  };

  useEffect(() => {
    if (state.payrollMonth) {
      getRunPayroll(state.payrollMonth, state.branchId, state.shiftId);
    }
  }, [state.payrollMonth, state.branchId]);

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

    if (commonStore.commonSuccessOne) {
      if (searchQuery != "") {
        searchEmployees(searchQuery, commonStore.commonDataOne.staffDetails)
      } else {
        setRunPayrollList(commonStore.commonDataOne.staffDetails);
        setRunPayrollListOne(commonStore.commonDataOne.staffDetails);
        dispatch(initCommonState());
        getData();
      }

    }
    if (commonStore.commonSuccess) {
      // getRunPayroll(state.payrollMonth, state.branchId, state.shiftId);
      // toast.success(commonStore.commonMessage);

      dispatch(initCommonState());
    }
    if (commonStore.commonError) {
      dispatch(initCommonState());
    }
  }, [branchState, departState, shiftState, commonStore]);

  const handleClickFromD1 = (id) => {
    document.getElementById(id).click();
  };

  const [selectedUsers, setSelectedUsers] = useState([]);

  const selectUser = (event, userId) => {
    const isChecked = event.target.checked;
    setSelectedUsers((prevSelected) =>
      isChecked
        ? [...prevSelected, userId]
        : prevSelected.filter((id) => id !== userId)
    );
  };

  const toggleSelectAll = (event) => {
    const isChecked = event.target.checked;
    if (isChecked) {
      const allUserIds = runPayrollList.map((row) => row.staffId);
      setSelectedUsers(allUserIds);
    } else {
      setSelectedUsers([]);
    }
  };

  const isSelectAll =
    selectedUsers.length === runPayrollList.length && runPayrollList.length > 0;

  const HeaderCheckboxOnly = ({ isSelectAll, toggleSelectAll }) => (
    <input
      type="checkbox"
      checked={isSelectAll}
      onChange={toggleSelectAll}
      id="sel-all"
      className="colored-checkbox"
    />
  );
  const [selectedRowsData, setSelectedRowsData] = useState([]);
  const gridRef = useRef(null);
  // Function to track selected rows on change
  const onSelectionChanged = useCallback(() => {
    const selectedNodes = gridRef.current.api.getSelectedNodes();
    const selectedData = selectedNodes.map((node) => node.data);
    setSelectedRowsData(selectedData);
  }, []);

  const [isVerifyOrFinalize, setIsVerifyOrFinalize] = useState(false);

  const letsFinalizeSalary = () => {
    const array = selectedRowsData.map((item) => {
      return item.staffId;
    });

    const data = {
      path: saveFinalizePayrollPath,
      data: {
        userId: user.user_id,
        staffId: array.toString(),
        selectedDate: state.payrollMonth + "-01",
        payrollFinalize: "1",
      },
    };

    dispatch(commonSaveData(data));

    setIsVerifyOrFinalize(false);
    setSelectedRowsData([]);
    setIsFinalizePayroll(false);
  };

  const [isFinalizePayroll, setIsFinalizePayroll] = useState(false);

  const redirectToRunPayroll = (data) => {
    if (data.CostToCompany > 0) {
      navigate(
        `/run-payroll?user=${user.user_id}&staffName=${data.staffName}&staffId=${data.staffId}&month=${state.payrollMonth}`
      );
    } else {
      toast.error("Please enable CTS first.");
    }
  };

  const columns = useMemo(
    () => [
      {
        headerName: "",
        field: "checkbox",

        checkboxSelection: (params) => params.data?.CostToCompany > 0, // ✅ Enable only if CostToCompany > 0
        headerCheckboxSelection: true,
        headerCheckboxSelectionFilteredOnly: false,

        width: 40,
        suppressMenu: true,
        suppressSorting: true,
        pinned: "left",
      },
      {
        headerName: "SNo",
        valueGetter: (params) => params.node.rowIndex + 1,
        width: 60,
        pinned: "left",
      },

      {
        headerName: "Employee ID",
        field: "employeeId",
        pinned: "left",
        width: 120,
      },

      {
        headerName: "Name",
        field: "staffName",
        filter: true,
        pinned: "left",
        width: "350px",
        cellRenderer: (row) => {
          return (
            <span
              // className="navigate-link"
              onClick={() => redirectToRunPayroll(row.data)}
              className="table-link d-flex align-items-center justify-content-start gap-2"
              style={{cursor: "pointer"}}
            >
              <div
                style={{
                  width: "30px",
                  height: "30px",
                  border: "1px solid lightgray",
                  borderRadius: "50%",
                  overflow: "hidden",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundColor: getInitialColor(row.data.staffName), // 🎯 Apply color
                  color: "white", // Text contrast
                  fontWeight: "bold",
                  fontSize: "12px",
                }}
              >
                {getInitials(row.data.staffName)}
                {/* <img
                  src={Avatar}
                  style={{ width: "40px", height: "40px", borderRadius: "50%" }}
                /> */}
              </div>
              {getCapitalizeWord(row.data.staffName)}
            </span>
          );
        },
      },
      {
        headerName: "Job title",
        field: "jobTitle",
        filter: true,
        cellRenderer: (row) => {
          return <span> {row.data.jobTitle ? row.data.jobTitle : "-"} </span>;
        },
      },
      {
        headerName: "Payroll Finalized",
        field: "payrollFinalized",
        wrapHeaderText: true,
        autoHeaderHeight: true,
        width: "80px",
        width: "150",
        filter: true,
        cellRenderer: (row) => {
          return (
            <span>
              {row.data.salaryCountDays
                ? row.data.salaryCountDays.finalizePayrollStaff == "1"
                  ? "Yes"
                  : "No"
                : "No"}
            </span>
          );
        },
      },
      {
        headerName: "CTC",
        field: "ctc",
        width: "100px",
        filter: true,
        cellRenderer: (row) => {
          return (
            <span
              onClick={() => handleViewCtc(row.data)}
              style={{
                cursor: "pointer",
                color: row.data.CostToCompany > 0 ? "#3498db" : "#e74c3c",
              }}
            >
              {row.data.empStaffDetails != null &&
                row.data.empStaffDetails != [] ? (
                formatIndianAmountType(row.data.CostToCompany)
              ) : (
                <>
                  Not Set
                  <Tooltip
                    title="Looks like CTC isn't set yet. Add it now!"
                    placement="top"
                    slots={{
                      transition: Zoom,
                    }}
                    followCursor
                    arrow
                  >
                    <span>
                      <FiInfo
                        className="info-icon"
                        style={{ fontSize: "14px" }}
                      />
                    </span>
                  </Tooltip>
                </>
              )}
            </span>
          );
        },
      },
      {
        headerName: "Payable",
        field: "payable",
        width: "80px",
        filter: true,
        cellRenderer: (row) => {
          return <span> {formatIndianAmountType(parseFloat(row.data.payDaysCount).toFixed(2))} </span>;
        },
      },
      {
        headerName: "Total Salary",
        wrapHeaderText: true,
        autoHeaderHeight: true,
        width: "110px",
        filter: true,
        cellRenderer: (row) => {
          return <span> {formatIndianAmountType(row.data.netSalary)} </span>;
        },
      },
      {
        headerName: "Paid",
        field: "paid",
        width: "80px",
        filter: true,
        cellRenderer: (row) => {
          return (
            <span>
              {" "}
              {row.data.salaryCountDays.paidAmount
                ? formatIndianAmountType(row.data.salaryCountDays.paidAmount)
                : "-"}{" "}
            </span>
          );
        },
      },
      {
        headerName: "Pending",
        field: "pending",
        width: "110px",
        filter: true,
        cellRenderer: (row) => {
          return (
            <span>
              {" "}
              {row.data.salaryCountDays.paidAmount
                ? formatIndianAmountType(parseFloat(row.data.CostToCompany)) -
                formatIndianAmountType(parseFloat(row.data.salaryCountDays.paidAmount))
                : "-"}{" "}
            </span>
          );
        },
      },
      {
        headerName: "Slip Shared",
        wrapHeaderText: true,
        autoHeaderHeight: true,
        width: "80px",
        field: "slipShared",
        filter: true,
        cellRenderer: (row) => {
          return (
            <span> {row.data.slipShared ? row.data.slipShared : "-"} </span>
          );
        },
      },
      {
        headerName: "Bank Verified",
        wrapHeaderText: true,
        autoHeaderHeight: true,
        width: "80px",
        field: "bankUPIVerified",
        filter: true,
        cellRenderer: (row) => {
          return (
            <span>
              {row.data.bankUPIVerified ? row.data.bankUPIVerified : "No"}
            </span>
          );
        },
      },
    ],
    [state.payrollMonth]
  );

  const finalPayColumns = useMemo(
    () => [
      {
        headerName: "Employee ID",
        cellRenderer: (rowData) => {
          return (
            <div>
              <span>{rowData.data.employeeId}</span>
              {/* <div className="gray-box"></div> */}
            </div>
          );
        },
        filter: true,
      },
      {
        headerName: "Name",
        cellRenderer: (rowData) => {
          return (
            <div>
              <span>{rowData.data.staffName}</span>
              {/* <div className="orange-box"></div> */}
            </div>
          );
        },
        filter: true,
      },
      {
        headerName: "CTC",
        cellRenderer: (rowData) => {
          return (
            <div>
              <span>{rowData.data.CostToCompany}</span>
              {/* <div className="green-box"></div> */}
            </div>
          );
        },
        filter: true,
      },

      {
        headerName: "Payable",
        cellRenderer: (rowData) => {
          return (
            <div className="">
              <span>{rowData.data.netSalary}</span>
            </div>
          );
        },
        filter: true,
      },

      {
        headerName: "Paid",
        cellRenderer: (rowData) => {
          return (
            <div className="">
              <span>
                {rowData.data.salaryCountDays
                  ? rowData.data.salaryCountDays.paidAmount
                  : 0}
              </span>
            </div>
          );
        },
        filter: true,
      },

      {
        headerName: "Remaining",
        cellRenderer: (rowData) => {
          return (
            <div className="">
              <span>
                {parseFloat(rowData.data.netSalary).toFixed(2) -
                  (rowData.data.salaryCountDays
                    ? parseFloat(
                      rowData.data.salaryCountDays?.paidAmount
                    ).toFixed(2)
                    : 0)}
              </span>
            </div>
          );
        },
        filter: true,
      },
    ],
    []
  );

  const filterRecord = ({ target: { checked } }) => {
    if (checked) {
      const array = runPayrollListOne.filter((item) => item.status == "Active");
      setRunPayrollList(array);
    } else {
      setRunPayrollList(runPayrollListOne);
    }
  };


  const searchEmployees = (value, dataList) => {
    setSearchQuery(value);
    const filteredEmployees = dataList.filter(
      (v) =>
        v.staffName.toLowerCase().includes(value.toLowerCase()) ||
        (v.employeeId && v.employeeId.toLowerCase().includes(value.toLowerCase()))
    );
    setRunPayrollList(filteredEmployees);
    setRunPayrollListOne(dataList)
  };

  const resetFilter = () => {
    // setRunPayrollList(runPayrollListOne);
    setState((prev) => ({
      ...prev,
      branchId: "",
      shiftId: "",
    }));
    getRunPayroll(state.payrollMonth, "", "");
    setSearchQuery("");
    document.querySelector("#filterCheckbox").checked = false;
  };

  const toggleAddCtc = () => {
    setIsActive(false);
    setSalaryCtc({});
    localStorage.removeItem("ctc-added");
    setAddCtc({});
  };

  const [isRemove, setIsRemove] = useState(false);

  const toggleCtc = () => {
    setStaffId(null);
    setIsRemove(true);
    setIsAddCtcActive(false);
  };

  const handleViewCtc = (data) => {
    setStaffId(data.staffId);
    setStaffName(data.staffName);
    if (data.basicPay) {
      setAddCtc(data);
    }
    const allowanceArr = data.allowanceList?.filter(
      (item) => item.name != "Other Allowance"
    );
    setAddAllowance(allowanceArr);

    const newAllowanceArr = data.newAllowanceList?.filter(
      (item) => item.name != "Other Allowance"
    );
    setAddNewAllowance(newAllowanceArr);

    setIsActive(true);
  };

  const handleAddCtc = (data) => {
    setIsActive(false);
    setIsAddCtcActive(true);
  };

  const handleSaveSalary = () => {
    getRunPayroll(state.payrollMonth, state.branchId, state.shiftId);
    const salaryC = JSON.parse(localStorage.getItem("ctc-added")) || {};
    setSalaryCtc(salaryC);
    setIsAddCtcActive(false);
  };

  const hideSidebar = () => {
    if (isActive) {
      setIsActive(false);
      setAddCtc({});
    }
  };
  const [formType, setFormType] = useState("");
  // Download FUnctions ---------------------------
  const [isDownload, setIsDownload] = useState(false);
  const handleDownloadOpen = () => {
    setIsDownload(true);
  };
  const handleDownloadClose = () => {
    setIsDownload(false);
  };
  const handleDownloadAction = (formType) => {
    setFormType(formType);
    handleDownloadOpen();
  };

  const [fileFormat, setFileFormat] = useState("");

  const downloadFileInFormat = () => {
    // const data = formType == "form_22" ? [] : [];

    if (fileFormat == "csv") {
      downloadCSV(
        formattedRunPayrollSalarySlip(runPayrollList),
        state.payrollMonth
      );
    } else if (fileFormat == "excel") {
      exportToExcel(
        formattedRunPayrollSalarySlip(runPayrollList),
        "run-payroll",
        `Payroll_Sheet_${state.payrollMonth}`
      );
    } else {
    }
    handleDownloadClose();
  };

  const clearFilter = () => {
    setSearchQuery("")
    setState((pre) => ({
      ...pre,
      payrollMonth: `${year_1}-${month_1}`,
      branchId: "",
      shiftId: "",
      departmentId: "",
    }))
    getRunPayroll(`${year_1}-${month_1}`, "", "", "");
  }

  // HTML ELEMENT RENDERING ---------------------------------------------------
  return (
    <div
      style={{
        position: "fixed",
        width: "calc(100%)",
        height: "calc(100vh-76px)",
        zIndex: "1",
      }}
      className="mt-2"
    >
      <Widgets
        body={
          <Row>
            <Col sm="12">
              <div
                className="d-flex align-items-center justify-content-start gap-3 px-3"
                style={{ marginTop: "-30px" }}
              >
                <Form.Group>
                  <Form.Control
                    name="searchQuery"
                    value={searchQuery}
                    onChange={(e) => searchEmployees(e.target.value, runPayrollListOne)}
                    placeholder="Search"
                    style={{ width: "450px" }}
                    className="universal-input"
                  />
                </Form.Group>

                <Form.Group>
                  <Form.Control
                    type="month"
                    name="payrollMonth"
                    value={state.payrollMonth}
                    max={maxMonth}
                    onChange={handelChange}
                    className="universal-input"
                  />
                </Form.Group>

                <Form.Group>
                  <Form.Select
                    name="branchId"
                    value={state.branchId}
                    onChange={handelChange}
                    className="universal-input"
                  >
                    <option value="">{state.branchId ? "All Branches" : "Select Branch"}</option>
                    {branch.map((row, idx) => {
                      return (
                        <option value={row.branchId} key={idx}>
                          {row.branch_name}
                        </option>
                      );
                    })}
                  </Form.Select>
                </Form.Group>

                <Form.Group>
                  <Form.Select
                    name="shiftId"
                    value={state.shiftId}
                    onChange={handelChange}
                    className="universal-input"
                    style={{width: "180px"}}
                  >
                    <option value="">{state.shiftId ? "All Shift" : "Select Shift"}</option>
                    {shift.map((row, idx) => {
                      return (
                        <option value={row.shiftId} key={idx}>
                          {row.shiftName}
                        </option>
                      );
                    })}
                  </Form.Select>


                </Form.Group>

                <Form.Group>
                  {
                    (
                      searchQuery ||
                      state.payrollMonth != `${year_1}-${month_1}` ||
                      state.shiftId ||
                      state.departmentId ||
                      state.branchId) && <button type="button" className="clear" onClick={clearFilter}>
                      <MdClear /> Clear
                    </button>
                  }
                </Form.Group>

                {selectedRowsData.length > 0 ? (
                  <Form.Group>
                    <ButtonCom
                      class_name="p_btn universal-input color-gray"
                      text="Finalize Salary"
                      width="130px"
                      type="button"
                      url_or_onclick={() => setIsFinalizePayroll(true)}
                      icon={null}
                    />
                  </Form.Group>
                ) : null}
              </div>

              <div
                className="ag-theme-quartz custom-grid"
                style={{
                  height: "calc(100vh - 240px)",
                  width: "100%",
                  padding: "10px 20px",
                  paddingRight: "40px",
                }}
                onClick={hideSidebar}
              >
                {commonStore.commonLoadingOne ? (
                  <TableSkeleton />
                ) : (
                  <AgGridReact
                    rowData={Array.isArray(runPayrollList) ? runPayrollList : []}
                    columnDefs={columns}
                    omLayout="autoHeight"
                    pagination={true}
                    paginationPageSize={paginationPageSize}
                    onGridReady={onGridReady}
                    ref={gridRef}
                    rowSelection="multiple" // ✅ Allow multiple rows to be selected
                    onSelectionChanged={onSelectionChanged}
                    suppressRowClickSelection={true}
                    isRowSelectable={(rowNode) =>
                      rowNode.data?.CostToCompany > 0
                    }
                  />
                )}
              </div>

              <div className="d-flex align-items-center justify-content-between custom-pagination px-3">
                {gridApi && <CustomPagination gridApi={gridApi} />}
                <div className="d-flex align-items-center justify-content-start gap-2">
                  {runPayrollList.length > 0
                    ? HasPermission("Run Payroll", "export") && (
                      <>
                        <ButtonCom
                          class_name="p_btn universal-btn height_35"
                          text="Download Salary Sheet"
                          width="auto"
                          type="button"
                          url_or_onclick={handleDownloadOpen}
                          icon={<MdOutlineFileDownload />}
                        />

                        <ButtonCom
                          class_name="p_btn universal-btn height_35"
                          text="Import Earnings Salary"
                          width="auto"
                          type="button"
                          url_or_onclick={null}
                          icon={<MdOutlineFileDownload />}
                        />

                        <ButtonCom
                          class_name="p_btn universal-btn height_35"
                          text="Import Deductions"
                          width="auto"
                          type="button"
                          url_or_onclick={null}
                          icon={<MdOutlineFileDownload />}
                        />
                      </>
                    )
                    : null}

                  {/* <button className="universal-btn">
                    <CiMenuKebab />
                  </button> */}
                </div>
              </div>
            </Col>
          </Row>
        }
      />

      <Dialog
        open={isDownload}
        maxWidth="xs" // 'xs', 'sm', 'md', 'lg', 'xl'
        fullWidth
        onClose={handleDownloadClose}
        aria-labelledby="alert-dialog-title"
        aria-describedby="alert-dialog-description"
      >
        <DialogTitle className="dialog-title">
          <div className="dialog-title-icon">
            <span className="close-icon" onClick={handleDownloadClose}>
              X
            </span>
            <span className="title">File Format</span>
          </div>
          <button className="universal-btn" onClick={downloadFileInFormat}>
            Download
          </button>
        </DialogTitle>
        <DialogContent>
          <Form.Group>
            <Form.Label className="color-white mt-3">
              Select a file format to download
            </Form.Label>
            <Form.Select
              onChange={(e) => setFileFormat(e.target.value)}
              className="universal-input-one"
            >
              <option value={""}>Select File Format</option>
              <option value={"excel"}> Excel</option>
              <option value={"csv"}> CSV</option>
            </Form.Select>
          </Form.Group>
        </DialogContent>
      </Dialog>

      <div className={isActive ? "date-hamberger active" : "date-hamberger"}>
        <div className="date-hamberger-header">
          <div>
            <RxCross2
              className="icon border-gray"
              style={{ fontSize: "15px", marginTop: "2px", color: "white" }}
              onClick={toggleAddCtc}
            />

            <span style={{ marginLeft: "10px", color: "white" }}>
              {getCapitalizeWord(staffName)}
            </span>
          </div>
          {/* <span>{state.payrollMonth}</span> */}
        </div>
        <div className="date-hamberger-body">
          {Object.keys(addCtc).length > 0 ? (
            <div className="ctc-content">
              <div className="ctc-content-title">
                <span style={{ color: "#000" }}>Gross Amount</span>
                <span style={{ color: "#000" }}>
                  <LiaRupeeSignSolid />{" "}
                  {Object.keys(addCtc).length > 0
                    ? addCtc.empStaffDetails
                      ? addCtc.empStaffDetails.grossAmount
                      : 0
                    : 0}
                </span>
              </div>

              <div className="ctc-content-title mt-3">
                <span style={{ color: "#000" }}>Earnings</span>
              </div>
              {/* ------------------------------------------ */}
              <div className="ctc-content-subtitle">
                <span>BASIC</span>{" "}
                <span>
                  <LiaRupeeSignSolid />{" "}
                  {Object.keys(addCtc).length > 0 ? addCtc.basicPay : 0}
                </span>
              </div>
              {addAllowance?.length > 0 &&
                //  row.name != "Dearness Allowance"
                addAllowance
                  .filter((row, idx) => row.name == "Dearness Allowance")
                  .map((row, idx) => {
                    return (
                      <div className="ctc-content-subtitle" key={idx}>
                        <span>{row.name}</span>
                        <span>
                          <LiaRupeeSignSolid /> {row.monthlyAmount}
                        </span>
                      </div>
                    );
                  })}

              <div className="ctc-content-subtitle">
                <span>HRA</span>{" "}
                <span>
                  <LiaRupeeSignSolid />{" "}
                  {Object.keys(addCtc).length > 0 ? addCtc.hraPay : 0}
                </span>
              </div>

              {addAllowance?.length > 0 &&
                //  row.name != "Dearness Allowance"
                addAllowance
                  .filter((row, idx) => row.name != "Dearness Allowance")
                  .map((row, idx) => {
                    return (
                      <div className="ctc-content-subtitle" key={idx}>
                        <span>{row.name}</span>
                        <span>
                          <LiaRupeeSignSolid /> {row.monthlyAmount}
                        </span>
                      </div>
                    );
                  })}

              <div className="ctc-content-subtitle">
                <span>Other Allowance</span>{" "}
                <span>
                  <LiaRupeeSignSolid />{" "}
                  {Object.keys(addCtc).length > 0 ? addCtc.otherAllowance : 0}
                </span>
              </div>

              {/* ============================ */}
              <div className="ctc-content-title mt-3">
                <span style={{ color: "#000" }}>Employer Contribution</span>
              </div>
              {/* ------------------------------------------ */}
              <div className="ctc-content-subtitle">
                <span>Employer PF</span>{" "}
                <span>
                  <LiaRupeeSignSolid />{" "}
                  {Object.keys(addCtc).length > 0 ? addCtc.totalEmployerPF : 0}
                </span>
              </div>

              <div className="ctc-content-subtitle">
                <span>Employer ESI</span>{" "}
                <span>
                  <LiaRupeeSignSolid />{" "}
                  {Object.keys(addCtc).length > 0 ? addCtc.totalEmployerESI : 0}
                </span>
              </div>

              <div className="ctc-content-subtitle">
                <span>Employer LWF</span>{" "}
                <span>
                  <LiaRupeeSignSolid />{" "}
                  {Object.keys(addCtc).length > 0 ? addCtc.totalEmployerLWF : 0}
                </span>
              </div>
              <div className="ctc-content-subtitle">
                <span>PF EDLI & Admin Charges</span>{" "}
                <span>
                  <LiaRupeeSignSolid />{" "}
                  {Object.keys(addCtc).length > 0
                    ? parseFloat(addCtc.totalAdminCharges) +
                    parseFloat(addCtc.totalEDLICharges)
                    : 0}
                </span>
              </div>

              {addNewAllowance?.length > 0 &&
                addNewAllowance.map((row, idx) => {
                  return (
                    <div className="ctc-content-subtitle" key={idx}>
                      <span>{row.name}</span>
                      <span>
                        <LiaRupeeSignSolid /> {row.monthlyAmount}
                      </span>
                    </div>
                  );
                })}

              {/* ============================ */}
              <div className="ctc-content-title mt-3">
                <span style={{ color: "#000" }}>Deductions</span>
              </div>
              {/* ------------------------------------------ */}
              {/* <div className="ctc-content-subtitle">
                <span>Insurance</span>{" "}
                <span>
                  <LiaRupeeSignSolid /> 750
                </span>
              </div> */}

              <div className="ctc-content-subtitle">
                <span>Employee PF</span>{" "}
                <span>
                  <LiaRupeeSignSolid />{" "}
                  {Object.keys(addCtc).length > 0 ? addCtc.totalEmployeePF : 0}{" "}
                  {Object.keys(addCtc).length > 0
                    ? addCtc.totalEmployeePF == "1800"
                      ? "LIMIT"
                      : ""
                    : 0}
                </span>
              </div>

              <div className="ctc-content-subtitle">
                <span>Employee ESI</span>{" "}
                <span>
                  {" "}
                  <LiaRupeeSignSolid />{" "}
                  {Object.keys(addCtc).length > 0 ? addCtc.totalEmployeeESI : 0}
                </span>
              </div>

              <div className="ctc-content-subtitle">
                <span>Employee LWF</span>{" "}
                <span>
                  {" "}
                  <LiaRupeeSignSolid />{" "}
                  {Object.keys(addCtc).length > 0 ? addCtc.totalEmployeeLWF : 0}
                </span>
              </div>

              <div className="ctc-content-subtitle">
                <span>Professional Tax</span>{" "}
                <span>
                  {" "}
                  <LiaRupeeSignSolid />{" "}
                  {Object.keys(addCtc).length > 0
                    ? addCtc.totalProfessionalTax
                    : 0}
                </span>
              </div>
            </div>
          ) : (
            <div className="ctc_not_added">
              <span style={{ textWrap: "nowrap", marginRight: "60px" }}>
                CTC not added
              </span>

              {HasPermission("Run Payroll", "create") && (
                <ButtonCom
                  type="button"
                  class_name={"p_btn universal-input"}
                  text={"+ Add CTC"}
                  url_or_onclick={handleAddCtc}
                  icon={null}
                  width={""}
                />
              )}
            </div>
          )}
        </div>
      </div>

      {/* ----------------------------------- */}
      <div
        className={
          isAddCtcActive
            ? "right-slider-menubar active"
            : "right-slider-menubar"
        }
      >
        <div className="right-slider-menubar-header">
          <div className="header-content">
            <RxCross2
              className="icon color-white, border-gray"
              style={{ color: "#fff" }}
              onClick={toggleCtc}
            />

            <span style={{ marginLeft: "10px", color: "#fff" }}>
              {/* {addPreIncentive.fullName} */}
              {staffName}
            </span>
          </div>
          {/* <span>{state.payrollMonth}</span> */}
        </div>

        <div className="right-slider-menubar-body">
          {staffId && (
            <AddCtc
              staffId={staffId}
              staffName={staffName}
              handleSaveSalary={handleSaveSalary}
              isRemove={isRemove}
            />
          )}
        </div>
      </div>

      {/* ------------------------------------- */}

      <div
        className={
          isFinalizePayroll
            ? "extra-size-slider-popup active"
            : "extra-size-slider-popup"
        }
      >
        <div className="d-flex align-items-center justify-content-start gap-2 py-2 ">
          <RxCross2
            className="icon"
            style={{
              cursor: "pointer",
              fontSize: "15px",
              marginTop: "2px",
              color: "#fff",
            }}
            onClick={() => setIsFinalizePayroll(false)}
          />
          <span style={{ marginLeft: "10px", color: "#fff" }}>
            {getCapitalizeWord(staffName)}
          </span>
        </div>

        <div>
          <div className="mt-3">
            <hr />
            <div className="d-flex align-items-center justify-content-between px-5">
              <h4>Verify Attendance</h4>
              {isVerifyOrFinalize ? (
                <ButtonCom
                  type={"button"}
                  text="Finalize Salary"
                  class_name={"p_btn universal-input-one border-gray"}
                  url_or_onclick={() => letsFinalizeSalary()}
                  icon={null}
                  width="150px"
                />
              ) : (
                <ButtonCom
                  type={"button"}
                  text="Verify Salary"
                  class_name={"p_btn universal-input-one border-gray"}
                  url_or_onclick={() => setIsVerifyOrFinalize(true)}
                  icon={null}
                  width="150px"
                />
              )}
            </div>
            <hr />

            {isVerifyOrFinalize ? (
              <>
                <div className="d-flex align-items-center justify-content-between px-5 mt-3 mb-3">
                  <span className="finalize-header pure-dark-bg-color p-1">
                    Emp ID
                  </span>
                  <span className="finalize-header pure-dark-bg-color p-1">
                    Name
                  </span>
                  <span className="finalize-header pure-dark-bg-color p-1">
                    CTC
                  </span>
                  <span className="finalize-header pure-dark-bg-color p-1">
                    Payable
                  </span>
                  <span className="finalize-header pure-dark-bg-color p-1">
                    Paid
                  </span>
                  <span className="finalize-header pure-dark-bg-color p-1">
                    Remaining
                  </span>
                </div>
                {selectedRowsData?.map((item, idx) => {
                  return (
                    <div className="d-flex flex-column gap-2" key={idx}>
                      <div className="d-flex align-items-center justify-content-between px-5">
                        <span className="width-200 p-1">{item.employeeId}</span>
                        <span className="width-200 p-1">{item.staffName}</span>
                        <span className="width-200 p-1">
                          {item.CostToCompany}
                        </span>
                        <span className="width-200 p-1">{item.netSalary}</span>
                        <span className="width-200 p-1">
                          {item.salaryCountDays?.paidAmount}
                        </span>
                        <span className="width-200 p-1">
                          {parseFloat(item.netSalary).toFixed(2) -
                            parseFloat(item.salaryCountDays.paidAmount).toFixed(
                              2
                            )}
                        </span>
                      </div>
                      <div className="px-5 mt-1 mb-2">
                        <Row>
                          <Col sm="3">
                            <div className="green-box width-100-percent height-300">
                              <div className="d-flex align-items-center justify-content-between mb-2">
                                <span className="font-12">Earnings</span>
                                <span className="font-12">12683</span>
                              </div>
                              <div className="d-flex align-items-center justify-content-between mb-2">
                                <span className="font-12">Basic</span>
                                <span className="font-12">{item.basicPay}</span>
                              </div>
                              <div className="d-flex align-items-center justify-content-between mb-2">
                                <span className="font-12">HRA</span>
                                <span className="font-12">{item.hraPay}</span>
                              </div>
                              {item.allowanceList?.map((row, id) => {
                                return (
                                  <div
                                    className="d-flex align-items-center justify-content-between mb-2"
                                    key={id}
                                  >
                                    <span className="font-12">{row.name}</span>
                                    <span className="font-12">
                                      {row.monthlyAmount}
                                    </span>
                                  </div>
                                );
                              })}

                              {item.newAllowanceList?.map((row1, id) => {
                                return (
                                  <div
                                    className="d-flex align-items-center justify-content-between mb-2"
                                    key={id}
                                  >
                                    <span className="font-12">{row1.name}</span>
                                    <span className="font-12">
                                      {row1.monthlyAmount}
                                    </span>
                                  </div>
                                );
                              })}
                            </div>
                          </Col>
                          <Col sm="3">
                            <div className="lightgray-box width-100-percent height-300">
                              <div className="d-flex align-items-center justify-content-between mb-2">
                                <span className="font-12">Employer PF</span>
                                <span className="font-12">
                                  {item.totalEmployerPF}
                                </span>
                              </div>

                              <div className="d-flex align-items-center justify-content-between mb-2">
                                <span className="font-12">Employer ESI</span>
                                <span className="font-12">
                                  {item.totalEmployerESI}
                                </span>
                              </div>

                              <div className="d-flex align-items-center justify-content-between mb-2">
                                <span className="font-12">
                                  PF EDLI & Admin Charges
                                </span>
                                <span className="font-12">
                                  {parseFloat(item.totalEDLICharges) +
                                    parseFloat(item.totalAdminCharges)}
                                </span>
                              </div>

                              <div className="d-flex align-items-center justify-content-between mb-2">
                                <span className="font-12">
                                  Labour Welfare Fund
                                </span>
                                <span className="font-12">
                                  {item.totalEmployerLWF}
                                </span>
                              </div>
                            </div>
                          </Col>
                          <Col sm="3">
                            <div className="gray-box width-100-percent height-300">
                              <div className="d-flex align-items-center justify-content-between mb-2">
                                <span className="font-12">
                                  Compliance Deductions
                                </span>
                                <span className="font-12">
                                  {parseFloat(item.totalEmployerPF) +
                                    parseFloat(item.totalEmployerESI) +
                                    parseFloat(item.totalEmployeePF) +
                                    parseFloat(item.totalEmployeeESI) +
                                    parseFloat(item.totalProfessionalTax) +
                                    parseFloat(item.totalAdminCharges) +
                                    parseFloat(item.totalEDLICharges) +
                                    parseFloat(item.totalEmployeeLWF) +
                                    parseFloat(item.totalEmployerLWF)}
                                </span>
                              </div>

                              <div className="d-flex align-items-center justify-content-between mb-2">
                                <span className="font-12">Employer PF</span>
                                <span className="font-12">
                                  {item.totalEmployerPF}
                                </span>
                              </div>

                              <div className="d-flex align-items-center justify-content-between mb-2">
                                <span className="font-12">Employer ESI</span>
                                <span className="font-12">
                                  {item.totalEmployerESI}
                                </span>
                              </div>

                              <div className="d-flex align-items-center justify-content-between mb-2">
                                <span className="font-12">Employee PF</span>
                                <span className="font-12">
                                  {item.totalEmployeePF}
                                </span>
                              </div>

                              <div className="d-flex align-items-center justify-content-between mb-2">
                                <span className="font-12">Employee ESI</span>
                                <span className="font-12">
                                  {item.totalEmployeeESI}
                                </span>
                              </div>

                              <div className="d-flex align-items-center justify-content-between mb-2">
                                <span className="font-12">
                                  Professional Tax
                                </span>
                                <span className="font-12">
                                  {item.totalProfessionalTax}
                                </span>
                              </div>

                              <div className="d-flex align-items-center justify-content-between mb-2">
                                <span className="font-12">
                                  PF EDLI & Admin Charges
                                </span>
                                <span className="font-12">
                                  {parseFloat(item.totalEDLICharges) +
                                    parseFloat(item.totalAdminCharges)}
                                </span>
                              </div>

                              <div className="d-flex align-items-center justify-content-between mb-2">
                                <span className="font-12">
                                  Employee Labour Welfare Fund
                                </span>
                                <span className="font-12">
                                  {item.totalEmployeeLWF}
                                </span>
                              </div>

                              <div className="d-flex align-items-center justify-content-between mb-2">
                                <span className="font-12">
                                  Employer Labour Welfare Fund
                                </span>
                                <span className="font-12">
                                  {item.totalEmployerLWF}
                                </span>
                              </div>

                              <div className="d-flex align-items-center justify-content-between mb-2">
                                <span className="font-12">TDS</span>
                                <span className="font-12">0.00</span>
                              </div>
                            </div>
                          </Col>
                          <Col sm="3">
                            <div className="orange-box width-100-percent height-300">
                              <div className="d-flex align-items-center justify-content-between mb-2">
                                <span className="font-12">
                                  Compliance Deductions
                                </span>
                                <span className="font-12">
                                  {item.salaryCountDays.length != 0
                                    ? parseFloat(
                                      item.salaryCountDays.earlyFinePayAmount
                                    ) +
                                    parseFloat(
                                      item.salaryCountDays.lateFinePayAmount
                                    ) +
                                    +parseFloat(
                                      item.salaryCountDays
                                        .otherDeductionsAmount
                                    )
                                    : 0}
                                </span>
                              </div>

                              <div className="d-flex align-items-center justify-content-between mb-2">
                                <span className="font-12">
                                  Early Fine Pay Amount
                                </span>
                                <span className="font-12">
                                  {item.salaryCountDays.length != 0
                                    ? item.salaryCountDays.earlyFinePayAmount
                                    : 0}
                                </span>
                              </div>

                              <div className="d-flex align-items-center justify-content-between mb-2">
                                <span className="font-12">
                                  Late Fine Pay Amount
                                </span>
                                <span className="font-12">
                                  {item.salaryCountDays.length != 0
                                    ? item.salaryCountDays.lateFinePayAmount
                                    : 0}
                                </span>
                              </div>

                              <div className="d-flex align-items-center justify-content-between mb-2">
                                <span className="font-12">
                                  Other Deductions Amount
                                </span>
                                <span className="font-12">
                                  {item.salaryCountDays.length != 0
                                    ? item.salaryCountDays.otherDeductionsAmount
                                    : 0}
                                </span>
                              </div>
                            </div>
                          </Col>
                        </Row>
                      </div>

                      <hr />
                    </div>
                  );
                })}
              </>
            ) : (
              <>
                <div
                  className="ag-theme-quartz custom-grid"
                  style={{
                    height: "calc(100vh - 220px)",
                    width: "100%",
                    padding: "10px 20px",
                  }}
                >
                  <AgGridReact
                    rowData={
                      Array.isArray(selectedRowsData) ? selectedRowsData : []
                    }
                    columnDefs={finalPayColumns}
                    omLayout="autoHeight"
                    onGridReady={onGridReady}
                  />
                </div>
                <div className="d-flex align-items-center justify-content-between custom-pagination px-4">
                  {gridApi && <CustomPagination gridApi={gridApi} />}
                </div>
              </>
            )}

            <div className="d-flex align-items-center justify-content-end mt-3 mb-4">
              {/* <button className="not-verify-btn" onClick={saveFinalize}>
                      Verify Salary
                    </button> */}
            </div>
          </div>
        </div>
      </div>
      {/* ------------------------------------- */}
      <ToastContainer
        position="top-right"
        autoClose={2000}
        className="toast-custom"
      />
    </div>
  );
};

export default RunPayroll;

/*

Sl No,	EMP Code,	Candidate Name,	DOJ,	DOL,	Account Number,	Designation,	IFSC,	Opening, Balance for Current Month/Year,	Utilised in current month,	Leave Balance,	LWD,	Basic,	DA,	HRA,	Conveyance,	Medical Allowance,	Special Allowance,	Statutory Bonus,	Fixed Gross Salary,	Fixed Take Home,	Fixed PF,	Fixed ESIC,	Fixed CTC,	Total days,	LOP,	Arrears,	Payable days,	Earned- Basic,	Earned - DA,	Earned -HRA,	Earned - Conveyance,	Earned - Medical Allowance,	Earned - Special Allowance,	Incentives,	Earned Bonus,	Earned -Gross per month,	Employee PF,	Employee ESIC,	Employer PF,	Employer ESIC,	Insurance,	PT,	CTC,	TADA,	NFA,	Attendance bonus,	Variable Pay,	TOTAL CTC,	Advance,	Other Deduction,	Arrear,	Assets deduction,	TOTAL DEDUCTIONS,	NET PAYABLE,	Remarks,	Full and final settlement
1	JTS0035	Praveen Kumar	30-Sep-2023			Test Rider		14	0	14	0	10000	5000	7500	0	0	2135	0	24635	22835	1800	0	27335	31	0	0	31	10000	5000	7500	0	0	2135	0	0	24635	1800	0	1950	0	750	0	27335	0	0	1500	0	28835	0	0	0	0	1800	24335		









{
    "CostToCompany": 65430,
    "basicPay": 52000,
    "hraPay": 387.1,
    "otherAllowance": 2732.9,
    "allowanceList": [
        {
            "name": "Special Allowance",
            "monthlyAmount": "7280.00",
            "yearlyAmount": "87360.00"
        },
        {
            "name": "Dearness Allowance",
            "monthlyAmount": "2600.00",
            "yearlyAmount": "31200.00"
        },
        {
            "name": "Other Allowance",
            "monthlyAmount": "0.00",
            "yearlyAmount": "0.00"
        }
    ],
    const transformed = {};
allowanceList.forEach(item => {
  transformed[item.name] = {
    monthlyAmount: item.monthlyAmount,
    yearlyAmount: item.yearlyAmount
  };
});

for (let key in data) {
  console.log(`${key}: ${data[key]}`);
}
    "newAllowanceList": [
        {
            "name": "Insurance",
            "monthlyAmount": "500.00",
            "yearlyAmount": "6000.00"
        }
    ],
    "netSalary": 62980,
    "totalEmployeePF": 1800,
    "totalEmployerPF": 1800,
    "totalEmployeeESI": 0,
    "totalEmployerESI": 0,
    "totalProfessionalTax": 200,
    "totalEmployeeContributions": 2020,
    "totalEmployerContributions": 2450,
    "totalEmployeeLWF": 20,
    "totalEmployerLWF": 0,
    "totalEDLICharges": 75,
    "totalAdminCharges": 75,
    "payDaysCount": 4,
    "totalAdvancePayAmount": 0,
    "fixedBasicPay": 52000,
    "fixedHraPay": 387.0967741935484,
    "fixedTakeHome": 62980,
    "fixedPF": "",
    "fixedESI": 0,
    "fixedCTC": 65430,
    "staffId": "4",
    "staffName": "Bhushan",
    "jobTitle": "AWS Developer",
    "employeeId": "JST0004",
    "dateOfJoin": "2025-06-28",
    "dateOfLeaving": "",
    "accountNumber": "",
    "bankIFSC": "",
    "empStaffDetails": {
        "staff_id": "4",
        "payrollModelId": "58",
        "payrollMonthYear": "2025-04-01",
        "grossAmount": "65000",
        "grossMonthlyOrYearly": "0",
        "payrollType": "monthly",
        "status": "1"
    },
    "salaryCountDays": {
        "userId": 20,
        "staffId": "4",
        "selectedDate": "2025-07-01",
        "payrollModelId": "58",
        "grossPayAmount": "65000",
        "totalDaysInMonth": 31,
        "perDay": 1,
        "totalWorkingDays": 30,
        "presentDaysCount": 0,
        "doublePresentDaysCount": 0,
        "absentDaysCount": 26,
        "weekOffDaysCount": 4,
        "holidayDaysCount": 0,
        "halfDayDaysCount": 0,
        "leaveDaysCount": 0,
        "cycleTypeValue": "CalendarMonth",
        "advanceAmount": 0,
        "workBasicAmount": 0,
        "bonusAmount": 0,
        "incentiveAmount": 0,
        "reimburseAmount": 0,
        "otherEarningsAmount": 0,
        "otherDeductionsAmount": 0,
        "casualLeaveCount": 0,
        "sickLeaveCount": 0,
        "otherLeaveCount": 0,
        "OvertimeHours": [],
        "overtimePayAmount": {
            "totalAmount": 0,
            "OvertimeDetailsAmount": {
                "WorkingdayAmount": 0,
                "HolidayAmount": 0,
                "WeekoffAmount": 0
            }
        },
        "earlyFinePayAmount": 0,
        "lateFinePayAmount": 0,
        "finalizePayrollStaff": 0,
        "finalizeDate": null,
        "paidAmount": 0,
        "tdsAmount": 0
    }
}



*/
