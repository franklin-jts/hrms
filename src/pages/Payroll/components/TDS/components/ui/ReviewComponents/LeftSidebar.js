import React from 'react';
import { Col, Form } from "react-bootstrap";
import { FiSearch } from "react-icons/fi";
import { Check, Clock, Sort, Star, TriangleExclamation } from '../../../../../../../components/icons/Icons';

const LeftSidebar = ({ 
    staffId, 
    regimeType, 
    setRegimeType, 
    reviewTdsDeclaration, 
    haldleChangeOldNewRegime,
    tdsEmpList = [],                    // Real employee list from parent
    totalCount = 0,                     // Dynamic from API
    pendingCount = 0,
    highRiskCount = 0,
    approvedCount = 0
}) => {

    const handleEmployeeClick = (employee) => {
        localStorage.setItem("tdsUser", JSON.stringify(employee));
        if (reviewTdsDeclaration) reviewTdsDeclaration();
        window.location.reload(); // Refresh to update selected employee details
    };

    return (
        <Col sm={3} className="erd-sidebar">
            <div className="erd-sidebar-inner">
                {/* Search */}
                <div className="erd-search" style={{ position: "relative" }}>
                    <FiSearch className='search-absolute color-white' />
                    <Form.Control 
                        className="erd-input universal-input padding-left-30" 
                        placeholder="Search by name, PAN, Emp ID..." 
                    />
                </div>

                {/* Dynamic Stats */}
                <div className="erd-stats-grid">
                    <div className="erd-stat">
                        <div className="erd-stat-v color-white">{totalCount}</div>
                        <div className="erd-stat-l color-gray">Total</div>
                    </div>
                    <div className="erd-stat erd-stat-w">
                        <div className="erd-stat-v color-white">{pendingCount}</div>
                        <div className="erd-stat-l color-gray">Pending</div>
                    </div>
                    <div className="erd-stat erd-stat-r">
                        <div className="erd-stat-v color-white">{highRiskCount}</div>
                        <div className="erd-stat-l color-gray">High Risk</div>
                    </div>
                    <div className="erd-stat erd-stat-g">
                        <div className="erd-stat-v color-white">{approvedCount}</div>
                        <div className="erd-stat-l color-gray">Approved</div>
                    </div>
                </div>

                {/* Filters Panel */}
                <div className="erd-panel">
                    <div className="erd-panel-h color-white">Filters</div>

                    <div className="erd-field">
                        <div className="erd-field-l color-gray">Status</div>
                        <Form.Select className='univarsal-input'>
                            <option value="">All Statuses</option>
                            <option value='UnderReview'>Under Review</option>
                            <option value='Ready'>Ready</option>
                            <option value='Issues'>Issues</option>
                            <option value='New'>New</option>
                        </Form.Select>
                    </div>

                    <div className="erd-field">
                        <div className="erd-field-l color-gray">Tax Regime</div>
                        <div className="erd-pill-row">
                            <span 
                                className={regimeType === "old" ? "erd-pill active" : "erd-pill"} 
                                style={{ cursor: "pointer" }} 
                                onClick={() => setRegimeType("old")}
                            >
                                Old
                            </span>
                            <span 
                                className={regimeType === "new" ? "erd-pill active" : "erd-pill"} 
                                style={{ cursor: "pointer" }} 
                                onClick={() => setRegimeType("new")}
                            >
                                New
                            </span>
                        </div>
                    </div>

                    <div className="erd-field">
                        <div className="erd-field-l color-gray">Location</div>
                        <Form.Select className='univarsal-input'>
                            <option value="">All Locations</option>
                            <option value='Mumbai'>Mumbai</option>
                            <option value='Delhi'>Delhi</option>
                            <option value='Bangalore'>Bangalore</option>
                            <option value='Pune'>Pune</option>
                        </Form.Select>
                    </div>

                    <div className="erd-field">
                        <div className="erd-field-l color-gray">Teams</div>
                        <div className="erd-checks">
                            {['Engineering', 'Sales', 'Marketing'].map((team) => (
                                <Form.Check 
                                    key={team} 
                                    type="checkbox" 
                                    label={team} 
                                    className='color-white' 
                                />
                            ))}
                        </div>
                    </div>

                    <div className="erd-field">
                        <div className="erd-field-l color-gray">Flags</div>
                        <ul className="erd-flags">
                            <li className="warn">PAN Missing</li>
                            <li className="warn">Rent + LTA w/o PAN</li>
                            <li className="warn">Proof Missing</li>
                            <li className="error">Mismatch</li>
                            <li className="error">Recall Needed</li>
                        </ul>
                    </div>

                    <div className="erd-field">
                        <div className="erd-field-l text-purple">Saved Views</div>
                    </div>

                    <div className="erd-legend">
                        <div className="mb-2 active">
                            <Star class_name={"text-purple"} /> Month-end Pending
                        </div>
                        <div className="mb-2">
                            <TriangleExclamation class_name={"text-red"} /> High Risk
                        </div>
                        <div className="mb-2">
                            <Clock class_name={"yellow-text"} /> Overdue
                        </div>
                        <div>
                            <Check class_name={"green-text"} /> Ready to Approve
                        </div>
                    </div>
                </div>

                {/* Dynamic Employee Queue */}
                <div className="erd-panel erd-queue">
                    <div className="erd-panel-h d-flex align-items-center justify-content-between">
                        <span className='text-purple font-weight-200'>Queue ({tdsEmpList.length})</span>
                        <span className='d-flex align-items-center gap-1 font-weight-200'>
                            <Sort /> Sort
                        </span>
                    </div>

                    <div className="erd-q-list">
                        {tdsEmpList.length === 0 ? (
                            <div className="text-center text-gray py-4">No employees in queue</div>
                        ) : (
                            tdsEmpList.map((emp) => (
                                <div
                                    key={emp.staffId || emp.employeeId || emp.id}
                                    className="erd-q-item position-relative cursor-pointer"
                                    onClick={() => handleEmployeeClick(emp)}
                                >
                                    <div className="erd-q-meta">
                                        <div className="erd-q-name color-white font-weight-200 mb-2">
                                            {emp.employeeName || "Unknown Employee"}
                                        </div>
                                        <div className="erd-q-sub color-gray font-weight-200 mb-2">
                                            {emp.employeeId || "N/A"} · {emp.panNumber || "N/A"}
                                        </div>
                                        <div className="erd-q-sub color-gray font-weight-200">
                                            ₹{emp.taxableIncome || emp.taxable || "0"} Taxable
                                        </div>
                                    </div>

                                    {/* Dynamic Status Badge */}
                                    <span className={`font-12 font-weight-200 border-radius-8px position-absolute top-10 end-10 ${
                                        emp.status?.toLowerCase() === "pending" ? "badge-yellow" :
                                        emp.status?.toLowerCase() === "ready" ? "badge-green" :
                                        emp.status?.toLowerCase() === "issues" ? "badge-red" :
                                        "badge-skyblue"
                                    }`}>
                                        {emp.status === "pending" ? "Review" :
                                         emp.status === "ready" ? "Ready" :
                                         emp.status === "issues" ? "Issues" :
                                         "New"}
                                    </span>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>
        </Col>
    );
};

export default LeftSidebar;