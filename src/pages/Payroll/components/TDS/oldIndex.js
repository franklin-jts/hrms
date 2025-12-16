import React, { useState, useEffect, useCallback, useRef } from "react";
import { Form } from "react-bootstrap";
import { AgGridReact } from "ag-grid-react";
import Widgets from "../../../../components/Widgets";
import CustomPagination from "../../../../components/CustomPagination";
import { useDispatch, useSelector } from "react-redux";
import DatePicker from "react-datepicker";
import { MdClear } from 'react-icons/md';
import TableSkeleton from "../../../../components/table/TableSkeleton.js";

// Services --------------------------------------------------------
import {
  getInitials,
  getInitialColor,
  getCapitalizeWord,
  formatIndianAmountType
} from "../../../../services/commonServices.js";

// Redux ---------------------------------------------------------------
import { calculateEarnedSalaryPath } from "../../../../services/config";
import { commonGetData, commonSaveData, initCommonState } from "../../../../redux/slices/commonSlice";
import { fetchBranchData, initBranchState } from "../../../../redux/slices/branchSlice";
import { fetchDepartmentData, initDepartState } from "../../../../redux/slices/departmentSlice";
import { fetchData, initShiftState } from "../../../../redux/slices/shiftsSlice";


const TDS = () => {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");

  const user = JSON.parse(localStorage.getItem("user_data")) || {};

  const dispatch = useDispatch();
  const commonStore = useSelector((state) => state.common);
  const branchState = useSelector((state) => state.branch);
  const departState = useSelector((state) => state.department);
  const shiftState = useSelector((state) => state.shift);

  const joinDateRef = useRef(null);
  const leaveDateRef = useRef(null);

  const [joinDateText, setJoinDateText] = useState("");
  const [leaveDateText, setLeaveDateText] = useState("");

  const [maxMonth, setMaxMonth] = useState("");
  const [selectedDate, setSelectedDate] = useState("");
  const [salaryType, setSalaryType] = useState("");
  const [branchId, setBranchId] = useState("");
  const [departmentId, setDepartmentId] = useState("");
  const [joinDate, setJoinDate] = useState("");
  const [leaveDate, setLeaveDate] = useState("");
  const [gridApi, setGridApi] = useState(null);

  const [branchList, setBranchList] = useState([]);
  const [departmentList, setDepartmentList] = useState([]);
  const [shiftList, setShiftList] = useState([]);
  const [tdsList, setTdsList] = useState([]);
  const [filteredTdsList, setFilteredTdsList] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");

  const onGridReady = (params) => {
    setGridApi(params.api);
  };

  useEffect(() => {
    setMaxMonth(`${year}-${month}`);
    setSelectedDate(`${year}-${month}`)
    dispatch(fetchBranchData(user.user_id));
    dispatch(fetchDepartmentData(user.user_id));
    dispatch(fetchData(user.user_id));
  }, []);

  const getTDSList = () => {
    const formData = {
      path: calculateEarnedSalaryPath,
      data: {
        userId: user.user_id,
        selectedDate: `${selectedDate}-01`,
        salaryType: salaryType || null,
        branchId: branchId || null,
        departmentId: departmentId || null,
        joinDate: joinDate || null,
        leaveDate: leaveDate || null,
      }
    }
    dispatch(commonSaveData(formData));
  }

  // Calling API fro getting TDS List
  useEffect(() => {
    getTDSList()
  }, [selectedDate, salaryType, branchId, departmentId, joinDate, leaveDate])
  // Getting response and assing data to list
  // Searching data if searchQuery has prefilled data
  useEffect(() => {
    if (commonStore.commonSuccess || commonStore.commonError) {
      const data = commonStore.commonSuccess ? commonStore.commonData?.staffDetails : []
      if (searchQuery != "") {
        searchEmployees(searchQuery, data)
      } else {
        setTdsList(data)
        setFilteredTdsList(data)
      }
      dispatch(initCommonState())
    }

    if (departState.depGetSuccess || departState.depGetError) {
      let data = departState.depGetData ? departState.depGetData : []
      setDepartmentList(data)
    }

    if (branchState.brnGetSuccess || branchState.brnGetError) {
      let data = branchState.brnGetData ? branchState.brnGetData : []
      setBranchList(data)
    }
  }, [commonStore, branchState, departState])

  const columnDefs = [
    {
      headerName: "SNo.",
      width: "70px",
      pinned: "left",
      valueGetter: (params) => params.node.rowIndex + 1,
    },
    {
      headerName: "Employee ID",
      width: "120px",
      pinned: "left",
      cellRenderer: (rowData) => {
        return <span>{rowData.data.employeeId}</span>;
      },
    },
    {
      headerName: "Employee Name",
      cellRenderer: (rowData) => {
        return (
          <>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "10px",
                cursor: "pointer",
                height: "auto", // Adjusted from fixed height
                overflow: "unset",
              }}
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
                  backgroundColor: getInitialColor(rowData.data.staffName), // 🎯 Apply color
                  color: "white", // Text contrast
                  fontSize: "12px",
                }}
              >
                {getInitials(rowData.data.staffName)}
              </div>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "flex-start",
                  gap: "10px",
                }}
              >
                <h4 style={{ fontWeight: "400" }}>{rowData.data.staffName}</h4>
                {/* <p
                      style={{
                        fontSize: "12px",
                        color: "gray",
                      }}
                    >
                      ({rowData.data.employeeId})
                    </p> */}
              </div>
            </div>
          </>
        );
      },
      pinned: "left",
      height: "60px",
      width: "350px",
    },

    {
      headerName: "Job Title",
      field: "jobTitle",
      width: "130px",
      cellRenderer: (rowData) => {
        return rowData.data.jobTitle ? rowData.data.jobTitle : "-";
      },
    },
    {
      headerName: "Tax Regime",
      autoHeight: true,
      wrapText: true,
      resizable: true,
      cellClass: "custom-wrap-cell",
      width: "120px",
      cellRenderer: (rowData) => {
        return rowData.data.tdsRecords[0] ? rowData.data.tdsRecords[0].regime : "-";
      },
    },
    {
      headerName: "Earnings",
      autoHeight: true,
      wrapText: true,
      resizable: true,
      cellClass: "custom-wrap-cell",
      width: "100px",
      cellRenderer: (rowData) => {
        return rowData.data.tdsRecords[0].earnings.total ? formatIndianAmountType(rowData.data.tdsRecords[0].earnings.total) : "-";
      },
    },
    {
      headerName: "Exemptions",
      autoHeight: true,
      wrapText: true,
      resizable: true,
      cellClass: "custom-wrap-cell",
      width: "120px",
      cellRenderer: (rowData) => {
        return rowData.data.tdsRecords[0].orderedDeductions.hraExemption ? formatIndianAmountType(rowData.data.tdsRecords[0].orderedDeductions.hraExemption) : "-";
      },
    },
    {
      headerName: "LTA",
      autoHeight: true,
      wrapText: true,
      resizable: true,
      cellClass: "custom-wrap-cell",
      width: "120px",
      cellRenderer: (rowData) => {
        return rowData.data.tdsRecords[0].orderedDeductions.lta ? formatIndianAmountType(rowData.data.tdsRecords[0].orderedDeductions.lta) : "-";
      },
    },
    {
      headerName: "Sec 80c Deduction",
      autoHeight: true,
      wrapText: true,
      resizable: true,
      cellClass: "custom-wrap-cell",
      width: "120px",
      cellRenderer: (rowData) => {
        return rowData.data.tdsRecords[0].orderedDeductions.sec80c ? formatIndianAmountType(rowData.data.tdsRecords[0].orderedDeductions.sec80c) : "-";
      },
    },
    {
      headerName: "Other Deductions",
      autoHeight: true,
      wrapText: true,
      resizable: true,
      cellClass: "custom-wrap-cell",
      width: "120px",
      cellRenderer: (rowData) => {
        return rowData.data.tdsRecords[0].orderedDeductions.otherDeductions ? formatIndianAmountType(rowData.data.tdsRecords[0].orderedDeductions.otherDeductions) : "-";
      },
    },
    {
      headerName: "Standard Deductions",
      autoHeight: true,
      wrapText: true,
      resizable: true,
      cellClass: "custom-wrap-cell",
      width: "120px",
      cellRenderer: (rowData) => {
        return rowData.data.tdsRecords[0].orderedDeductions.standardDeduction ? formatIndianAmountType(rowData.data.tdsRecords[0].orderedDeductions.standardDeduction) : "-";
      },
    },
    {
      headerName: "Taxable Income",
      autoHeight: true,
      wrapText: true,
      resizable: true,
      cellClass: "custom-wrap-cell",
      width: "120px",
      cellRenderer: (rowData) => {
        return rowData.data.tdsRecords[0].taxableIncome ? formatIndianAmountType(rowData.data.tdsRecords[0].taxableIncome) : "-";
      },
    },
    // {
    //   headerName: "Before Sess",
    //   autoHeight: true,
    //   wrapText: true,
    //   resizable: true,
    //   cellClass: "custom-wrap-cell",
    //   width: "120px",
    //   cellRenderer: (rowData) => {
    //     return rowData.data.tdsRecords[0].taxLiability.beforeCess ? formatIndianAmountType(rowData.data.tdsRecords[0].taxLiability.beforeCess) : "-";
    //   },
    // },
    // {
    //   headerName: "Sess (4%)",
    //   autoHeight: true,
    //   wrapText: true,
    //   resizable: true,
    //   cellClass: "custom-wrap-cell",
    //   width: "120px",
    //   cellRenderer: (rowData) => {
    //     return rowData.data.tdsRecords[0].taxLiability.cess ? formatIndianAmountType(rowData.data.tdsRecords[0].taxLiability.cess) : "-";
    //   },
    // },
    {
      headerName: "Taxable Liability",
      autoHeight: true,
      wrapText: true,
      resizable: true,
      cellClass: "custom-wrap-cell",
      width: "120px",
      cellRenderer: (rowData) => {
        return rowData.data.tdsRecords[0].taxLiability.afterCess ? formatIndianAmountType(rowData.data.tdsRecords[0].taxLiability.afterCess) : "-";
      },
    },
    {
      headerName: "Total",
      autoHeight: true,
      wrapText: true,
      resizable: true,
      cellClass: "custom-wrap-cell",
      width: "120px",
      cellRenderer: (rowData) => {
        // return rowData.data?.tdsRecords[0].totalTds ? rowData.data?.tdsRecords[0].totalTds : "-";
         return rowData.data.tdsRecords[0].taxableIncome ? formatIndianAmountType(rowData.data.tdsRecords[0].taxableIncome) : "-";
      },
    },
  ];

  const paginationPageSize = 10;
  const paginationPageSizeSelector = [10, 20, 50, 100];

  const searchEmployees = (value, dataList) => {
    setSearchQuery(value);
    const filteredEmployees = dataList.filter(
      (v) =>
        v.staffName.toLowerCase().includes(value.toLowerCase()) ||
        (v.employeeId &&
          v.employeeId.toLowerCase().includes(value.toLowerCase()))
    );
    setTdsList(filteredEmployees);
    setFilteredTdsList(filteredTdsList)
  };

  const clearFilter = () => {
    setSearchQuery("")
    setSelectedDate(`${year}-${month}`)
    setSalaryType("")
    setBranchId("")
    setDepartmentId("")
    setJoinDate("")
    setLeaveDate("")

    if (searchQuery && branchId == "" && departmentId == "" && joinDate == "" && leaveDate == "" && salaryType == "") {
      const formData = {
        path: calculateEarnedSalaryPath,
        data: {
          userId: user.user_id,
          selectedDate: `${year}-${month}-01`,
          salaryType: "",
          branchId: "",
          departmentId: "",
          joinDate: "",
          leaveDate: "",
        }
      }
      dispatch(commonSaveData(formData));
    }
  }

  return (
    <div
      style={{ position: "fixed", width: "calc(100%)", height: "100%" }}
      className="mt-2"
    >
      <Widgets
        body={
          <div style={{ marginTop: "-20px" }}>
            <Form className="d-flex align-items-center justify-content-start gap-2">
              <Form.Group>
                <Form.Control
                  name="searchQuery"
                  value={searchQuery}
                  onChange={(e) => searchEmployees(e.target.value, tdsList)}
                  placeholder="Search by Employee name & ID"
                  className="universal-input"
                />
              </Form.Group>
              <Form.Group>
                <Form.Control
                  type="month"
                  name="selectedDate"
                  value={selectedDate}
                  max={maxMonth}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="universal-input"
                />
              </Form.Group>
              {/* <Form.Group>
                <Form.Select
                  name="salaryType"
                  value={salaryType}
                  onChange={(e) => setSalaryType(e.target.value)}
                  className="universal-input"
                >
                  <option>Select Salary Type</option>
                  <option>Per Month</option>
                  <option>Per Week</option>
                </Form.Select>
              </Form.Group> */}
              <Form.Group>
                <Form.Select
                  name="branchId"
                  value={branchId}
                  onChange={(e) => setBranchId(e.target.value)}
                  className="universal-input"
                >
                  <option>Select Branches</option>
                  {branchList.map((row, idx) => {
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
                  name="departmentId"
                  value={departmentId}
                  onChange={(e) => setDepartmentId(e.target.value)}
                  className="universal-input"
                  style={{ width: "180px" }}
                >
                  <option>Select Department</option>
                  {departmentList?.map((row) => {
                    return <option value={row.departmentId}>{row.department_name}</option>;
                  })}
                </Form.Select>
              </Form.Group>
              {/* <Form.Group>
                <DatePicker
                  placeholderText="Select Join Date"
                  selected={joinDate}
                  onChange={(date) => {
                    setJoinDate(date);
                    // Date select hote hi forcefully close
                    if (joinDateRef.current) {
                      joinDateRef.current.setOpen(false);
                    }
                  }}
                  className="universal-input"
                  ref={joinDateRef}
                />
              </Form.Group> */}
              {/* <Form.Group>
                <DatePicker
                  placeholderText="Select Leave Date"
                  selected={leaveDate}
                  onChange={(date) => {
                    setLeaveDate(date);
                    // Date select hote hi forcefully close
                    if (leaveDateRef.current) {
                      leaveDateRef.current.setOpen(false);
                    }
                  }}
                  className="universal-input"
                  ref={leaveDateRef}
                />
              </Form.Group> */}

              <Form.Group>
                {
                  (
                    searchQuery ||
                    selectedDate != `${year}-${month}` ||
                    departmentId ||
                    branchId ||
                    joinDate ||
                    leaveDate ||
                    salaryType) && <button type="button" className="clear" onClick={clearFilter}>
                    <MdClear /> Clear
                  </button>
                }
              </Form.Group>
            </Form>
            <div
              className="ag-theme-quartz custom-grid mt-3"
              style={{ height: "calc(100vh - 270px)", width: "100%" }}
            >
              {commonStore.commonLoading ? (
                <TableSkeleton />
              ) : (
                <AgGridReact
                  rowHeight={50}
                  rowData={Array.isArray(tdsList) ? tdsList : []}
                  columnDefs={columnDefs}
                  pagination={true}
                  paginationPageSize={paginationPageSize}
                  paginationPageSizeSelector={paginationPageSizeSelector}
                  onGridReady={onGridReady}
                />
              )}
              {/* {
                tdsList?.length ? <AgGridReact
                  rowHeight={50}
                  rowData={tdsList}
                  columnDefs={columnDefs}
                  pagination={true}
                  paginationPageSize={paginationPageSize}
                  paginationPageSizeSelector={paginationPageSizeSelector}
                  onGridReady={onGridReady}
                />
                  : <h4 className="mt-5 color-white">
                    <center>{commonStore.commonLoading ? "Data loading ..." : "Data not found"}</center> </h4>
              } */}

            </div>
            <div className="d-flex align-items-center justify-content-between custom-pagination">
              {gridApi && <CustomPagination gridApi={gridApi} />}
            </div>
          </div>
        }
      />
    </div>
  );
};

export default TDS;


/* 


alreadyDeductedTds
: 
0
balanceTds
: 
29119.84
consentCreatedOn
: 
null
consentFound
: 
false
deductions
: 
{interest: 0, sec80cTotal: 0, sec80ccc: 0, sec80ccd: 0, othersTotal: 0, total: 0}
earnings
: 
{previousSalary: 0, currentAnnualSalary: 780000, total: 780000}
eligibleByConsent
: 
false
exemptions
: 
{hra: 0, lta: 0, total: 0}
fromdate
: 
null
fyEnd
: 
"2026-03-31"
fyStart
: 
"2025-04-01"
monthlyTds
: 
3639.98
monthsLeftInFY
: 
8
regime
: 
"new"
staffId
: 
"4"
staffName
: 
"Bhushan"
standardDeduction
: 
50000
taxLiability
: 
{beforeCess: 27999.85, afterCess: 29119.84}
taxableIncome
: 
730000
todate
: 
null
totalTds
: 
29119.84
userConsent
: 
null

*/ 