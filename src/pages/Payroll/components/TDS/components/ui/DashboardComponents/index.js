import React, { useCallback, useEffect, useState } from "react";
import { Row, Col, Form, ProgressBar } from "react-bootstrap";
import {
    FaFileAlt,
    FaClock,
    FaCheckCircle,
    FaTimesCircle,
    FaStopwatch,
} from "react-icons/fa";
import "./DashboardStats.css";
import { AgGridReact } from "ag-grid-react";
import { ArrowUpLong, CircleInfo, Cross, Download, EyeIcon, FileCsv, FileExcel, FilePdf, Filter, Plus, Search, TriangleExclamation } from "../../../../../../../components/icons/Icons";
import Widgets from "../../../../../../../components/Widgets";
import TableSkeleton from "../../../../../../../components/table/TableSkeleton.js";
import CustomPagination from "../../../../../../../components/CustomPagination";
import BarChart from "../../../../../../../components/Charts/BarChart.js";
import DeductionBreakDown from "../../../../../../../components/Charts/DeductionBreakDown.js";
import TdsLineChart from "../../../../../../../components/Charts/LineChart.js";
import {
    getCapitalizeWord,
    getInitials,
    getInitialColor,
    currentFynencialYear,
    useSelect
} from "../../../../../../../services/commonServices";
import { useNavigate } from "react-router-dom";

import { useDispatch } from "react-redux";
import { BranchList, DepartmentList, RegimetList, FinancialYear } from "../../../../../../../components/FormElements/index.js";
import { getTdsAllData, getTdsEmpListData, initAllTds, initTdsEmpList } from "../../../../../../../redux/slices/tdsSlice.js";
import { getEmployeePayrollRecordsPath, getTDSDashboardDataPath } from "../../../../../../../services/config.js";

const Dashboard = () => {
    useEffect(() => {
        localStorage.removeItem("tdsUser")
    }, [])
    const user = JSON.parse(localStorage.getItem("user_data")) || {}
    const navigate = useNavigate()

    const dispatch = useDispatch()
    const tdsStore = useSelect("tds")

    const [tdsAllRecord, setTdsAllRecord] = useState({})
    const [tdsEmpList, setTdsEmpList] = useState([])
    const [open, setOpen] = useState(false);
    const [state, setState] = useState({
        financialYear: "",
        departmentId: "",
        regimeType: "",
        branchId: "",
    })
    const [regimeType, setRegimeType] = useState("old")
    const [gridApi, setGridApi] = useState(null);

    const onGridReady = (params) => {
        setGridApi(params.api);
    };

    const isOpen = () => {
        if (open) {
            setOpen(false)
        }
    }

    const [filteredEmployee, setFilteredEmployee] = useState([
        {
            id: 1,
            staffId: "5",
            employeeId: "EBSD0005",
            staffName: "G Manikam",
            department: "New",
            status: "approved",
            regime: "Old Regime",
            tdsAmount: "12,300",
            deductions: "23000",
            compliance: "compliant"
        }
    ])

    const navigateToUserInfo = (id) => {
        navigate(`/empmanagement/user-info/${id}`)
    }
    // ---------------------------------------------------------------------------------
    const columnDefs = [

        {
            headerName: "Employee",
            width: "350px",
            pinned: "left",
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
                                    backgroundColor: getInitialColor(rowData.data.employeeName), // 🎯 Apply color
                                    color: "white", // Text contrast
                                    fontWeight: "bold",
                                    fontSize: "12px",
                                }}
                            >
                                {getInitials(rowData.data.employeeName)}
                                {/* <img
                    src={Avatar}
                    style={{ width: "40px", height: "40px", borderRadius: "50%" }}
                  /> */}
                            </div>
                            <div
                                style={{
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "flex-start",
                                    gap: "10px",
                                }}
                            >
                                <h4 style={{ fontWeight: "400" }} className="link-hover" onClick={() => navigateToUserInfo(rowData.data.staffId)}>{rowData.data.employeeName}</h4>
                                <h5 className="color-gray font-weight-200"> {rowData.data.employeeId} </h5>
                            </div>
                        </div>
                    </>
                );
            },
            flex: 2,
            // width: "200px",
        },
        {
            headerName: "Department",
            width: "180px",
            // cellStyle: {
            //     display: "flex",
            //     alignItems: "center",
            //     whiteSpace: "normal",
            //     lineHeight: "1.5",
            // },
            // autoHeight: true,
            cellRenderer: (rowData) => {
                return (
                    <span>
                        {rowData.data.departmentName ?? "-"}
                    </span>
                );
            },
        },
        {
            headerName: "Status",
            width: "180px",
            cellStyle: {
                display: "flex",
                alignItems: "center",
                whiteSpace: "normal",
                lineHeight: "1.2",
            },
            autoHeight: true,
            cellRenderer: (rowData) => {
                return (
                    <span className={rowData.data.tdsStatus == "approved" ? "badge-green" : ""}>{getCapitalizeWord(rowData.data.tdsStatus) ?? "-"}</span>
                );
            },
        },
        {
            headerName: "Regime",
            width: "180px",
            // cellStyle: {
            //     display: "flex",
            //     alignItems: "center",
            //     whiteSpace: "normal",
            //     lineHeight: "1.5",
            // },
            // autoHeight: true,
            cellRenderer: (rowData) => {
                return (
                    <span>
                        {rowData.data.regimeType ?? "-"}
                    </span>
                );
            },
        },
        {
            headerName: "TDS Amount",
            field: "shiftStartTime",
            width: "140px",
            cellRenderer: (rowData) => {
                return (
                    <span>
                        {rowData.data.tdsAmount ? rowData.data.tdsAmount : "-"}
                    </span>
                );
            },
        },
        {
            headerName: "Deductions",
            field: "checkOutTime",
            width: "130px",
            cellRenderer: (rowData) => {
                return (
                    <span>
                        {rowData.data.deductions ?? "-"}
                    </span>
                );
            },
        },
        {
            headerName: "Compliance",
            width: "180px",
            cellStyle: {
                display: "flex",
                alignItems: "center",
                whiteSpace: "normal",
                lineHeight: "1.2",
            },
            autoHeight: true,
            cellRenderer: (rowData) => {
                return (
                    <span className={rowData.data.tdsComplaintStatus == "compliant" ? "badge-green" : ""}>
                        {getCapitalizeWord(rowData.data.tdsComplaintStatus)
                            ?? "-"}
                    </span>
                );
            },
        },
        {
            headerName: "Action",
            width: "200px",
            pinned: "right",
            cellRenderer: (rowData) => {
                return (
                    <div className="d-flex align-items-center gap-3 mt-2">
                        <EyeIcon onClick={() => navigateToUserInfo(rowData.data.staffId)} class_name={"cursor-pointer text-purple"} />
                        <Download class_name={"cursor-pointer "} />
                    </div>
                );
            },
        },
    ];
    const paginationPageSize = 10; const paginationPageSizeSelector = [10, 20, 50, 100];
    // ---------------------------------------------------------------------------------
    const handleInputChange = ({ target: { name, value } }) => {
        setState((pre) => ({
            ...pre,
            [name]: value
        }))
    }

    const setSelectedYear = (value) => {
        setState((pre) => ({
            ...pre,
            financialYear: value
        }))
    }

    const clearAllFilter = () => {
        setState((pre) => ({
            ...pre,
            financialYear: currentFynencialYear(),
            departmentId: "",
            regimeType: "",
            branchId: "",
        }))
    }

    const getAllTdsData = useCallback(() => {
        const formData = {
            path: getTDSDashboardDataPath,
            data: {
                userId: user.user_id
            }
        }
        dispatch(getTdsAllData(formData))
    }, [])
    // Employee payroll list
    const getTdsEmpPayrollData = useCallback(() => {
        const formData = {
            path: getEmployeePayrollRecordsPath,
            data: {
                userId: user.user_id
            }
        }
        dispatch(getTdsEmpListData(formData))
    }, [])

    useEffect(() => {
        if (tdsStore.tdsAllData === null) {
            getAllTdsData()
        } else {
            setTdsAllRecord(tdsStore.tdsAllData)
            if (tdsStore.tdsEmpListData === null) {
                getTdsEmpPayrollData()
            } else {
                setTdsEmpList(tdsStore.tdsEmpListData)
            }
        }
    }, [])

    useEffect(() => {
        if (tdsStore.tdsAllSuccess) {
            setTdsAllRecord(tdsStore.tdsAllData)
            getTdsEmpPayrollData()
            dispatch(initAllTds())
        }

        if (tdsStore.tdsEmpListSuccess) {
            setTdsEmpList(tdsStore.tdsEmpListData)
            dispatch(initTdsEmpList())
        }
    }, [tdsStore])


    return (
        <div onClick={isOpen}>
            <div className="d-flex align-items-center justify-content-between gap-2 mb-4 top-header-db " style={{ marginTop: "-20px" }}>
                <div className="d-flex align-items-center gap-3">
                    <div className="d-flex align-items-center gap-1">
                        <span className="color-white font-weight-200 font-14">Financial Year:  </span>
                        <FinancialYear selectedYear={state.financialYear} setSelectedYear={setSelectedYear} />
                    </div>

                    <div className="d-flex align-items-center gap-1">
                        <span className="color-white font-weight-200 font-14">Department: </span>
                        <DepartmentList name={"departmentId"} value={state.departmentId} onChange={handleInputChange} />
                    </div>

                    <div className="d-flex align-items-center gap-1">
                        <span className="color-white font-weight-200 font-14">Regime Type: </span>
                        <RegimetList name="regimeType" value={state.regimeType} onChange={handleInputChange} />
                    </div>

                    <div className="d-flex align-items-center gap-1">
                        <span className="color-white font-weight-200 font-14">Location: </span>

                        <BranchList name={"branchId"} value={state.branchId} onChange={handleInputChange} />
                    </div>
                </div>

                <div className="d-flex align-items-center gap-3">
                    <button style={{ height: "35px" }} className="border-radius-8px d-flex align-items-center gap-2 universal-btn no-wrap-text"><Filter /> Apply Filters</button>
                    {
                        state.financialYear != currentFynencialYear() || state.departmentId != "" || state.regimeType != "" || state.branchId != "" ? <button style={{ height: "35px" }} className="border-radius-8px d-flex align-items-center gap-2 universal-sec-btn" onClick={clearAllFilter}><Cross /> Clear</button> : null
                    }
                </div>
            </div>
            {/* Section 1 ends --------------------------- */}
            <div className="stats-wrapper">
                <div className="d-flex align-items-center justify-content-between gap-2">
                    {/* Total Submitted */}

                    <div className="stat-box box-1">
                        <FaFileAlt className="stat-icon text-purple" />
                        <h2 className="font-weight-200 text-purple">{tdsAllRecord.totalSubmitted ?? 0}</h2>
                        <p className="stat-title">Total 12BB Submitted</p>
                        <p className="stat-sub green-text font-weight-200"><ArrowUpLong /> +12% vs last month</p>
                    </div>

                    {/* Pending Verifications */}

                    <div className="stat-box box-2">
                        <FaClock className="stat-icon yellow-text" />
                        <h2 className="font-weight-200 yellow-text">{tdsAllRecord.submissionBreakdown?.pending?.count ?? 0}</h2>
                        <p className="stat-title">{tdsAllRecord.submissionBreakdown?.pending?.label ?? "-"}</p>
                        <p className="stat-sub text-red"><TriangleExclamation /> {tdsAllRecord.submissionBreakdown?.pending?.percentage ?? "0"} high priority</p>
                    </div>

                    {/* Approved */}

                    <div className="stat-box box-3">
                        <FaCheckCircle className="stat-icon green-text" />
                        <h2 className="font-weight-200 green-text">{tdsAllRecord.submissionBreakdown?.approved?.count ?? 0}</h2>
                        <p className="stat-title">{tdsAllRecord.submissionBreakdown?.approved?.label ?? 0}</p>
                        <p className="stat-sub green-text"><ArrowUpLong />  {tdsAllRecord.submissionBreakdown?.approved?.percentage ?? 0}% approval rate</p>
                    </div>

                    {/* Rejected */}

                    <div className="stat-box box-4">
                        <FaTimesCircle className="stat-icon text-red" />
                        <h2 className="font-weight-200 text-red">{tdsAllRecord.submissionBreakdown?.rejected?.count ?? 0}</h2>
                        <p className="stat-title">{tdsAllRecord.submissionBreakdown?.rejected?.label ?? 0}</p>
                        <p className="stat-sub text-gray">{tdsAllRecord.submissionBreakdown?.rejected?.percentage ?? 0}% rejection rate</p>
                    </div>

                    {/* Avg Processing Time */}

                    <div className="stat-box box-5">
                        <FaStopwatch className="stat-icon text-info" />
                        <h2 className="font-weight-200 text-info">2.4</h2>
                        <p className="stat-title">Avg Processing Time</p>
                        <p className="stat-sub blue-text">Days per submission</p>
                    </div>

                </div>
            </div>
            {/* Section 2 ends --------------------------- */}
            <Row>
                <Col sm="8">
                    <div className="setting-border height-auto mt-4 p-4">
                        <div className="d-flex align-items-center justify-content-between gap-2 mb-4">
                            <h3 className="text-purple font-weight-200">Slab-wise Tax Distribution</h3>
                            <div className="d-flex align-items-center gap-2">
                                <button className={`border-radius-8px ${regimeType == "old" ? "universal-btn" : "universal-sec-btn"}`} onClick={() => setRegimeType("old")}>Old Regime</button>
                                <button className={`border-radius-8px ${regimeType == "new" ? "universal-btn" : "universal-sec-btn"}`} onClick={() => setRegimeType("new")}>New Regime</button>
                            </div>
                        </div>

                        <BarChart regimeType={regimeType} />
                    </div>
                </Col>

                <Col sm="4">
                    <div className="setting-border height-auto mt-4 ">
                        <div className="d-flex align-items-center justify-content-between gap-2 p-4">
                            <h3 className="text-purple font-weight-200">Deduction Breakdown</h3>
                            <CircleInfo class_name={"color-gray"} />
                        </div>

                        <DeductionBreakDown />
                    </div>
                </Col>
            </Row>
            {/* Section 3 ends --------------------------- */}
            <Row>
                <Col sm="6">
                    <div className="setting-border height-auto p-4  mt-4">
                        <div className="d-flex align-items-center justify-content-between gap-2">
                            <h3 className="text-purple font-weight-200">Rent {` > `} ₹1L Compliance</h3>
                            <span className="color-gray font-weight-200">PAN Status</span>
                        </div>

                        <Row className="mb-4">
                            <Col sm="6" className="mt-4">
                                <div className="setting-border height-auto d-flex flex-column align-items-center gap-2 py-3">
                                    <h3 className="font-weight-200 green-text">{tdsAllRecord.panNumberStatus?.present?.percentage ?? 0}%</h3>
                                    <h5 className="font-weight-200 color-gray font-14">{tdsAllRecord.panNumberStatus?.present?.label ?? 0}</h5>
                                    <h5 className="font-weight-200 font-12 green-text">{tdsAllRecord.panNumberStatus?.present?.count ?? 0} Employees</h5>
                                </div>
                            </Col>

                            <Col sm="6" className="mt-4">
                                <div className="setting-border height-auto d-flex flex-column align-items-center gap-2 py-3">
                                    <h3 className="font-weight-200 text-red">{tdsAllRecord.panNumberStatus?.missing?.percentage ?? 0}%</h3>
                                    <h5 className="font-weight-200 color-gray font-14">{tdsAllRecord.panNumberStatus?.missing?.label ?? 0}</h5>
                                    <h5 className="font-weight-200 font-12 text-red">{tdsAllRecord.panNumberStatus?.missing?.count ?? 0} Employees</h5>
                                </div>
                            </Col>
                        </Row>
                        <ProgressBar now={80} className="my-gradient-bar" />
                        <div className="d-flex align-items-center justify-content-between gap-2 mt-2">
                            <span className="color-gray">Compliant</span>
                            <span className="color-gray">Non-Compliant</span>
                        </div>
                    </div>

                </Col>

                <Col sm="6">
                    <div className="setting-border height-auto p-4  mt-4">
                        <div className="d-flex align-items-center justify-content-between gap-2">
                            <h3 className="text-purple font-weight-200">Processing Time Trends</h3>
                            <span className="color-gray font-weight-200">Last 6 months</span>
                        </div>
                        <TdsLineChart
                            values={[2, 2.5, 3, 3.5]}
                            labels={["Aug", "Sep", "Oct", "Nov", "Dec", "Jan"]}
                            label=""
                            pointStyle="circle"
                            legendPosition="bottom"
                        />
                    </div>
                </Col>
            </Row>
            {/* Section 4 ends --------------------------- */}
            <div className="setting-border height-auto mt-4 mb-4 p-4">
                <div className="d-flex align-items-center justify-content-between gap-2">
                    <div>
                        <h3 className="text-purple font-weight-200 mb-1">
                            Export Reports
                        </h3>
                        <h5 className="color-gray font-weight-200">Download comprehensive reports in your preferred format</h5>
                    </div>
                    <div className="d-flex align-items-center gap-2" style={{ position: "relative", top: "10px" }}>
                        <button className="d-flex align-items-center justify-content-center gap-2 mb-4 universal-btn-red border-radius-8px"> <FilePdf /> Export PDF</button>
                        <button className="d-flex align-items-center justify-content-center gap-2 mb-4 universal-btn-green border-radius-8px"> <FileExcel /> Export XLSX</button>
                        <button className="d-flex align-items-center justify-content-center gap-2 mb-4 universal-btn-info border-radius-8px"> <FileCsv /> Export CSV</button>
                        <button className="d-flex align-items-center justify-content-center gap-2 mb-4 universal-btn border-radius-8px"> <Download /> Bulk Export</button>
                    </div>
                </div>
            </div>
            {/* Section 5 ends --------------------------- */}

            {/* <div className="d-flex align-items-center gap-2 mb-3">
                <span className="color-white font-weight-200">Active Filters:</span>
                <span className="badge-purple">FY 2023-24 <Cross /> </span>
                <span className="badge-skyblue">Engineering <Cross /> </span>
                <span className="badge-yellow">Pending Review <Cross /> </span>
                <span className="color-white font-weight-200"><Plus /> Add Filter</span>
            </div> */}

            <Widgets
                icon={<span className="color-white font-weight-200">Employee Details</span>}
                button={<div className="d-flex align-items-center gap-3">
                    <div style={{ position: "relative" }}>
                        <Search class_name={"search-absolute"} />
                        <input placeholder="Search Employees..." className="universal-input padding-left-35-px on-focus-outline-none" style={{ width: "300px" }} />
                    </div>
                    <Form.Select className="universal-input on-focus-outline-none" style={{ width: "300px" }}>
                        <option>Sort by name</option>
                    </Form.Select>
                </div>}
                body={<>
                    <div
                        className="ag-theme-quartz custom-grid mt-2"
                        style={{ height: "calc(100vh - 353px)", width: "100%" }}

                    >
                        {/* {dailyAttendanceState.dailyAttGetLoading ? (
                            <TableSkeleton />
                        ) : ( */}
                        <AgGridReact
                            rowData={Array.isArray(tdsEmpList) ? tdsEmpList : []}
                            columnDefs={columnDefs}
                            pagination={true}
                            paginationPageSize={paginationPageSize}
                            paginationPageSizeSelector={paginationPageSizeSelector}
                            onGridReady={onGridReady}
                        />
                        {/* )} */}
                    </div>
                    <div className="d-flex align-items-center justify-content-between custom-pagination">
                        {gridApi && <CustomPagination gridApi={gridApi} />}
                    </div>
                </>}
            />
        </div>
    );
};

export default Dashboard;
