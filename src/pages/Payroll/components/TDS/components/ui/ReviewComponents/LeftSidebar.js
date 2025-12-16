import React from 'react'
import {
    Container,
    Row,
    Col,
    Button,
    Form,
    InputGroup,
    Dropdown,
    ProgressBar,
    ButtonGroup,
    ListGroup,
    Badge as BsBadge,
} from "react-bootstrap";
import { FiSearch, FiEye, FiCheckCircle, FiAlertTriangle, FiDownload, FiFileText, FiUploadCloud, FiLock, FiSend, FiChevronDown } from "react-icons/fi";
import { Check, Clock, Sort, Star, TriangleExclamation } from '../../../../../../../components/icons/Icons';

const LeftSidebar = ({staffId, regimeType, setRegimeType, reviewTdsDeclaration, haldleChangeOldNewRegime}) => {

    const queue = [
        { name: "Rajesh Kumar", code: "EMP001", pan: "ABCDE1234F", status: "Review", color: "warning", badge: "badge-yellow" },
        { name: "Priya Sharma", code: "EMP002", pan: "FGHIJ5678K", status: "Ready", color: "success", badge: "badge-green" },
        { name: "Amit Patel", code: "EMP003", pan: "LMNOP9120Q", status: "Issues", color: "danger", badge: "badge-red" },
        { name: "Sneha Reddy", code: "EMP004", pan: "RSTUV5456W", status: "New", color: "secondary", badge: "badge-skyblue" },
    ];

    return (
        <Col sm={3} className="erd-sidebar">
            <div className="erd-sidebar-inner">
                <div className="erd-search" style={{ position: "relative" }}>
                    <FiSearch className='search-absolute color-white ' />

                    <Form.Control className="erd-input universal-input padding-left-30" placeholder="Search by name, PAN, Emp ID..." />

                </div>

                <div className="erd-stats-grid">
                    <div className="erd-stat"><div className="erd-stat-v color-white">247</div><div className="erd-stat-l color-gray">Total</div></div>
                    <div className="erd-stat erd-stat-w"><div className="erd-stat-v color-white">34</div><div className="erd-stat-l color-gray">Pending</div></div>
                    <div className="erd-stat erd-stat-r"><div className="erd-stat-v color-white">12</div><div className="erd-stat-l color-gray">High Risk</div></div>
                    <div className="erd-stat erd-stat-g"><div className="erd-stat-v color-white">201</div><div className="erd-stat-l color-gray">Approved</div></div>
                </div>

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
                        <div className="erd-field-l">Tax Regime</div>
                        <div className="erd-pill-row">
                            <span className={regimeType === "old" ? "erd-pill active" : "erd-pill"} style={{cursor: "pointer"}} onClick={() => setRegimeType("old")} >Old</span>
                            <span className={regimeType === "new" ? "erd-pill active" : "erd-pill"} style={{cursor: "pointer"}} onClick={() => setRegimeType("new")} >New</span>
                        </div>
                    </div>

                    <div className="erd-field">
                        <div className="erd-field-l">Location</div>
                        <Form.Select className='univarsal-input'>
                            <option value="">All Locations</option>
                            <option value='Mumbai'>Mumbai</option>
                            <option value='Delhi'>Delhi</option>
                            <option value='Bangalore'>Bangalore</option>
                            <option value='Pune'>Pune</option>
                        </Form.Select>
                    </div>

                    <div className="erd-field">
                        <div className="erd-field-l">Teams</div>
                        <div className="erd-checks">
                            {['Engineering', 'Sales', 'Marketing'].map((t) => (
                                <Form.Check key={t} type="checkbox" label={t} className='color-white' />
                            ))}
                        </div>
                    </div>

                    <div className="erd-field">
                        <div className="erd-field-l">Flags</div>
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
                        <div className="mb-2 active"> <Star class_name={"text-purple"}/> Month-end Pending</div>
                        <div className='mb-2'><TriangleExclamation class_name={"text-red"} /> High Risk</div>
                        <div className='mb-2'><Clock class_name={"yellow-text"} /> Overdue</div>
                        <div className=''><Check class_name={"green-text"} /> Ready to Approve</div>
                    </div>
                </div>

                <div className="erd-panel erd-queue">
                    <div className="erd-panel-h d-flex align-items-center justify-content-between">
                        <span className='text-purple font-weight-200'>Queue (34)</span>
                        <span className='d-flex align-items-center gap-1 font-weight-200'><Sort /> Sort</span>
                    </div>
                    <div className="erd-q-list">
                        {queue.map((q) => (
                            <div key={q.name} className="erd-q-item" style={{ position: "relative" }}>
                                {/* <div className={`erd-dot ${q.color === 'success' ? 'g' : q.color === 'warning' ? 'y' : q.color === 'danger' ? 'r' : 'b'}`} /> */}
                                <div className="erd-q-meta">
                                    <div className="erd-q-name color-white font-weight-200 mb-2">{q.name}</div>
                                    <div className="erd-q-sub color-gray font-weight-200 mb-2">{q.code} · {q.pan}</div>
                                    <div className="erd-q-sub color-gray font-weight-200">₹6.2L Taxable</div>
                                </div>
                                <span className={`font-12 font-weight-200 border-radius-8px ${q.badge}`} style={{ position: "absolute", top: "10px", right: "10px" }} >{q.status}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </Col>
    )
}

export default LeftSidebar