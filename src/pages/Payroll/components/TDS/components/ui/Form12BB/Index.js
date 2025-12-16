import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ArrowRotateRight, ArrowUpLong, Check, Clock, Cross, Download, EyeIcon, FileLines, Filter, Pause, PencilLine, Percent, RupeeSign, Search } from '../../../../../../../components/icons/Icons'
import { Col, Form, Row } from 'react-bootstrap'
import { AgGridReact } from "ag-grid-react";
import { Link, useNavigate } from 'react-router-dom';
import Widgets from "../../../../../../../components/Widgets/index"

import {
    getInitials,
    getInitialColor,
    currentFynencialYear,
    useSelect
} from "../../../../../../../services/commonServices";
import CustomPagination from "../../../../../../../components/CustomPagination";
import TdsDialoge from '../../../../../../../components/Dialog/tdsDialoge';
import { DepartmentList, RegimetList, FinancialYear, AllStatusList, BranchList, PageList } from "../../../../../../../components/FormElements/index.js";
import { useDispatch } from 'react-redux';
import { getEmployeePayrollRecordsPath, getTDSDashboardDataPath } from '../../../../../../../services/config.js';
import { getTdsAllData, getTdsEmpListData, initAllTds, initTdsEmpList } from '../../../../../../../redux/slices/tdsSlice.js';


const paginationPageSize = 10;
const paginationPageSizeSelector = [10, 20, 50, 100];

const Index = () => {
    useEffect(() => {
        localStorage.removeItem("tdsUser")
    }, [])
    const user = JSON.parse(localStorage.getItem("user_data")) || {}
    const navigate = useNavigate()

    const dispatch = useDispatch()
    const tdsStore = useSelect("tds")

    const [tdsAllRecord, setTdsAllRecord] = useState({})
    const [tdsEmpList, setTdsEmpList] = useState([])

    const [selectedRowsData, setSelectedRowsData] = useState([]);
    const [years, setYears] = useState([]);
    const [open, setOpen] = useState(false);
    const rootRef = useRef(null);
    const gridRef = useRef(null);

    const [gridApi, setGridApi] = useState(null);

    const [isApproved, setIsApproved] = useState(false)
    const [isRequestEdit, setIsRequestEdit] = useState(false)
    const [isHold, setIsHold] = useState(false)
    const [isRejected, setIsRejected] = useState(false)
    const [quickPresets, setQuickPresets] = useState("3 weeks")

    const [staffId, setStaffId] = useState(null);
    const [state, setState] = useState({
        financialYear: "",
        departmentId: "",
        regimeType: "",
        branchId: "",
        status: "",
        submissinFromDate: "",
        submissinToDate: "",
    })

    const onGridReady = (params) => {
        setGridApi(params.api);
    };

    // close on outside click or ESC
    useEffect(() => {
        const onDocClick = (e) => {
            if (!rootRef.current) return;
            if (!rootRef.current.contains(e.target)) {
                setOpen(false);
            }
        };
        const onEsc = (e) => {
            if (e.key === "Escape") setOpen(false);
        };

        if (open) {
            document.addEventListener("mousedown", onDocClick);
            document.addEventListener("touchstart", onDocClick);
            document.addEventListener("keydown", onEsc);
        } else {
            document.removeEventListener("mousedown", onDocClick);
            document.removeEventListener("touchstart", onDocClick);
            document.removeEventListener("keydown", onEsc);
        }

        // cleanup on unmount
        return () => {
            document.removeEventListener("mousedown", onDocClick);
            document.removeEventListener("touchstart", onDocClick);
            document.removeEventListener("keydown", onEsc);
        };
    }, [open]);

    // Function to track selected rows on change
    const onSelectionChanged = useCallback(() => {
        const selectedNodes = gridRef.current.api.getSelectedNodes();
        const selectedData = selectedNodes.map((node) => node.data);
        setSelectedRowsData(selectedData);
    }, []);

    const navigateToReviewQue = (data) => {
        localStorage.setItem("tdsUser", JSON.stringify(data))
        navigate("/payroll#tds#review")
    }

    const columnDefs = useMemo(
        () => [
            {
                headerName: "",
                field: "checkbox",
                checkboxSelection: true,
                headerCheckboxSelection: true,
                headerCheckboxSelectionFilteredOnly: false,
                width: 50,
                pinned: "left",
                suppressMenu: true,
                suppressSorting: true,
            },
            {
                headerName: "Employee ID",
                width: "120px",
                pinned: "left",
                suppressRowClickSelection: true,
                cellRenderer: (rowData) => {
                    return <span>{rowData.data.employeeId}</span>;
                },
            },
            {
                headerName: "Staff Name",
                cellRenderer: (rowData) => {
                    return (
                        <>
                            <div
                                style={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: "10px",
                                    cursor: "pointer",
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
                                        backgroundColor: getInitialColor(rowData.data.employeeName),
                                        color: "white",
                                        fontWeight: "bold",
                                        fontSize: "12px",
                                    }}
                                >
                                    {getInitials(rowData.data.employeeName)}
                                </div>

                                <div
                                    style={{ display: "flex", flexDirection: "column", alignItems: "start", gap: "0px", justifyContent: "center" }}
                                >
                                    <p style={{ position: "relative", top: "10px", fontWeight: "400" }} className="link-hover">{rowData.data.employeeName ?? "-"}</p>
                                    <p style={{ position: "relative", top: "-10px", }} className="color-gray font-weight-200">{rowData.data.jobTitle ?? "-"}</p>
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
                headerName: "PAN",
                width: "120px",
                suppressRowClickSelection: true,
                cellRenderer: (rowData) => {
                    return <span>{rowData.data.panNumber ?? "-"}</span>;
                },
            },
            {
                headerName: "FY",
                width: "120px",
                suppressRowClickSelection: true,
                cellRenderer: (rowData) => {
                    return <span>{rowData.data.fy ?? "-"}</span>;
                },
            },
            {
                headerName: "Status",
                width: "120px",
                suppressRowClickSelection: true,
                cellRenderer: (rowData) => {
                    return <span>{rowData.data.status}</span>;
                },
            },
            {
                headerName: "Declared Deductions",
                width: "120px",
                suppressRowClickSelection: true,
                cellRenderer: (rowData) => {
                    return <span>{rowData.data.deductions}</span>;
                },
            },
            {
                headerName: "Taxable Income",
                width: "120px",
                suppressRowClickSelection: true,
                cellRenderer: (rowData) => {
                    return <span>{rowData.data.taxableIncome}</span>;
                },
            },
            {
                headerName: "TDS/mont",
                width: "120px",
                suppressRowClickSelection: true,
                cellRenderer: (rowData) => {
                    return <span>{rowData.data.tdsPerMonth}</span>;
                },
            },
            {
                headerName: "Proof Status",
                width: "120px",
                suppressRowClickSelection: true,
                cellRenderer: (rowData) => {
                    return <span>{rowData.data.proofStatus ?? "-"}</span>;
                },
            },
            {
                headerName: "Last Action",
                width: "180px",
                suppressRowClickSelection: true,
                cellRenderer: (rowData) => {
                    return <span>{rowData.data.lastAction ?? "-"}</span>;
                },
            },
            {
                headerName: "Actions",
                pinned: "right",
                width: "480px",
                cellRenderer: (rowData) => {
                    return (
                        <div
                            className='d-flex align-items-center gap-2'
                            style={
                                {
                                    overflow: "scroll"
                                }
                            }
                        >
                            <span style={{ padding: "5px", fontSize: "16px" }} className='purple-icon-container cursor-pointer' onClick={() => navigateToReviewQue(rowData.data)}> <EyeIcon class_name={""} /> </span>
                            <span style={{ padding: "5px", fontSize: "16px" }} className='green-icon-container cursor-pointer' onClick={() => { setStaffId(rowData.data.staffId); setIsApproved(true) }}> <Check class_name={""} /> </span>
                            <span style={{ padding: "5px", fontSize: "16px" }} className='yellow-icon-container cursor-pointer' onClick={() => { setStaffId(rowData.data.staffId); setIsRequestEdit(true) }}> <PencilLine class_name={""} /> </span>
                            <span style={{ padding: "5px", fontSize: "16px" }} className='orange-icon-container cursor-pointer' onClick={() => { setStaffId(rowData.data.staffId); setIsHold(true) }}> <Pause class_name={""} /> </span>
                            <span style={{ padding: "5px", fontSize: "16px" }} className='red-icon-container cursor-pointer' onClick={() => { setStaffId(rowData.data.staffId); setIsRejected(true) }}> <Cross class_name={""} /> </span>
                            <span style={{ padding: "5px", fontSize: "16px" }} className='blue-icon-container cursor-pointer'> <Download class_name={""} /> </span>
                            {/* <span style={{ padding: "5px", fontSize: "16px" }} className='gray-icon-container cursor-pointer'> <Upload class_name={""} /> </span> */}
                            <span style={{ padding: "5px", fontSize: "16px" }} className='blue-icon-container cursor-pointer'> <ArrowRotateRight class_name={""} /> </span>
                            {/* <span style={{ padding: "5px", fontSize: "16px" }} className='blue-icon-container cursor-pointer'> <CircleInfo class_name={""} /> </span> */}
                            {/* <span style={{ padding: "5px", fontSize: "16px" }} className='blue-icon-container cursor-pointer'> <Play class_name={""} /> </span> */}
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
    const closeApproveDialog = () => {
        setIsApproved(false)
    }
    const submitApproveForm = () => { }
    // --------------------------------
    const closeRequestEditDialog = () => {
        setIsRequestEdit(false)
    }
    const submitRequestEditForm = () => { }
    // --------------------------------
    const closeHoldDialog = () => {
        setIsHold(false)
    }
    const submitHoldForm = () => { }
    // --------------------------------
    const closeRejectDialog = () => {
        setIsRejected(false)
    }
    const submitRejectForm = () => { }
    // ---------------------------------------------------------------------------------
    const handleInputChange = ({ target: { name, value } }) => {
        setState((pre) => ({
            ...pre,
            [name]: value
        }))
    }

    const handleQuickPresets = (value) => {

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
            status: "",
            submissinFromDate: "",
            submissinToDate: "",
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
                if (tdsStore.tdsEmpListData) {
                    setStaffId(tdsStore.tdsEmpListData[0].staffId)
                }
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
            if (tdsStore.tdsEmpListData) {
                setStaffId(tdsStore.tdsEmpListData[0].staffId)
            }
            dispatch(initTdsEmpList())
        }
    }, [tdsStore])


    return (
        <div className=''>

            <div>
                <h3 className='color-white font-weight-200 mb-2'>TDS Form 12BB Approvals</h3>
                <h4 className='color-gray font-14 font-weight-200'>Review and approve employee tax declaration submissions for FY 2024-25</h4>
            </div>

            <div className='d-flex align-items-center justify-content-center gap-5 mt-4 mb-4'>

                <div className='form12bb-card setting-border height-auto'>
                    <h4 className='color-gray font-weight-200 font-14'>Total Submitted</h4>
                    <div className='d-flex align-items-center justify-content-between gap-2'>
                        <h3 className='color-white font-20 font-weight-200'>{tdsAllRecord.totalSubmitted ?? 0}</h3>
                        <span className='blue-icon-container'><FileLines /> </span>
                    </div>

                    <div className='d-flex align-items-center gap-2 green-text font-weight-200 font-12'>
                        <ArrowUpLong />   +12% from last month
                    </div>

                </div>

                <div className='form12bb-card setting-border height-auto'>
                    <h4 className='color-gray font-weight-200 font-14'>{tdsAllRecord.submissionBreakdown?.pending?.label ?? 0}</h4>
                    <div className='d-flex align-items-center justify-content-between gap-2'>
                        <h3 className='color-white font-20 font-weight-200'>{tdsAllRecord.submissionBreakdown?.pending?.count ?? 0}</h3>
                        <span className='yellow-icon-container'><FileLines /> </span>
                    </div>

                    <div className='d-flex align-items-center gap-2 yellow-text font-weight-200 font-12'>
                        <ArrowUpLong />   +{tdsAllRecord.submissionBreakdown?.pending?.percentage ?? 0}% from last month
                    </div>

                </div>

                <div className='form12bb-card setting-border height-auto'>
                    <h4 className='color-gray font-weight-200 font-14'>{tdsAllRecord.submissionBreakdown?.approved?.label ?? 0}</h4>
                    <div className='d-flex align-items-center justify-content-between gap-2'>
                        <h3 className='color-white font-20 font-weight-200'>{tdsAllRecord.submissionBreakdown?.approved?.count ?? 0}</h3>
                        <span className='purple-icon-container'><FileLines /> </span>
                    </div>

                    <div className='d-flex align-items-center gap-2 text-purple font-weight-200 font-12'>
                        <ArrowUpLong />   +{tdsAllRecord.submissionBreakdown?.approved?.percentage ?? 0}% from last month
                    </div>

                </div>

                <div className='form12bb-card setting-border height-auto'>
                    <h4 className='color-gray font-weight-200 font-14'>{tdsAllRecord.submissionBreakdown?.rejected?.label ?? 0}</h4>
                    <div className='d-flex align-items-center justify-content-between gap-2'>
                        <h3 className='color-white font-20 font-weight-200'>{tdsAllRecord.submissionBreakdown?.rejected?.count ?? 0}</h3>
                        <span className='red-icon-container'><FileLines /> </span>
                    </div>

                    <div className='d-flex align-items-center gap-2 text-red font-weight-200 font-12'>
                        <ArrowUpLong />   +{tdsAllRecord.submissionBreakdown?.rejected?.percentage ?? 0}% from last month
                    </div>

                </div>

                <div className='form12bb-card setting-border height-auto'>
                    <h4 className='color-gray font-weight-200 font-14'>On Hold </h4>
                    <div className='d-flex align-items-center justify-content-between gap-2'>
                        <h3 className='color-white font-20 font-weight-200'>4</h3>
                        <span className='orange-icon-container'><FileLines /> </span>
                    </div>

                    <div className='d-flex align-items-center gap-2 text-orange font-weight-200 font-12'>
                        <ArrowUpLong />   +12% from last month
                    </div>
                </div>
            </div>

            <div className='setting-border height-auto mb-4 p-4'>
                <div className='d-flex align-items-center gap-3 mb-4'>
                    <div className='relative'>
                        <Search class_name={"search-icon-absolute color-gray"} />
                        <Form.Control placeholder='Search by Name, ID, or PAN...' className='universal-input padding-left-30 border-radius-8px' style={{ width: "300px" }} />
                    </div>

                    <AllStatusList name="status" value={state.status} onChange={handleInputChange} />

                    <FinancialYear selectedYear={state.financialYear} setSelectedYear={setSelectedYear} />

                    <DepartmentList name={"departmentId"} value={state.departmentId} onChange={handleInputChange} />

                    <BranchList name="branchId" value={state.branchId} onChange={handleInputChange} />

                    <RegimetList name="regimeType" value={state.regimeType} onChange={handleInputChange} />
                </div>
                {/* -------------------------------------------------------------------------------------------------------- */}
                <div className='d-flex align-items-center justify-content-between gap-3'>
                    <div className='d-flex align-items-center gap-3'>
                        <span className='color-gray font-weight-200'>Submission Date: </span>
                        <Form.Control name='submissinFromDate' type='date' value={state.submissinFromDate} onChange={handleInputChange} className='universal-input border-radius-8px' style={{ width: "150px" }} />
                        <span className='color-gray font-weight-200'>to</span>
                        <Form.Control type='date' name='submissinToDate' value={state.submissinToDate} onChange={handleInputChange} className='universal-input border-radius-8px' style={{ width: "150px" }} />
                        <button className='universal-btn border-radius-8px d-flex align-items-center justify-content-center gap-2' style={{ height: "38px" }}> <Filter /> Apply Filter </button>

                        {
                            state.submissinFromDate != "" || state.submissinToDate != "" || state.financialYear != currentFynencialYear() || state.departmentId != "" || state.regimeType != "" || state.status != "" || state.branchId != "" ? <button style={{ height: "35px" }} className="border-radius-8px d-flex align-items-center gap-2 universal-sec-btn" onClick={clearAllFilter}><Cross /> Clear</button> : null
                        }
                        {/* <button className='universal-sec-btn border-radius-8px d-flex align-items-center justify-content-center gap-2' style={{ height: "38px" }}> <Cross /> Clear </button> */}
                    </div>

                    <div className='d-flex align-items-center gap-2'>
                        <span className='color-gray'>Show: </span>
                        <PageList />
                    </div>
                </div>

            </div>

            <div className='setting-border height-auto d-flex align-items-center justify-content-between gap-2 mb-4 p-4'>
                <div className='d-flex align-items-center gap-2'>
                    <input type="checkbox" /> <span className='color-white font-weight-200 font-14'>Select All (247 items)</span> <span className='color-white font-weight-200 font-14'>|</span> <span className='text-purple'>0 selected</span>
                </div>
                <div className='d-flex align-items-center gap-2'>
                    <button className='d-flex align-items-center justify-content-center gap-2 universal-btn' onClick={() => setIsApproved(true)}><Check /> Approve Selected</button>
                    <button className='d-flex align-items-center justify-content-center gap-2 universal-btn-yellow' onClick={() => setIsRequestEdit(true)}><PencilLine /> Request Edit</button>
                    <button className='d-flex align-items-center justify-content-center gap-2 universal-btn-orange' onClick={() => setIsHold(true)}><Pause /> Put On Hold</button>
                    <button className='d-flex align-items-center justify-content-center gap-2 universal-btn-red' onClick={() => setIsRejected(true)}><Cross /> Reject</button>
                    <button className='d-flex align-items-center justify-content-center gap-2 universal-sec-btn'><Download /> Export</button>
                </div>
            </div>

            <Widgets
                body={
                    <>
                        <div
                            className="ag-theme-quartz custom-grid mt-2"
                            style={{ height: "calc(100vh - 280px)", width: "100%" }}
                        >
                            <AgGridReact
                                rowHeight={50}
                                rowData={Array.isArray(tdsEmpList) ? tdsEmpList : []}
                                columnDefs={columnDefs}
                                pagination={true}
                                paginationPageSize={paginationPageSize}
                                paginationPageSizeSelector={paginationPageSizeSelector}
                                suppressRowClickSelection={true}
                                onGridReady={onGridReady}
                                ref={gridRef}
                                rowSelection="multiple"
                                onSelectionChanged={onSelectionChanged}
                            />
                        </div>
                        <div className="d-flex align-items-center justify-content-between custom-pagination">
                            {gridApi && <CustomPagination gridApi={gridApi} />}
                        </div>
                    </>
                }
            />

            <div className='setting-border height-auto p-4 mt-4 mb-4'>
                <h3 className='color-white font-weight-200'>TDS Compliance Analytics</h3>

                <Row>
                    <Col sm="3">
                        <div className='d-flex flex-column align-items-center gap-2 mt-4'>
                            <span className='purple-icon-container-round'> <Percent /> </span>
                            <h3 className='font-weight-200 color-white'> 87.5%</h3>
                            <span className='color-gray font-weight-200 font-14'>Compliance Rate</span>
                        </div>
                    </Col>

                    <Col sm="3">
                        <div className='d-flex flex-column align-items-center gap-2 mt-4'>
                            <span className='green-icon-container-round'> <Clock /> </span>
                            <h3 className='font-weight-200 color-white'>2.3 days</h3>
                            <span className='color-gray font-weight-200 font-14'>Avg Review Time</span>
                        </div>
                    </Col>

                    <Col sm="3">
                        <div className='d-flex flex-column align-items-center gap-2 mt-4'>
                            <span className='blue-icon-container-round'> <RupeeSign /> </span>
                            <h3 className='font-weight-200 color-white'>₹45.2L</h3>
                            <span className='color-gray font-weight-200 font-14'>Total Deductions</span>
                        </div>
                    </Col>

                    <Col sm="3">
                        <div className='d-flex flex-column align-items-center gap-2 mt-4'>
                            <span className='yellow-icon-container-round'> <FileLines /> </span>
                            <h3 className='font-weight-200 color-white'>92%</h3>
                            <span className='color-gray font-weight-200 font-14'>Documentation Rate</span>
                        </div>
                    </Col>
                </Row>
            </div>

            <Widgets
                body={
                    <div style={{ marginTop: "-20px" }}>
                        <div className='d-flex align-items-center justify-content-between gap-2'>
                            <h3 className='font-weight-200 color-white'>Recent Activity</h3>
                            <Link className='text-purple' style={{ textDecoration: "none" }}>View All</Link>
                        </div>
                        <div className='setting-border height-auto px-4 py-2 mt-4'>
                            <div className='d-flex align-items-center gap-2'>
                                <div className='green-icon-container-round font-14' style={{ padding: "10px" }}>
                                    <Check />
                                </div>
                                <div>
                                    <h5 className='color-white font-weight-200'>Priya Sharma's TDS form approved</h5>
                                    <span className='color-gray font-weight-200 font-12'>Approved by Sarah Johnson • 1 hour ago</span>
                                </div>
                            </div>
                        </div>

                        <div className='setting-border height-auto px-4 py-2 mt-4'>
                            <div className='d-flex align-items-center gap-2'>
                                <div className='yellow-icon-container-round font-14' style={{ padding: "10px" }}>
                                    <Clock />
                                </div>
                                <div>
                                    <h5 className='color-white font-weight-200'>Priya Sharma's TDS form approved</h5>
                                    <span className='color-gray font-weight-200 font-12'>Approved by Sarah Johnson • 1 hour ago</span>
                                </div>
                            </div>
                        </div>

                        <div className='setting-border height-auto px-4 py-2 mt-4'>
                            <div className='d-flex align-items-center gap-2'>
                                <div className='red-icon-container-round font-14' style={{ padding: "10px" }}>
                                    <Cross />
                                </div>
                                <div>
                                    <h5 className='color-white font-weight-200'>Priya Sharma's TDS form approved</h5>
                                    <span className='color-gray font-weight-200 font-12'>Approved by Sarah Johnson • 1 hour ago</span>
                                </div>
                            </div>
                        </div>
                    </div>
                }
            />

            {
                staffId != null ? <TdsDialoge
                    staffId={staffId}
                    isApproved={isApproved}
                    closeApproveDialog={closeApproveDialog}
                    isRequestEdit={isRequestEdit}
                    closeRequestEditDialog={closeRequestEditDialog}
                    submitRequestEditForm={submitRequestEditForm}
                    quickPresets={quickPresets}
                    setQuickPresets={setQuickPresets}
                    isHold={isHold}
                    closeHoldDialog={closeHoldDialog}
                    submitHoldForm={submitHoldForm}
                    isRejected={isRejected}
                    closeRejectDialog={closeRejectDialog}
                    submitRejectForm={submitRejectForm}
                /> : null
            }
        </div>
    )
}

export default Index
