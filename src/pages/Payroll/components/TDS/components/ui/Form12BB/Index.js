import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ArrowRotateRight, ArrowUpLong, Check, Clock, Cross, Download, EyeIcon, FileLines, Filter, Pause, PencilLine, Percent, RupeeSign, Search } from '../../../../../../../components/icons/Icons'
import { Col, Form, Row } from 'react-bootstrap'
import { AgGridReact } from "ag-grid-react";
import { Link, useNavigate } from 'react-router-dom';
import Widgets from "../../../../../../../components/Widgets/index"
import { toast } from "react-toastify";


// import{}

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
import { 
    getEmployeePayrollRecordsPath, 
    getTDSDashboardPath,  // ← Correct name
    getTDSRecentActivityPath
} from '../../../../../../../services/config.js';
import { 
    getTdsAllData, 
    getTdsEmpListData, 
    initAllTds, 
    initTdsEmpList 
} from '../../../../../../../redux/slices/tdsSlice.js';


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

    const [tdsAllRecord, setTdsAllRecord] = useState({
        totalSubmitted: 0,
        submissionBreakdown: {
            pending: { count: 0, percentage: "0%", label: "Pending Verification" },
            approved: { count: 0, percentage: "0%", label: "Approved" },
            rejected: { count: 0, percentage: "0%", label: "Rejected" }
        },
        avgProcessingTime: "0",
        panNumberStatus: {
            present: { percentage: "0%", count: 0 },
            missing: { percentage: "0%", count: 0 }
        }
    })

    const [recentActivity, setRecentActivity] = useState([]);
    const [activityLoading, setActivityLoading] = useState(true);

    const [tdsEmpList, setTdsEmpList] = useState([])
    const [selectedRowsData, setSelectedRowsData] = useState([]);
    const [open, setOpen] = useState(false);
    const rootRef = useRef(null);
    const gridRef = useRef(null);
    const [gridApi, setGridApi] = useState(null);
    const [isApproved, setIsApproved] = useState(false)
    const [isRequestEdit, setIsRequestEdit] = useState(false)
    const [isHold, setIsHold] = useState(false)
    const [isRejected, setIsRejected] = useState(false)
    const [quickPresets, setQuickPresets] = useState("")
    const [staffId, setStaffId] = useState(null);
    const [loading, setLoading] = useState(true);
    const [tableLoading, setTableLoading] = useState(true);
    
    const [state, setState] = useState({
        financialYear: currentFynencialYear(),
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

        return () => {
            document.removeEventListener("mousedown", onDocClick);
            document.removeEventListener("touchstart", onDocClick);
            document.removeEventListener("keydown", onEsc);
        };
    }, [open]);

    const onSelectionChanged = useCallback(() => {
        const selectedNodes = gridRef.current?.api?.getSelectedNodes();
        const selectedData = selectedNodes?.map((node) => node.data) || [];
        setSelectedRowsData(selectedData);
    }, []);

const navigateToReviewQue = (employeeData) => {
    localStorage.setItem("tdsUser", JSON.stringify(employeeData));
    navigate("/payroll/tds/review");  // ← This is the correct path
    toast.success(`Opening review for: ${employeeData.employeeName || 'Employee'}`);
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
            cellRenderer: (params) => {
                return <span>{params.data.employeeId || "-"}</span>;
            },
        },
        {
            headerName: "Staff Name",
            cellRenderer: (params) => {
                const employeeName = params.data.employeeName || "";
                const jobTitle = params.data.jobTitle || "-";
                
                return (
                    <div style={{ display: "flex", alignItems: "center", gap: "10px", cursor: "pointer" }}>
                        <div style={{
                            width: "30px",
                            height: "30px",
                            border: "1px solid lightgray",
                            borderRadius: "50%",
                            overflow: "hidden",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            backgroundColor: getInitialColor(employeeName),
                            color: "white",
                            fontWeight: "bold",
                            fontSize: "12px",
                        }}>
                            {getInitials(employeeName)}
                        </div>
                        <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                            <p className="font-weight-400 link-hover">{employeeName || "-"}</p>
                            <p className="color-gray font-weight-200 font-12">{jobTitle}</p>
                        </div>
                    </div>
                );
            },
            pinned: "left",
            width: "250px",
        },
        {
            headerName: "PAN",
            width: "120px",
            cellRenderer: (params) => {
                return <span>{params.data.panNumber || "-"}</span>;
            },
        },
        {
            headerName: "FY",
            width: "80px",
            cellRenderer: (params) => {
                return <span>{params.data.financialYear || state.financialYear || "-"}</span>;
            },
        },
        {
            headerName: "Status",
            width: "120px",
            cellRenderer: (params) => {
                const status = params.data.status || "pending";
                return (
                    <span className={`
                        ${status === 'approved' ? 'badge-green' : ''}
                        ${status === 'pending' ? 'badge-yellow' : ''}
                        ${status === 'rejected' ? 'badge-red' : ''}
                        ${status === 'hold' ? 'badge-orange' : ''}
                    `}>
                        {status.charAt(0).toUpperCase() + status.slice(1)}
                    </span>
                );
            },
        },
        {
            headerName: "Declared Deductions",
            width: "150px",
            cellRenderer: (params) => {
                const deductions = params.data.deductions || "0";
                return <span className="font-weight-500">₹{deductions}</span>;
            },
        },
        {
            headerName: "Taxable Income",
            width: "130px",
            cellRenderer: (params) => {
                const taxableIncome = params.data.taxableIncome || "0";
                return <span className="font-weight-500">₹{taxableIncome}</span>;
            },
        },
        {
            headerName: "TDS/month",
            width: "120px",
            cellRenderer: (params) => {
                const tdsPerMonth = params.data.tdsPerMonth || "0";
                return <span className="font-weight-500">₹{tdsPerMonth}</span>;
            },
        },
        {
            headerName: "Proof Status",
            width: "120px",
            cellRenderer: (params) => {
                const proofStatus = params.data.proofStatus || "Not Uploaded";
                const statusClass = proofStatus === "Verified" ? "badge-green" : 
                                  proofStatus === "Pending" ? "badge-yellow" : "badge-gray";
                return <span className={`${statusClass} font-12`}>{proofStatus}</span>;
            },
        },
        {
            headerName: "Last Action",
            width: "150px",
            cellRenderer: (params) => {
                const lastAction = params.data.lastAction || "-";
                const lastActionDate = params.data.lastActionDate || "";
                
                if (lastAction === "-") return <span>-</span>;
                
                return (
                    <div className="d-flex flex-column">
                        <span className="font-12">{lastAction}</span>
                        {lastActionDate && <span className="color-gray font-10">{lastActionDate}</span>}
                    </div>
                );
            },
        },
        {
            headerName: "Actions",
            pinned: "right",
            width: "300px",
            cellRenderer: (params) => {
                const employeeData = params.data;
                const rowId = employeeData.id || employeeData.staffId || employeeData.employeeId;
                
                return (
                    <div className='d-flex align-items-center gap-2'>
                        <button 
                            className='purple-icon-container cursor-pointer p-2 border-0 bg-transparent'
                            onClick={() => navigateToReviewQue(employeeData)}
                            title="Quick Review"
                        >
                            <EyeIcon />
                        </button>
                        <button 
                            className='green-icon-container cursor-pointer p-2 border-0 bg-transparent'
                            onClick={() => { setStaffId(rowId); setIsApproved(true) }}
                            title="Approve"
                        >
                            <Check />
                        </button>
                        <button 
                            className='yellow-icon-container cursor-pointer p-2 border-0 bg-transparent'
                            onClick={() => { setStaffId(rowId); setIsRequestEdit(true) }}
                            title="Request Edit"
                        >
                            <PencilLine />
                        </button>
                        <button 
                            className='orange-icon-container cursor-pointer p-2 border-0 bg-transparent'
                            onClick={() => { setStaffId(rowId); setIsHold(true) }}
                            title="Put on Hold"
                        >
                            <Pause />
                        </button>
                        <button 
                            className='red-icon-container cursor-pointer p-2 border-0 bg-transparent'
                            onClick={() => { setStaffId(rowId); setIsRejected(true) }}
                            title="Reject"
                        >
                            <Cross />
                        </button>
                        <button 
                            className='blue-icon-container cursor-pointer p-2 border-0 bg-transparent'
                            title="Download"
                        >
                            <Download />
                        </button>
                        <button 
                            className='blue-icon-container cursor-pointer p-2 border-0 bg-transparent'
                            title="Refresh"
                        >
                            <ArrowRotateRight />
                        </button>
                    </div>
                );
            },
            suppressRowClickSelection: true,
            sortable: false,
            filter: false,
        },
    ],
    [state.financialYear, navigateToReviewQue] // Add dependency if needed
);

    const handleApprovalSuccess = (approvedCount = 1) => {
        setTdsAllRecord(prev => {
            const total = prev.totalSubmitted;
            const currentApproved = prev.submissionBreakdown.approved.count;
            const currentPending = prev.submissionBreakdown.pending.count;

            const newApproved = currentApproved + approvedCount;
            const newPending = Math.max(0, currentPending - approvedCount);
            const newApprovalRate = total > 0 ? Math.round((newApproved / total) * 100) : 0;
            const newPendingRate = total > 0 ? Math.round((newPending / total) * 100) : 0;

            return {
                ...prev,
                submissionBreakdown: {
                    pending: { ...prev.submissionBreakdown.pending, count: newPending, percentage: `${newPendingRate}%` },
                    approved: { ...prev.submissionBreakdown.approved, count: newApproved, percentage: `${newApprovalRate}%` },
                    rejected: prev.submissionBreakdown.rejected
                }
            };
        });

        toast.success(`${approvedCount} form${approvedCount > 1 ? 's' : ''} approved successfully!`);
    };

    const closeApproveDialog = () => setIsApproved(false);
    const submitApproveForm = () => {
        const count = selectedCount > 0 ? selectedCount : 1;
        handleApprovalSuccess(count);
        setIsApproved(false);
    };

    const closeRequestEditDialog = () => setIsRequestEdit(false);
    const submitRequestEditForm = () => {
        setIsRequestEdit(false);
        toast.info("Edit requested successfully!");
    };

    const closeHoldDialog = () => setIsHold(false);
    const submitHoldForm = () => {
        setIsHold(false);
        toast.warning("Put on hold successfully!");
    };

    const closeRejectDialog = () => setIsRejected(false);
    const submitRejectForm = () => {
        setIsRejected(false);
        toast.error("Rejected successfully!");

        setTdsAllRecord(prev => {
            const total = prev.totalSubmitted;
            const currentRejected = prev.submissionBreakdown.rejected.count || 0;
            const currentPending = prev.submissionBreakdown.pending.count;
            const newRejected = currentRejected + 1;
            const newPending = Math.max(0, currentPending - 1);
            const newRejectionRate = total > 0 ? Math.round((newRejected / total) * 100) : 0;

            return {
                ...prev,
                submissionBreakdown: {
                    ...prev.submissionBreakdown,
                    pending: { ...prev.submissionBreakdown.pending, count: newPending },
                    rejected: { ...prev.submissionBreakdown.rejected, count: newRejected, percentage: `${newRejectionRate}%` }
                }
            };
        });
    };

    const handleInputChange = ({ target: { name, value } }) => {
        setState((pre) => ({
            ...pre,
            [name]: value
        }));
    };

    const setSelectedYear = (value) => {
        setState((pre) => ({
            ...pre,
            financialYear: value
        }));
    };

    const clearAllFilter = () => {
        setState({
            financialYear: currentFynencialYear(),
            departmentId: "",
            regimeType: "",
            branchId: "",
            status: "",
            submissinFromDate: "",
            submissinToDate: "",
        });
        toast.success("Filters cleared");
    };

    const applyFilters = () => {
        getTdsEmpPayrollData();
        toast.success("Filters applied");
    };

    const getAllTdsData = useCallback(() => {
        setLoading(true);
        dispatch(getTdsAllData({
            path: getTDSDashboardPath,
            data: {
                userId: user.user_id,
                financialYear: state.financialYear,
                departmentId: state.departmentId || null,
                regimeType: state.regimeType || null,
                branchId: state.branchId || null,
            }
        }));
    }, [dispatch, user.user_id, state]);

    const getTdsEmpPayrollData = useCallback(() => {
        setTableLoading(true);
        dispatch(getTdsEmpListData({
            path: getEmployeePayrollRecordsPath,
            data: {
                userId: user.user_id,
                financialYear: state.financialYear,
                departmentId: state.departmentId || null,
                regimeType: state.regimeType || null,
                branchId: state.branchId || null,
                status: state.status || null,
                fromDate: state.submissinFromDate || null,
                toDate: state.submissinToDate || null,
            }
        }));
    }, [dispatch, user.user_id, state]);

    const getRecentActivity = useCallback(async () => {
        setActivityLoading(true);
        try {
            const response = await fetch(getTDSRecentActivityPath, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    userId: user.user_id,
                    financialYear: state.financialYear
                })
            });

            if (!response.ok) throw new Error("Network error");

            const result = await response.json();

            if (result.status && result.data && Array.isArray(result.data.activities)) {
    setRecentActivity(result.data.activities);
} else {
    console.warn("Invalid recent activity data format:", result);
    setRecentActivity([]);
}
        } catch (error) {
            console.error("Recent Activity API Error:", error);
            toast.error("Failed to load recent activity");
            setRecentActivity([]);
        } finally {
            setActivityLoading(false);
        }
    }, [user.user_id, state.financialYear]);

    useEffect(() => {
        getAllTdsData();
        getTdsEmpPayrollData();
        getRecentActivity();
    }, [getAllTdsData, getTdsEmpPayrollData, getRecentActivity]);

    useEffect(() => {
        if (tdsStore.tdsAllSuccess && tdsStore.tdsAllData) {
            const apiData = tdsStore.tdsAllData;

            setTdsAllRecord({
                totalSubmitted: apiData.totalSubmitted || 0,
                submissionBreakdown: {
                    pending: {
                        count: apiData.pendingVerifications || 0,
                        percentage: `${100 - (apiData.approvalRate || 0) - (apiData.rejectionRate || 0)}%`,
                        label: "Pending Verification"
                    },
                    approved: {
                        count: apiData.approved || 0,
                        percentage: `${apiData.approvalRate || 0}%`,
                        label: "Approved"
                    },
                    rejected: {
                        count: apiData.rejected || 0,
                        percentage: `${apiData.rejectionRate || 0}%`,
                        label: "Rejected"
                    }
                },
                avgProcessingTime: apiData.avgProcessingDays || "0",
                panNumberStatus: {
                    present: {
                        percentage: `${apiData.rentCompliance?.panPresentPercentage || 0}%`,
                        count: apiData.rentCompliance?.panPresentCount || 0
                    },
                    missing: {
                        percentage: `${apiData.rentCompliance?.panMissingPercentage || 0}%`,
                        count: apiData.rentCompliance?.panMissingCount || 0
                    }
                }
            });

            setLoading(false);
            dispatch(initAllTds());
        }

        if (tdsStore.tdsAllError) {
            toast.error(tdsStore.tdsAllError || "Failed to load dashboard data");
            setLoading(false);
            dispatch(initAllTds());
        }

        if (tdsStore.tdsEmpListSuccess) {
            setTdsEmpList(tdsStore.tdsEmpListData || []);
            setTableLoading(false);
            dispatch(initTdsEmpList());
        }

        if (tdsStore.tdsEmpListError) {
            toast.error(tdsStore.tdsEmpListError || "Failed to load employee list");
            setTableLoading(false);
            dispatch(initTdsEmpList());
        }
    }, [tdsStore, dispatch]);

    const getCurrentFY = () => {
        const year = parseInt(state.financialYear || currentFynencialYear());
        return `${year}-${year + 1}`;
    };

    const selectedCount = selectedRowsData.length;

    return (
        <div>
            <div>
                <h3 className='color-white font-weight-200 mb-2'>TDS Form 12BB Approvals</h3>
                <h4 className='color-gray font-14 font-weight-200'>
                    Review and approve employee tax declaration submissions for FY {getCurrentFY()}
                </h4>
            </div>

            {/* Stats Cards */}
            {loading ? (
                <div className="text-center py-5"><div className="spinner-border text-purple" /></div>
            ) : (
                <div className='d-flex align-items-center justify-content-center gap-3 mt-4 mb-4 flex-wrap'>
                    <div className='form12bb-card setting-border height-auto'>
                        <h4 className='color-gray font-weight-200 font-14'>Total Submitted</h4>
                        <div className='d-flex align-items-center justify-content-between gap-2'>
                            <h3 className='color-white font-20 font-weight-200'>{tdsAllRecord.totalSubmitted}</h3>
                            <span className='blue-icon-container'><FileLines /></span>
                        </div>
                    </div>

                    <div className='form12bb-card setting-border height-auto'>
                        <h4 className='color-gray font-weight-200 font-14'>Pending Verification</h4>
                        <div className='d-flex align-items-center justify-content-between gap-2'>
                            <h3 className='color-white font-20 font-weight-200'>{tdsAllRecord.submissionBreakdown.pending.count}</h3>
                            <span className='yellow-icon-container'><FileLines /></span>
                        </div>
                        <div className='d-flex align-items-center gap-2 yellow-text font-weight-200 font-12'>
                            <ArrowUpLong /> {tdsAllRecord.submissionBreakdown.pending.percentage} high priority
                        </div>
                    </div>

                    <div className='form12bb-card setting-border height-auto'>
                        <h4 className='color-gray font-weight-200 font-14'>Approved</h4>
                        <div className='d-flex align-items-center justify-content-between gap-2'>
                            <h3 className='color-white font-20 font-weight-200'>{tdsAllRecord.submissionBreakdown.approved.count}</h3>
                            <span className='purple-icon-container'><FileLines /></span>
                        </div>
                        <div className='d-flex align-items-center gap-2 text-purple font-weight-200 font-12'>
                            <ArrowUpLong /> {tdsAllRecord.submissionBreakdown.approved.percentage} approval rate
                        </div>
                    </div>

                    <div className='form12bb-card setting-border height-auto'>
                        <h4 className='color-gray font-weight-200 font-14'>Rejected</h4>
                        <div className='d-flex align-items-center justify-content-between gap-2'>
                            <h3 className='color-white font-20 font-weight-200'>{tdsAllRecord.submissionBreakdown.rejected.count || 0}</h3>
                            <span className='red-icon-container'><FileLines /></span>
                        </div>
                        <div className='d-flex align-items-center gap-2 text-red font-weight-200 font-12'>
                            <ArrowUpLong /> {tdsAllRecord.submissionBreakdown.rejected.percentage} rejection rate
                        </div>
                    </div>

                    <div className='form12bb-card setting-border height-auto'>
                        <h4 className='color-gray font-weight-200 font-14'>Avg Processing Time</h4>
                        <div className='d-flex align-items-center justify-content-between gap-2'>
                            <h3 className='color-white font-20 font-weight-200'>{tdsAllRecord.avgProcessingTime}</h3>
                            <span className='info-icon-container'><Clock /></span>
                        </div>
                        <div className='d-flex align-items-center gap-2 blue-text font-weight-200 font-12'>
                            Days per submission
                        </div>
                    </div>
                </div>
            )}

         
            

            {/* Filters Section */}
            <div className='setting-border height-auto mb-4 p-4'>
                <div className='d-flex align-items-center gap-3 mb-4 flex-wrap'>
                    <div className='relative'>
                        <Search class_name={"search-icon-absolute color-gray"} />
                        <Form.Control 
                            placeholder='Search by Name, ID, or PAN...' 
                            className='universal-input padding-left-30 border-radius-8px' 
                            style={{ width: "300px" }} 
                        />
                    </div>

                    <AllStatusList name="status" value={state.status} onChange={handleInputChange} />
                    <FinancialYear selectedYear={state.financialYear} setSelectedYear={setSelectedYear} />
                    <DepartmentList name={"departmentId"} value={state.departmentId} onChange={handleInputChange} />
                    <BranchList name="branchId" value={state.branchId} onChange={handleInputChange} />
                    <RegimetList name="regimeType" value={state.regimeType} onChange={handleInputChange} />
                </div>

                <div className='d-flex align-items-center justify-content-between gap-3 flex-wrap'>
                    <div className='d-flex align-items-center gap-3 flex-wrap'>
                        <span className='color-gray font-weight-200'>Submission Date: </span>
                        <Form.Control 
                            name='submissinFromDate' 
                            type='date' 
                            value={state.submissinFromDate} 
                            onChange={handleInputChange} 
                            className='universal-input border-radius-8px' 
                            style={{ width: "150px" }} 
                        />
                        <span className='color-gray font-weight-200'>to</span>
                        <Form.Control 
                            type='date' 
                            name='submissinToDate' 
                            value={state.submissinToDate} 
                            onChange={handleInputChange} 
                            className='universal-input border-radius-8px' 
                            style={{ width: "150px" }} 
                        />
                        <button 
                            className='universal-btn border-radius-8px d-flex align-items-center justify-content-center gap-2' 
                            style={{ height: "38px" }}
                            onClick={applyFilters}
                        >
                            <Filter /> Apply Filter
                        </button>

                        {(state.submissinFromDate || state.submissinToDate || state.financialYear !== currentFynencialYear() || 
                          state.departmentId || state.regimeType || state.status || state.branchId) && (
                            <button 
                                style={{ height: "35px" }} 
                                className="border-radius-8px d-flex align-items-center gap-2 universal-sec-btn" 
                                onClick={clearAllFilter}
                            >
                                <Cross /> Clear
                            </button>
                        )}
                    </div>

                    <div className='d-flex align-items-center gap-2'>
                        <span className='color-gray'>Show: </span>
                        <div key="page-list-unique">
                            <PageList />
                        </div>
                    </div>
                </div>
            </div>

            {/* Selection Actions Bar */}
            <div className='setting-border height-auto d-flex align-items-center justify-content-between gap-2 mb-4 p-4'>
                <div className='d-flex align-items-center gap-2'>
                    <input type="checkbox" checked={selectedCount > 0 && selectedCount === tdsEmpList.length} 
                           onChange={(e) => {
                               if (gridRef.current?.api) {
                                   if (e.target.checked) {
                                       gridRef.current.api.selectAll();
                                   } else {
                                       gridRef.current.api.deselectAll();
                                   }
                               }
                           }} 
                    />
                    <span className='color-white font-weight-200 font-14'>
                        Select All ({tdsEmpList.length} items)
                    </span>
                    <span className='color-white font-weight-200 font-14'>|</span>
                    <span className='text-purple'>{selectedCount} selected</span>
                </div>
                <div className='d-flex align-items-center gap-2'>
                    <button 
                        className='d-flex align-items-center justify-content-center gap-2 universal-btn' 
                        onClick={() => setIsApproved(true)}
                        disabled={selectedCount === 0}
                    >
                        <Check /> Approve Selected
                    </button>
                    <button 
                        className='d-flex align-items-center justify-content-center gap-2 universal-btn-yellow' 
                        onClick={() => setIsRequestEdit(true)}
                        disabled={selectedCount === 0}
                    >
                        <PencilLine /> Request Edit
                    </button>
                    <button 
                        className='d-flex align-items-center justify-content-center gap-2 universal-btn-orange' 
                        onClick={() => setIsHold(true)}
                        disabled={selectedCount === 0}
                    >
                        <Pause /> Put On Hold
                    </button>
                    <button 
                        className='d-flex align-items-center justify-content-center gap-2 universal-btn-red' 
                        onClick={() => setIsRejected(true)}
                        disabled={selectedCount === 0}
                    >
                        <Cross /> Reject
                    </button>
                    <button 
                        className='d-flex align-items-center justify-content-center gap-2 universal-sec-btn'
                        disabled={tdsEmpList.length === 0}
                    >
                        <Download /> Export
                    </button>
                </div>
            </div>

            {/* Employee Table */}
            <Widgets
                body={
                    <>
                        <div className="ag-theme-quartz custom-grid mt-2" style={{ height: "calc(100vh - 280px)", width: "100%" }}>
                            {tableLoading ? (
                                <div className="d-flex justify-content-center align-items-center" style={{ height: '100%' }}>
                                    <div className="spinner-border text-primary" role="status">
                                        <span className="sr-only">Loading...</span>
                                    </div>
                                </div>
                            ) : (
                                <AgGridReact
                                    rowHeight={60}
                                    rowData={tdsEmpList}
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
                            )}
                        </div>
                        {!tableLoading && tdsEmpList.length > 0 && (
                            <div className="d-flex align-items-center justify-content-between custom-pagination">
                                {gridApi && <CustomPagination gridApi={gridApi} />}
                            </div>
                        )}
                    </>
                }
            />

            {/* Dialogs */}
            {staffId && (
                <TdsDialoge
                    staffId={staffId}
                    isApproved={isApproved}
                    closeApproveDialog={closeApproveDialog}
                    submitApproveForm={submitApproveForm}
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
                    selectedRows={selectedCount > 0 ? selectedRowsData : null}
                />
            )}

               {/* RECENT ACTIVITY - NOW IN CORRECT PLACE */}
            <div className="mt-5 mb-5">
                <div className="d-flex align-items-center justify-content-between mb-4">
                    <h3 className="color-white font-weight-200 mb-0">Recent Activity</h3>
                    <Link to="/tds/recent-activity" className="text-purple font-weight-500" style={{ textDecoration: "none" }}>
                        View All
                    </Link>
                </div>

                <div className="setting-border p-0" style={{ borderRadius: "12px", overflow: "hidden" }}>
                    {activityLoading ? (
                        <div className="text-center py-5">
                            <div className="spinner-border text-purple" role="status">
                                <span className="sr-only">Loading...</span>
                            </div>
                        </div>
                    ) : recentActivity.length === 0 ? (
                        <div className="text-center py-5">
                            <p className="color-gray">No recent activity</p>
                        </div>
                    ) : (
                        <div className="d-flex flex-column">
                            {recentActivity.slice(0, 5).map((activity, index) => (
                                <div
                                    key={index}
                                    className="d-flex align-items-center gap-4 p-4"
                                    style={{
                                        background: "rgba(30, 30, 50, 0.8)",
                                        borderBottom: index < recentActivity.slice(0, 5).length - 1 ? "1px solid rgba(155, 81, 224, 0.3)" : "none"
                                    }}
                                >
                                    <div
                                        className="d-flex align-items-center justify-content-center rounded-circle flex-shrink-0"
                                        style={{
                                            width: "48px",
                                            height: "48px",
                                            backgroundColor:
                                                activity.status === "approved" ? "rgba(0, 255, 136, 0.2)" :
                                                activity.status === "pending" ? "rgba(255, 215, 0, 0.2)" :
                                                "rgba(255, 68, 68, 0.2)",
                                            border:
                                                activity.status === "approved" ? "2px solid #00ff88" :
                                                activity.status === "pending" ? "2px solid #FFD700" :
                                                "2px solid #ff4444"
                                        }}
                                    >
                                        {activity.status === "approved" ? <Check style={{ color: "#00ff88", fontSize: "22px" }} /> :
                                         activity.status === "pending" ? <Clock style={{ color: "#FFD700", fontSize: "22px" }} /> :
                                         <Cross style={{ color: "#ff4444", fontSize: "22px" }} />}
                                    </div>

                                    <div className="flex-grow-1">
                                        <p className="color-white font-weight-500 mb-1">
                                            {activity.employeeName}'s TDS form <strong>{activity.action || activity.status}</strong>
                                        </p>
                                        <p className="color-gray font-13">
                                         {activity.performedBy || "System"} • {activity.timeAgo || "Just now"}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
         </div>
        </div>
    )
}

export default Index