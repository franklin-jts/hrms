import "../../style.css";
import { useState, useEffect, useCallback, useMemo } from "react";
import { Col, Form, Row } from "react-bootstrap";
import { RxCross2 } from "react-icons/rx";
import Dialog from "@mui/material/Dialog";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import { DialogContentText } from "@mui/material";
import { MdClear } from 'react-icons/md';

import { AgGridReact } from "ag-grid-react";
import CustomPagination from "../../../../components/CustomPagination";
import TableSkeleton from "../../../../components/table/TableSkeleton.js";

import {
  saveUpdateReimburse,
  initReimburseState,
} from "../../../../redux/slices/reimbursementSlice";
import {
  getReimbursementPayrollEmployeePath,
  calculateEarnedSalaryPath,
  addReimbursementStaffPath,
} from "../../../../services/config";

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

import {
  commonSaveData,
  initCommonState,
} from "../../../../redux/slices/commonSlice";

import { useDispatch, useSelector } from "react-redux";
import { Height } from "@mui/icons-material";
import { ToastContainer, toast } from "react-toastify";
import Widgets from "../../../../components/Widgets/index.js";
import { HasPermission } from "../../../../services/hasPermission.js";
import {
  getInitials,
  getInitialColor,
  getCapitalizeWord,
  formatIndianAmountType
} from "../../../../services/commonServices.js";

const Reimbursement = () => {
  const dispatch = useDispatch();

  const user = JSON.parse(localStorage.getItem("user_data")) || {};

  const branchState = useSelector((state) => state.branch);
  const departState = useSelector((state) => state.department);
  const shiftState = useSelector((state) => state.shift);
  const reimburseStore = useSelector((state) => state.reimburse);
  const commonStore = useSelector((state) => state.common);

  const getData = useCallback(() => {
    dispatch(fetchBranchData(user.user_id));
    dispatch(fetchDepartmentData(user.user_id));
    dispatch(fetchData(user.user_id));
  }, []);

  // useEffect(() => {
  //   getData();
  // }, []);

  const [reimbursementList, setReimbursementList] = useState([]);
  const [reimbursementListOne, setReimbursementListOne] = useState([]);

  // {
  //   staffId: "1",
  //   fullName: "Rocky",
  //   jobTitle: "Dev",
  //   ctc: "35000",
  //   payrollFinalized: "Yes",
  //   totalReimbursement: "2000",
  // },

  const [branch, setBranch] = useState([]);
  const [depart, setDepart] = useState([]);
  const [shift, setShift] = useState([]);
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);

  const [startLeavingDate, setStartLeavingDate] = useState(null);
  const [endLeavingDate, setEndLeavingDate] = useState(null);
  const [addPreReimburse, setAddPreReimburse] = useState({});
  const [isActive, setIsActive] = useState(false);

  const [maxMonth, setMaxMonth] = useState("");
  const [open, setOpen] = useState(false);

  const [state, setState] = useState({
    payrollMonth: "",
    branch: "",
    shiftId: "",
  });

  const [searchQuery, setSearchQuery] = useState("");

  const [gridApi, setGridApi] = useState(null);

  const onGridReady = (params) => {
    setGridApi(params.api);
  };

  const handelChange = ({ target: { name, value } }) => {
    setState((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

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

  useEffect(() => {
    if (state.payrollMonth) {
      getReimbursePayroll();
    }
  }, [state.payrollMonth, state.branch, state.shiftId]);

  const getReimbursePayroll = () => {
    if (state.payrollMonth) {
      const data = {
        path: calculateEarnedSalaryPath,
        data: {
          userId: user.user_id,
          selectedDate: `${state.payrollMonth}-01`,
          branchId: state.branch || null,
          shiftId: state.shiftId || null,
        },
      };
      dispatch(commonSaveData(data));
    }
  };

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

    if (reimburseStore.reimburseSuccess) {
      toast.success(reimburseStore.reimburseMessage);
      toggleInActive();
      dispatch(initReimburseState());
      getReimbursePayroll();

      setReimburseStaff((prev) => ({
        ...prev,
        amount: "",
        paymentDate: "",
        notes: "",
        staffId: addPreReimburse.staffId,
      }));
    }

    if (commonStore.commonSuccess) {
      if (commonStore.commonData) {
        if (searchQuery != "") {
          searchEmployees(searchQuery, commonStore.commonData?.staffDetails)
        } else {
          setReimbursementList(
            commonStore.commonData ? commonStore.commonData?.staffDetails : []
          );
          setReimbursementListOne(
            commonStore.commonData ? commonStore.commonData?.staffDetails : []
          );
          toggleInActive();
          getData();
        }
      }
      dispatch(initCommonState());
    }

    if (commonStore.commonError) {
      // toast.error(commonStore.commonMessage);
      setReimbursementList([]);
      toggleInActive();
      dispatch(initCommonState());
    }
  }, [branchState, departState, shiftState, reimburseStore, commonStore]);

  const date = new Date();
  const year = date.getFullYear();
  const month = date.toLocaleString("default", { month: "long" });

  const paginationPageSize = 10;
  const paginationPageSizeSelector = [10, 20, 50, 100];

  const columns = useMemo(
    () => [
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
        filter: true,
        width: "350px",
        cellRenderer: (row) => {
          return (
            <span
              // className="navigate-link"
              className="table-link d-flex align-items-center justify-content-start gap-2"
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
      },

      {
        headerName: "CTC",
        field: "ctc",
        filter: true,
        cellRenderer: (row) => {
          return (
            <span>
              {" "}
              {row.data.CostToCompany ? formatIndianAmountType(row.data.CostToCompany) : "-"}{" "}
            </span>
          );
        },
      },
      {
        headerName: "Payroll Finalized",
        field: "payrollFinalized",
        filter: true,
        cellRenderer: (row) => {
          return (
            <span>
              {" "}
              {row.data.payrollFinalized
                ? formatIndianAmountType(row.data.payrollFinalized)
                : "No"}{" "}
            </span>
          );
        },
      },
      {
        headerName: "Total Reimbursement",
        filter: true,
        cellRenderer: (row) => {
          return (
            <span>
              {row.data.salaryCountDays.reimburseAmount
                ? formatIndianAmountType(row.data.salaryCountDays.reimburseAmount)
                : "-"}
            </span>
          );
        },
      },

      {
        headerName: "Actions",
        cellRenderer: (row) => {
          return HasPermission("Reimbursement", "create") ? (
            <div>
              <span
                onClick={() => addReimbursement(row.data)}
                style={{ color: "#8234db", cursor: "pointer" }}
              >
                Add Reimbursement
              </span>
            </div>
          ) : (
            "-"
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

  const addReimbursement = (data) => {
    setAddPreReimburse(data);
    setIsActive(true);
  };

  const toggleInActive = () => {
    setIsActive(false);
    setAddPreReimburse({});
  };

  const [reimburseStaff, setReimburseStaff] = useState({
    userId: user.user_id,
    staffId: addPreReimburse.staffId,
    amount: "",
    paymentDate: "",
    notes: "",
  });

  const handleTypeChange = ({ target: { name, value } }) => {
    setReimburseStaff((prev) => ({
      ...prev,
      [name]: value,
      staffId: addPreReimburse.staffId,
    }));
  };

  const handelSaveReimburseStaff = () => {
    const data = {
      path: addReimbursementStaffPath,
      data: reimburseStaff,
    };
    dispatch(saveUpdateReimburse(data));
  };

  const filterRecord = ({ target: { checked } }) => {
    if (checked) {
      const array = reimbursementListOne.filter(
        (item) => item.status == "Active"
      );
      setReimbursementList(array);
    } else {
      setReimbursementList(reimbursementListOne);
    }
  };


  const searchEmployees = (value, dataList) => {
    setSearchQuery(value);
    const filteredEmployees = dataList.filter((v) =>
      v.staffName.toLowerCase().includes(value.toLowerCase()) ||
      (v.employeeId && v.employeeId.toLowerCase().includes(value.toLowerCase()))
    );
    setReimbursementList(filteredEmployees);
    setReimbursementListOne(dataList)
  };

  const resetFilter = () => {
    setReimbursementList(reimbursementListOne);
    setSearchQuery("");
    document.querySelector("#filterCheckbox").checked = false;
  };

  const date_1 = new Date();
  const year_1 = date_1.getFullYear();
  const month_1 = String(date_1.getMonth() + 1).padStart(2, "0");
  const clearFilter = () => {

    const data = {
        path: calculateEarnedSalaryPath,
        data: {
          userId: user.user_id,
          selectedDate: `${year_1}-${month_1}-01`,
          branchId: "",
          shiftId: "",
        },
      };
      dispatch(commonSaveData(data));

    setSearchQuery("")
    setState((pre) => ({
      ...pre,
      payrollMonth: `${year_1}-${month_1}`,
      branch: "",
      shiftId: "",
      departmentId: "",
    }))
    // submitDataForAdvance(`${year}-${month}`, state.branchId, state.shiftId);
  }

  // HTML ELEMENT RENDERING ---------------------------------------------------
  return (
    <div>
      <div
        style={{
          position: "fixed",
          width: "calc(100% - 20px)",
          height: "100%",
          zIndex: "1",
          marginTop: "10px",
        }}
      >
        <Widgets
          body={
            <Row>
              <Col sm="12">
                <div className="d-flex align-items-center justify-content-start gap-3 px-3 mt-3">
                  <Form.Group>
                    <Form.Control
                      name="searchQuery"
                      value={searchQuery}
                      onChange={(e) => searchEmployees(e.target.value, reimbursementListOne)}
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
                      onChange={handelChange}
                      max={maxMonth}
                      className="universal-input"
                    />
                  </Form.Group>

                  <Form.Group>
                    <Form.Select
                      name="branch"
                      value={state.branch}
                      onChange={handelChange}
                      className="universal-input"
                    >
                      <option value="">{state.branch ? "All Branches" : "Select Branch"}</option>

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
                        state.branch) && <button type="button" className="clear" onClick={clearFilter}>
                        <MdClear /> Clear
                      </button>
                    }
                  </Form.Group>
                </div>

                <div
                  className="ag-theme-quartz custom-grid"
                  style={{
                    height: "calc(100vh - 290px)",
                    width: "100%",
                    padding: "10px 20px",
                    paddingRight: "40px",
                  }}
                >
                  {commonStore.commonLoading ? (
                    <TableSkeleton />
                  ) : (
                    <AgGridReact
                      rowData={
                        Array.isArray(reimbursementList) ? reimbursementList : []
                      }
                      columnDefs={columns}
                      defaultColDef={{
                        cellStyle: { fontSize: "14px" }, // Yahan font-size set kar sakte hain
                      }}
                      pagination={true}
                      paginationPageSize={paginationPageSize}
                      onGridReady={onGridReady}
                    />
                  )}
                </div>

                <div className="d-flex align-items-center justify-content-between custom-pagination px-4">
                  {gridApi && <CustomPagination gridApi={gridApi} />}
                  <div className="d-flex align-items-center justify-content-start gap-3 color-white">
                    <span>Grand Totals</span>
                    <span> &#8377; 11,200</span>
                  </div>
                </div>
              </Col>
            </Row>
          }
        />

        {/* <div className={isActive ? "date-hamberger active" : "date-hamberger"}>
          <div
            className="date-hamberger-header"
            style={{
              display: "flex",
              alignItem: "center",
              justifyContent: "space-between",
              fontSize: "14px",
            }}
          >
            <div>
              <RxCross2
                className="icon"
                style={{ fontSize: "15px", marginTop: "2px", color: "#fff" }}
                onClick={toggleInActive}
              />

              <span style={{ marginLeft: "10px", color: "white" }}>
                {addPreReimburse.fullName}
              </span>
            </div>
            <span className="color-white">{state.payrollMonth}</span>
          </div>
          <div className="date-hamberger-body">
            <div className="date-hamberger-body-headers color-white mt-3">
              <span>Add Reimbursement</span>
            </div>
            <Form className="mt-3 px-2">
              <Form.Group className="mt-2">
                <span style={{ marginRight: "14px" }}>Amount</span>
                <Form.Control
                  name="amount"
                  value={reimburseStaff.amount}
                  onChange={handleTypeChange}
                  placeholder="0"
                  
                  className="universal-input"
                />
              </Form.Group>

              <Form.Group className="mt-2">
                <span style={{ marginRight: "5px" }}>Payment Date</span>
                <Form.Control
                  type="date"
                  max={new Date().toISOString().split("T")[0]}
                  name="paymentDate"
                  value={reimburseStaff.paymentDate}
                  onChange={handleTypeChange}
                  placeholder="select date"
                  style={{ width: "260px" }}
                  className="universal-input"
                />
              </Form.Group>

              <Form.Group className="mt-2">
                <span style={{ marginRight: "26px" }}>Notes</span>
                <Form.Control
                  as="textarea"
                  rows={3}
                  placeholder="notes"
                  name="notes"
                  value={reimburseStaff.notes}
                  onChange={handleTypeChange}
                  style={{ width: "200px", height: "100px" }}
                  className="universal-input"
                />
              </Form.Group>

              
            </Form>
          </div>

          <div className="date-hamberger-fooer">
            <button
              type="button"
              style={{
                width: "200px",
                height: "30px",
              }}
              onClick={toggleInActive}
              className="universal-input-one"
            >
              Cancel
            </button>

            <button
              type="button"
              style={{
                width: "200px",
                height: "40px",
              }}
              onClick={handelSaveReimburseStaff}
              className="universal-btn"
            >
              {reimburseStore.reimburseLoading ? "Saving..." : "Save"}
            </button>
          </div>
        </div> */}
      </div>

      <Dialog
        open={isActive}
        keepMounted
        onClose={toggleInActive}
        maxWidth="xs" // 'xs', 'sm', 'md', 'lg', 'xl'
        fullWidth
        aria-labelledby="scroll-dialog-title"
        aria-describedby="scroll-dialog-description"
        className="dark-bg-color"
      >
        <DialogTitle className="dialog-title">
          <div className="dialog-title-icon">
            <span className="close-icon" onClick={toggleInActive}>
              X
            </span>
            <span className="title">Add Reimbursement</span>
          </div>
          <button className="universal-btn" onClick={handelSaveReimburseStaff}>
            Add
          </button>
        </DialogTitle>
        <DialogContent className="pure-dark-bg-color">
          <Form className="mt-3 px-2">
            <Form.Group className="mt-2">
              <span style={{ marginRight: "14px" }}>Amount</span>
              <Form.Control
                name="amount"
                value={reimburseStaff.amount}
                onChange={handleTypeChange}
                placeholder="0"
                className="universal-input mt-2"
              />
            </Form.Group>

            <Form.Group className="mt-2">
              <span style={{ marginRight: "5px" }}>Payment Date</span>
              <Form.Control
                type="date"
                max={new Date().toISOString().split("T")[0]}
                name="paymentDate"
                value={reimburseStaff.paymentDate}
                onChange={handleTypeChange}
                placeholder="select date"
                className="universal-input mt-2"
              />
            </Form.Group>

            <Form.Group className="mt-2">
              <span style={{ marginRight: "26px" }}>Notes</span>
              <Form.Control
                as="textarea"
                rows={3}
                placeholder="notes"
                name="notes"
                value={reimburseStaff.notes}
                onChange={handleTypeChange}
                style={{ height: "100px" }}
                className="universal-input mt-2"
              />
            </Form.Group>

            {/* <Form.Group className="mt-2">
              <label>Add Attachment</label>
              <label
                htmlFor="filetype"
                style={{
                  borderRadius: "5px",
                  width: "340px",
                  height: "100px",
                  fontSize: "40px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  border: "1px solid lightgray",
                  cursor: "pointer",
                }}
              >
                +
              </label>
              <Form.Control
                id="filetype"
                type="file"
                rows={3}
                placeholder="notes"
                style={{ width: "200px", height: "80px", display: "none" }}
              />
            </Form.Group> */}
          </Form>
        </DialogContent>
      </Dialog>

      <ToastContainer
        position="top-right"
        autoClose={2000}
        className="toast-custom"
      />
    </div>
  );
};

export default Reimbursement;
