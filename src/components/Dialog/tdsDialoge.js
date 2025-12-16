import React, { useEffect, useState } from 'react'
import Dialog from "../../components/Dialog"
import { ToastContainer, toast } from 'react-toastify'
import { ArrowRightLong, Bars, Bell, BookOpen, Calculator, CalendarAlt, ChartLine, Check, CircleCheck, CircleExclamation, CircleInfo, CircleXmark, ClipboardList, Clock, CommentDots, Cross, Crown, FileArrowUp, FileCircleXmark, Flag, Hammer, House, IdCard, NoteSticky, PaperPlane, Pause, PencilLine, Receipt, RupeesIcon, Search, ShieldHalved, TriangleExclamation, UserLarge, UserTie } from '../../components/icons/Icons'
import { Col, Form, Row } from 'react-bootstrap'
import { useSelect } from '../../services/commonServices'
import { useDispatch } from 'react-redux'
import { saveTdsStatusData, initStatusState } from '../../redux/slices/tdsSlice'
import { tdsRequestFormPath } from '../../services/config'
import { update } from 'lodash'

const TdsDialoge = ({
    staffId,
    isApproved = false,
    closeApproveDialog = null,
    isRequestEdit = false,
    closeRequestEditDialog = null,
    submitRequestEditForm = null,
    quickPresets = null,
    setQuickPresets = null,
    isHold = false,
    closeHoldDialog = null,
    submitHoldForm = null,
    isRejected = false,
    closeRejectDialog = null,
    submitRejectForm = null,
    isImpact = false,
    closeImpactDialog = null,
    submitImpactForm = null
}) => {
    const user = JSON.parse(localStorage.getItem("user_data")) || {}
    const tdsStore = useSelect("tds")
    const dispatch = useDispatch()

    const [updateStatus, setUpdateStatus] = useState({
        "userId": user.user_id, // mandatory

        // RequestEdit ------------------------------------
        "otherIssuesForm12b": "", // Request Other issues
        "hrNotesEdit": " ", // Request form12b
        "markUsUrgent": "",// Request form12b
        "ccToEmployeeManager": "",// Request form12b
        "empDate": "",// Request form12b
        "empTime": "",// Request form12b
        "empPeriod": "",// Request form12b
        // Hold -------------------------------------------
        "otherIssuesProofs": "",  // putonhold
        "hrNotesHold": "",// putonhold
        "notifyEmployeeHoldStatus": "",// putonhold
        "notifyAutoEscalateEmployee": "",// putonhold    
        // Reject -----------------------------------------
        "otherIssueReject": "",//Reject 
        "hrNotesReject": "",//Reject 
        "ccNotesRejectEmployee": "",//Reject 
        "escalateHrDirectorReject": "",//Reject 

        "status": isApproved ? "1" : isRejected ? "2" : isRequestEdit ? "3" : isHold ? "4" : "5" // mandatory 0 - default, 1 - Approve 2- Reject 3- RequestEdit 4- Hold 5 - Others
    })

    const [issuesToAddress, setIssuesToAddress] = useState([])
    const [holdReason, setHoldReason] = useState([])
    const [rejectedReason, setRejectedReason] = useState([])

    const handleInputChange = ({ target: { name, value } }) => {
        setUpdateStatus((pre) => ({
            ...pre,
            [name]: value
        }))
    }

    const handleAddress = ({ target: { checked, value } }) => {
        setIssuesToAddress((prev) => {
            if (checked) {
                // add value if not already present
                return [...prev, value];
            } else {
                // remove value if unchecked
                const updated = prev.filter((v) => v !== value);
                // if “Other Issues” (value === "5") is unchecked → clear message
                if (value === "5") {
                    setUpdateStatus((pre) => ({
                        otherIssuesForm12b: ""
                    }));
                }
                return updated;
            }
        });
    };

    const cancelFormSUbmission = () => {
        setUpdateStatus((pre) => (
            {
                ...pre,
                "userId": user.user_id, // mandatory

                // RequestEdit ------------------------------------
                "otherIssuesForm12b": "", // Request Other issues
                "hrNotesEdit": " ", // Request form12b
                "markUsUrgent": "",// Request form12b
                "ccToEmployeeManager": "",// Request form12b
                "empDate": "",// Request form12b
                "empTime": "",// Request form12b
                "empPeriod": "",// Request form12b
                // Hold -------------------------------------------
                "proofId": "", // putonhold
                "otherIssuesProofs": "",  // putonhold
                "hrNotesHold": "",// putonhold
                "notifyEmployeeHoldStatus": "",// putonhold
                "notifyAutoEscalateEmployee": "",// putonhold    
                // Reject -----------------------------------------
                "rejectForm12b": "", //Reject 
                "otherIssueReject": "",//Reject 
                "hrNotesReject": "",//Reject 
                "ccNotesRejectEmployee": "",//Reject 
                "escalateHrDirectorReject": "",//Reject 

                "status": isRejected ? "2" : isRequestEdit ? "3" : isHold ? "4" : "5" // mandatory 0 - default, 1 - Approve 2- Reject 3- RequestEdit 4- Hold 5 - Others
            }
        ))
    }

    const handleCheckBox = ({ target: { checked, name, value } }) => {
        setUpdateStatus((pre) => ({
            ...pre,
            [name]: checked ? "1" : "0"
        }))
    };

    const handleQuickPresets = (val) => {
        setUpdateStatus((pre) => ({
            ...pre,
            empPeriod: val
        }))
    }
    // On Hold ------------------------------------
    const handleHoldReason = ({ target: { checked, value } }) => {
        setHoldReason((prev) => {
            if (checked) {
                // add value if not already present
                return [...prev, value];
            } else {
                // remove value if unchecked
                const updated = prev.filter((v) => v !== value);
                // if “Other Issues” (value === "5") is unchecked → clear message
                if (value === "4") {
                    setUpdateStatus((pre) => ({
                        otherIssuesProofs: ""
                    }));
                }
                return updated;
            }
        });
    };
    // Rejected ------------------------------------
    const handleRejectedReason = ({ target: { checked, value } }) => {
        setRejectedReason((prev) => {
            if (checked) {
                // add value if not already present
                return [...prev, value];
            } else {
                // remove value if unchecked
                const updated = prev.filter((v) => v !== value);
                // if “Other Issues” (value === "5") is unchecked → clear message
                if (value === "4") {
                    setUpdateStatus((pre) => ({
                        otherIssueReject: ""
                    }));
                }
                return updated;
            }
        });
    };

    const submitStatus = (e) => {
        e.preventDefault()
        const formData = {
            path: tdsRequestFormPath,
            data: {
                ...updateStatus,
                staffId: staffId || JSON.parse(localStorage.getItem("tdsUser")).staffId, // mandatory
                form12bAddressType: issuesToAddress.toString(),
                proofId: holdReason.toString(),
                rejectForm12b: rejectedReason.toString()
            }
        }
        dispatch(saveTdsStatusData(formData))
    }

    useEffect(() => {
        if (tdsStore.tdsStatusSuccess) {
            toast.success(tdsStore.tdsStatusMessage)
            dispatch(initStatusState())
            if (isApproved) { closeApproveDialog() }
            if (isRequestEdit) { closeRequestEditDialog() }
            if (isHold) { closeHoldDialog() }
            if (isRejected) { closeRejectDialog() }
        }
        if (tdsStore.tdsStatusError) {
            toast.error(tdsStore.tdsStatusMessage)
            if (isApproved) { closeApproveDialog() }
            if (isRequestEdit) { closeRequestEditDialog() }
            if (isHold) { closeHoldDialog() }
            if (isRejected) { closeRejectDialog() }
            dispatch(initStatusState())
        }
    }, [tdsStore])

    return (
        <div>
            <ToastContainer
                position="top-right"
                autoClose={2000}
                className="toast-custom"
            />
            {/* Request Edit Dialog---------------------- */}
            <Dialog
                width="md"
                isOpen={isRequestEdit}
                closeOpenDialog={closeRequestEditDialog}
                submitForm={submitRequestEditForm}
                isHeader1={false}
                dialogTitle={
                    <div className='d-flex align-items-center gap-2'>
                        <span className='orange-icon-container'> <PencilLine /> </span>
                        <div>
                            <h3 className='color-white font-weight-200'>Request Edit – Form 12BB</h3>
                            <div className='d-flex align-items-center gap-2'>
                                <div className='font-12 color-gray d-flex align-items-center gap-1'> <UserLarge /> Rajesh Kumar</div>
                                <div className='font-12 color-gray d-flex align-items-center gap-1'> <IdCard /> ABCDE1234F</div>
                                <div className='font-12 color-gray d-flex align-items-center gap-1'> <CalendarAlt /> FY 2024-25</div>
                            </div>
                        </div>
                    </div>
                }
                dialogTitleSec={""}
                buttonTitle={""}
                buttonTitleSec={""}
                isEdit={false}
                body={
                    <div className="form-wrapper">

                        <section>
                            <div className="section-header">
                                <TriangleExclamation class_name={"text-orange"} />
                                <h2 className='color-white'>Select Issues to Address <span className="required">*</span></h2>
                            </div>

                            <div className="checkbox-group">
                                <label className="checkbox-card">
                                    <input type="checkbox" name="reason" value="1" onChange={handleAddress} />
                                    <div className="checkbox-content">
                                        <div className="checkbox-title d-flex align-items-center justify-content-between gap-2">
                                            <div>
                                                <h3 className='color-white font-weight-200'>Landlord PAN Missing</h3>
                                            </div>
                                            <span className='badge-red border-radius-8px'> <CircleExclamation /> Critical </span>
                                        </div>
                                        <p className="checkbox-description font-16 color-gray">Annual rent exceeds ₹1,00,000 but landlord PAN is not provided</p>
                                        <p className="color-gray d-flex align-items-center gap-2">
                                            <House />
                                            <span className='font-14'>
                                                HRA Section • Blocking submission
                                            </span>
                                        </p>
                                    </div>
                                </label>
                                {/* --------------------------------------- */}

                                <label className="checkbox-card">
                                    <input type="checkbox" name="reason" value="2" onChange={handleAddress} />
                                    <div className="checkbox-content">
                                        <div className="checkbox-title d-flex align-items-center justify-content-between gap-2">
                                            <div>
                                                <h3 className='color-white font-weight-200'>Rent Receipts Not Uploaded</h3>
                                            </div>
                                            <span className='badge-yellow border-radius-8px'> <TriangleExclamation /> Warning </span>
                                        </div>
                                        <p className="checkbox-description font-16 color-gray">Missing rent receipts for claimed HRA exemption amount</p>
                                        <p className="color-gray d-flex align-items-center gap-2">
                                            <Receipt class_name={'color-gray font-14'} />
                                            <span className='font-14'>
                                                HRA Section • Proof required
                                            </span>
                                        </p>
                                    </div>
                                </label>
                                {/* --------------------------------------- */}

                                <label className="checkbox-card">
                                    <input type="checkbox" name="reason" value="3" onChange={handleAddress} />
                                    <div className="checkbox-content">
                                        <div className="checkbox-title d-flex align-items-center justify-content-between gap-2">
                                            <div>
                                                <h3 className='color-white font-weight-200'>Deduction Proof Mismatch</h3>
                                            </div>
                                            <span className='badge-orange border-radius-8px'> <Flag /> Review </span>
                                        </div>
                                        <p className="checkbox-description font-16 color-gray">Amount claimed (₹45,000) doesn't match proof document (₹42,000)</p>
                                        <p className="color-gray d-flex align-items-center gap-2">
                                            <Calculator class_name={'color-gray font-14'} />
                                            <span className='font-14'>
                                                80C Section • Amount verification
                                            </span>
                                        </p>
                                    </div>
                                </label>
                                {/* --------------------------------------- */}

                                <label className="checkbox-card">
                                    <input type="checkbox" name="reason" value="4" onChange={handleAddress} />
                                    <div className="checkbox-content">
                                        <div className="checkbox-title d-flex align-items-center justify-content-between gap-2">
                                            <div>
                                                <h3 className='color-white font-weight-200'>Clarify Home Loan Ownership %</h3>
                                            </div>
                                            <span className='badge-skyblue border-radius-8px'> <CircleInfo /> Info </span>
                                        </div>
                                        <p className="checkbox-description font-16 color-gray">Joint ownership percentage not specified for home loan interest claim</p>
                                        <p className="color-gray d-flex align-items-center gap-2">
                                            <House class_name={'color-gray font-14'} />
                                            <span className='font-14'>
                                                Home Loan Section • Ownership details
                                            </span>
                                        </p>
                                    </div>
                                </label>
                                {/* --------------------------------------- */}

                                <label className="checkbox-card">
                                    <input type="checkbox" name="reason" value="5" onChange={handleAddress} />
                                    <div className="checkbox-content">
                                        <div className="checkbox-title d-flex align-items-center justify-content-between gap-2">
                                            <div>
                                                <h3 className='color-white font-weight-200'>Other Issues</h3>
                                            </div>
                                            <span className='badge-gray border-radius-8px'> <PencilLine /> Custom </span>
                                        </div>
                                        <p className="checkbox-description font-16 color-gray">Specify additional issues or clarifications needed</p>
                                        <p className="color-gray d-flex align-items-center gap-2">
                                            <House class_name={'color-gray font-14'} />
                                            <textarea name="otherIssuesForm12b" value={updateStatus.otherIssuesForm12b} onChange={handleInputChange} style={{ width: "100%", height: "100px" }} className='universal-input border-radius-8px' placeholder='Describe the specific issue or clarification needed...'>

                                            </textarea>
                                        </p>
                                    </div>
                                </label>
                                {/* --------------------------------------- */}

                            </div>
                        </section>
                        {/* ----------------------------------------------------------------------------- */}
                        <section>
                            <div className="section-header-purple d-flex align-items-center gap-2 mb-3 py-3">
                                <CommentDots class_name={"text-purple"} />
                                <h3 className='color-white font-weight-200'>Add HR Note to Employee <span className="required">*</span></h3>
                                <span className="color-gray font-weight-200 font-14">(Required for audit trail)</span>
                            </div>

                            <textarea
                                name="hrNotesEdit"
                                value={updateStatus.hrNotesEdit}
                                onChange={handleInputChange}
                                className="textarea color-white"
                                placeholder="Write a detailed message explaining the issues and what the employee needs to do to"
                                rows="5"
                                maxlength="1000"
                                aria-label="HR justification for rejection"
                            ></textarea>

                            <div className="textarea-footer">
                                <label className="checkbox-inline">
                                    <input type="checkbox" name="markUsUrgent" onChange={handleCheckBox} checked={updateStatus.markUsUrgent === "1"} />
                                    <span>Mark as urgent</span>
                                </label>
                                <label className="checkbox-inline">
                                    <input type="checkbox" name="ccToEmployeeManager" onChange={handleCheckBox} checked={updateStatus.ccToEmployeeManager === "1"} />
                                    <span>CC to employee's manager</span>
                                </label>
                                <span className="char-count">0 / 500 characters</span>
                            </div>
                        </section>
                        {/* ----------------------------------------------------------------------------- */}
                        <section>
                            <div className='d-flex align-items-center gap-2 mb-3 mt-3'>
                                <Clock class_name={"text-purple"} />
                                <h3 className='color-white font-weight-200'>Response Deadline</h3>
                            </div>

                            <div className="setting-border height-auto p-4 ">
                                <Row>
                                    <Col sm="6">
                                        <Form.Group>
                                            <Form.Label className='color-gray font-weight-200'>Employee must respond by</Form.Label>
                                            <Form.Control type='date' name="empDate" value={updateStatus.empDate} onChange={handleInputChange} className='universal-input border-radius-8px' placeholder='' />
                                        </Form.Group>
                                    </Col>

                                    <Col sm="6">
                                        <Form.Group>
                                            <Form.Label className='color-gray font-weight-200'>Time</Form.Label>
                                            <Form.Control type='time' name="empTime" value={updateStatus.empTime} onChange={handleInputChange} className='universal-input border-radius-8px' placeholder='09:00 AM' />
                                        </Form.Group>
                                    </Col>
                                </Row>

                                <div className="setting-border height-auto p-4 mt-3">
                                    <div className='d-flex align-items-center justify-content-between gap-2'>
                                        <span className='color-gray font-weight-200 font-14'>Quick presets:</span>
                                        <div className='d-flex align-items-center gap-2'>
                                            <span style={{ cursor: "pointer" }} className={updateStatus.empPeriod == "3 days" ? `badge-purple border-radius-8px` : "badge-gray border-radius-8px"} onClick={() => handleQuickPresets("3 days")}>3 days</span>
                                            <span style={{ cursor: "pointer" }} className={updateStatus.empPeriod == "1 weeks" ? `badge-purple border-radius-8px` : "badge-gray border-radius-8px"} onClick={() => handleQuickPresets("1 weeks")}>1 weeks</span>
                                            <span style={{ cursor: "pointer" }} className={updateStatus.empPeriod == "3 weeks" ? `badge-purple border-radius-8px` : "badge-gray border-radius-8px"} onClick={() => handleQuickPresets("3 weeks")}>3 weeks</span>
                                        </div>
                                    </div>
                                    <span className='yellow-text font-weight-200 font-12'> <Bell /> Employee will receive automatic reminders 2 days and 1 day before deadline</span>
                                </div>

                            </div>
                        </section>
                        {/* ----------------------------------------------------------------------------- */}
                        <div className="audit-info d-flex align-items-center justify-content-between gap-2">
                            <div className='d-flex align-items-center gap-2'>
                                <CircleInfo class_name={"color-gray"} />
                                <p>This request will be logged in the audit trail automatically</p>
                            </div>
                            <div className='d-flex align-items-center gap-2'>
                                <button type='button' className='universal-sec-btn d-flex align-items-center gap-2' onClick={cancelFormSUbmission}> <Cross /> Cancel </button>
                                <button type='button' className='universal-btn d-flex align-items-center gap-2' onClick={submitStatus}> <PaperPlane /> Send Request </button>
                            </div>
                        </div>
                    </div>
                }
            />
            {/* On Hold Dialog--------------------------- */}
            <Dialog
                width="md"
                isOpen={isHold}
                closeOpenDialog={closeHoldDialog}
                submitForm={submitHoldForm}
                isHeader1={false}
                dialogTitle={
                    <div className='d-flex align-items-center gap-2'>
                        <span className='yellow-icon-container'> <Pause /> </span>
                        <div>
                            <h3 className='color-white font-weight-200'>Put On Hold – Form 12BB</h3>
                            <div className='d-flex align-items-center gap-2'>
                                <div className='font-12 color-gray d-flex align-items-center gap-1'> <UserLarge /> Rajesh Kumar</div>
                                <div className='font-12 color-gray d-flex align-items-center gap-1'> <IdCard /> ABCDE1234F</div>
                                <div className='font-12 color-gray d-flex align-items-center gap-1'> <CalendarAlt /> FY 2024-25</div>
                            </div>
                        </div>
                    </div>
                }
                dialogTitleSec={""}
                buttonTitle={""}
                buttonTitleSec={""}
                isEdit={false}
                body={
                    <div className="form-wrapper">
                        <div className="yellow-icon-container border-radius-8px yellow-border">
                            <div
                                className='d-flex gap-2'
                            >
                                <TriangleExclamation class_name={"yellow-tex font-20"} />
                                <div style={{ position: "relative", top: "-6px" }}>
                                    <h3 className='yellow-tex font-weight-200'>Important Notice</h3>

                                    <p className="font-weight-200 font-14 yellow-text-2 ">
                                        Once rejected, the employee must resubmit Form 12BB. Payroll will be processed with
                                        default TDS until resubmission. This action cannot be undone and will immediately notify
                                        the employee and their manager.
                                    </p>
                                </div>
                            </div>
                        </div>

                        <section>
                            <div className="section-header">
                                <Bars class_name={"text-purple"} />
                                <h2 className='color-white font-weight-200'>Select Reason for Hold<span className="required">*</span></h2>
                            </div>

                            <div className="checkbox-group">
                                <label className="checkbox-card">
                                    {/* <DotFill class_name={"balck-dot-30"} /> */}
                                    <input type="checkbox" name="reason" value="4" onChange={handleHoldReason} />
                                    <div className="checkbox-content">
                                        <div className="checkbox-title">
                                            <h3 className='font-weight-200 color-white'>Awaiting Proofs</h3>
                                        </div>
                                        <p className="checkbox-description font-16 color-gray">Employee needs to submit required documentation or proof of claims</p>
                                        <p className="color-gray">
                                            <FileArrowUp /> &nbsp;
                                            <span className='font-14'>
                                                Commonly used for missing rent receipts, insurance certificates, etc.
                                            </span>
                                        </p>
                                    </div>
                                </label>

                                <label className="checkbox-card">
                                    {/* <DotFill class_name={"balck-dot-30"} /> */}
                                    <input type="checkbox" name="reason" value="4" onChange={handleHoldReason} />
                                    <div className="checkbox-content">
                                        <div className="checkbox-title">
                                            <h3 className='font-weight-200 color-white'>Awaiting Manager Review</h3>
                                        </div>
                                        <p className="checkbox-description font-16 color-gray">
                                            Requires approval or verification from the employee's reporting manager
                                        </p>
                                        <p className="color-gray">
                                            <UserTie /> &nbsp;
                                            <span className='font-14'>
                                                For policy exceptions or high-value claims requiring manager approval
                                            </span>
                                        </p>
                                    </div>
                                </label>

                                <label className="checkbox-card">
                                    {/* <DotFill class_name={"balck-dot-30"} /> */}
                                    <input type="checkbox" name="reason" value="4" onChange={handleHoldReason} />
                                    <div className="checkbox-content">
                                        <div className="checkbox-title">
                                            <h3 className='font-weight-200 color-white'>Awaiting HR Director Approval</h3>
                                        </div>
                                        <p className="checkbox-description font-16 color-gray">
                                            Requires approval or verification from the employee's reporting manager
                                        </p>
                                        <p className="color-gray">
                                            <Crown className="color-gray" /> &nbsp;
                                            <span className='font-14'>
                                                For policy exceptions or high-value claims requiring manager approval
                                            </span>
                                        </p>
                                    </div>
                                </label>


                                <label className="checkbox-card">
                                    {/* <DotFill class_name={"balck-dot-30"} /> */}
                                    <input type="checkbox" name="reason" value="4" onChange={handleHoldReason} />
                                    <div className="checkbox-content">
                                        <div className="checkbox-title">
                                            <h3 className='font-weight-200 color-white'>Other</h3>
                                        </div>
                                        <p className="checkbox-description font-16 color-gray">
                                            Specify a custom reason for putting this submission on hold
                                        </p>
                                        <Form.Control placeholder='Enter specific reason for hold...' className='universal-input border-radius-8px' />
                                    </div>
                                </label>
                            </div>
                        </section>

                        <section>
                            <div className="section-header-purple d-flex align-items-center gap-2 mb-3 py-3">
                                <NoteSticky class_name={"text-purple"} />
                                <h3 className='color-white font-weight-200'>Optional HR Notes<span className="required">*</span></h3>
                                <span className="color-gray font-weight-200 font-14">((Internal use only))</span>
                            </div>

                            <textarea
                                name='hrNotesHold'
                                value={updateStatus.hrNotesHold}
                                onChange={handleInputChange}
                                className="textarea color-white"
                                placeholder="Add any internal notes or additional context for this hold action. These notes will be visible to HR team members and recorded in the audit trail..."
                                rows="5"
                                maxlength="1000"
                                aria-label="HR justification for rejection"
                            ></textarea>

                            <div className="textarea-footer">
                                <label className="checkbox-inline">
                                    <input type="checkbox" name="notifyEmployeeHoldStatus" onChange={handleCheckBox} checked={updateStatus.notifyEmployeeHoldStatus === "1"} />
                                    <span>Notify employee of hold status</span>
                                </label>
                                <label className="checkbox-inline">
                                    <input type="checkbox" name="notifyAutoEscalateEmployee" onChange={handleCheckBox} checked={updateStatus.notifyAutoEscalateEmployee === "1"} />
                                    <span>Auto-escalate to manager after 7 days</span>
                                </label>
                                <span className="char-count">0 / 500 characters</span>
                            </div>
                        </section>

                        <div className="alert alert-impact">
                            <div className="alert-header">
                                <CircleInfo class_name={"yellow-text"} />
                                <h3>Impact Summary</h3>
                            </div>

                            <div className='d-flex align-items-center justify-content-between gap-2 mb-3'>
                                <span className='color-gray font-weight-200 font-14'>Employee TDS Status:</span>
                                <div className='d-flex align-items-center gap-2'>
                                    <span className='badge-orange border-radius-8px'>Under Review</span>
                                    <ArrowRightLong />
                                    <span className='badge-yellow border-radius-8px'>On Hold</span>
                                </div>
                            </div>

                            <div className='d-flex align-items-center justify-content-between gap-2 mb-3'>
                                <span className='color-gray font-weight-200 font-14'>Payroll Processing:</span>
                                <span className='yellow-text font-weight-200 font-14'>Paused until resolved</span>
                            </div>

                            <div className='d-flex align-items-center justify-content-between gap-2 mb-3'>
                                <span className='color-gray font-weight-200 font-14'>Current Month TDS:</span>
                                <span className='color-white font-weight-200 font-14'>₹3,750</span>
                            </div>

                            <div className='d-flex align-items-center justify-content-between gap-2'>
                                <span className='color-gray font-weight-200 font-14'>Audit Trail Entry:</span>
                                <span className='green-text font-weight-200 font-14'>Automatically logged</span>
                            </div>
                        </div>


                        <div className="audit-info d-flex align-items-center justify-content-between gap-2">
                            <div className='d-flex align-items-center gap-2'>
                                <CircleInfo class_name={"color-gray"} />
                                <p>Hold action will be effective immediately and logged with timestamp</p>
                            </div>
                            <div className='d-flex align-items-center gap-2'>
                                <button type='button' className='universal-sec-btn d-flex align-items-center gap-2' onClick={cancelFormSUbmission}> <Cross /> Cancel </button>
                                <button type='button' className='universal-btn d-flex align-items-center gap-2' onClick={submitStatus}> <Pause /> Confirm On Hold </button>
                            </div>
                        </div>


                    </div>
                }
            />
            {/* Rejext Dialog---------------------------- */}
            <Dialog
                width="md"
                isOpen={isRejected}
                closeOpenDialog={closeRejectDialog}
                submitForm={submitRejectForm}
                isHeader1={false}
                dialogTitle={
                    <div className='d-flex align-items-center gap-2'>
                        <span className='red-icon-container'> <Cross /> </span>
                        <div>
                            <h3 className='color-white font-weight-200'>Reject – Form 12BB</h3>
                            <div className='d-flex align-items-center gap-2'>
                                <div className='font-12 color-gray d-flex align-items-center gap-1'> <UserLarge /> Rajesh Kumar</div>
                                <div className='font-12 color-gray d-flex align-items-center gap-1'> <IdCard /> ABCDE1234F</div>
                                <div className='font-12 color-gray d-flex align-items-center gap-1'> <CalendarAlt /> FY 2024-25</div>
                            </div>
                        </div>
                    </div>
                }
                dialogTitleSec={""}
                buttonTitle={""}
                buttonTitleSec={""}
                isEdit={false}
                body={
                    <div className="form-wrapper">
                        <div className="alert alert-critical border-red ">
                            <div
                                className='d-flex gap-2'
                            >
                                <TriangleExclamation class_name={"text-red font-20"} />
                                <div>
                                    <h3 className='text-red font-weight-200'>Critical Action Warning</h3>

                                    <p className="alert-body color-gray-white">
                                        Once rejected, the employee must resubmit Form 12BB. Payroll will be processed with
                                        default TDS until resubmission. This action cannot be undone and will immediately notify
                                        the employee and their manager.
                                    </p>
                                    <div className="red-icon-container d-flex gap-2 align-items-center font-14">
                                        <CircleInfo class_name={"text-red font-20"} />
                                        <p className='color-gray-white'>Employee will receive instant notification via email and in-app alert. Manager will be CC'd on the rejection notice.</p>
                                    </div>
                                </div>
                            </div>

                        </div>

                        <section>
                            <div className="section-header">
                                <Bars class_name={"text-purple"} />
                                <h2 className='color-white'>Select Reason for Rejection <span className="required">*</span></h2>
                            </div>

                            <div className="checkbox-group">
                                <label className="checkbox-card">
                                    <input type="checkbox" name="reason" value="1" onChange={handleRejectedReason} />
                                    <div className="checkbox-content">
                                        <div className="checkbox-title">
                                            <TriangleExclamation class_name={"text-red font-20"} />
                                            <h3 className='font-weight-200 color-white'>False/Misleading Data</h3>
                                        </div>
                                        <p className="checkbox-description font-16">Information provided appears to be inaccurate, fabricated, or intentionally misleading</p>
                                        <p className="color-gray">
                                            <Search /> &nbsp;
                                            <span className='font-14'>
                                                Includes discrepancies in amounts, dates, or personal information that don't match records
                                            </span>
                                        </p>
                                    </div>
                                </label>

                                <label className="checkbox-card">
                                    <input type="checkbox" name="reason" value="2" onChange={handleRejectedReason} />
                                    <div className="checkbox-content">
                                        <div className="checkbox-title">
                                            <FileCircleXmark class_name={"text-red font-20"} />
                                            <h3 className='font-weight-200 color-white'>Proof Invalid/Not Acceptable</h3>
                                        </div>
                                        <p className="checkbox-description font-16">Submitted documents do not meet quality standards or authenticity requirements</p>
                                        <p className="color-gray">
                                            <ShieldHalved /> &nbsp;
                                            <span className='font-14'>
                                                Poor quality scans, altered documents, expired certificates, or non-compliant formats
                                            </span>
                                        </p>
                                    </div>
                                </label>

                                <label className="checkbox-card">
                                    <input type="checkbox" name="reason" value="3" onChange={handleRejectedReason} />
                                    <div className="checkbox-content">
                                        <div className="checkbox-title">
                                            <Hammer class_name={"font-20 text-red"} />
                                            <h3 className='color-white font-weight-200'>Non-compliance with Policy</h3>
                                        </div>
                                        <p className="checkbox-description font-16">Submission violates company tax policy or statutory compliance requirements</p>
                                        <p className="color-gray">
                                            <BookOpen /> &nbsp;
                                            <span className='font-14'>
                                                Exceeds policy limits, claims unauthorized deductions, or violates approval workflows
                                            </span>
                                        </p>
                                    </div>
                                </label>

                                <label className="checkbox-card">
                                    <input type="checkbox" name="reason" value="4" onChange={handleRejectedReason} id="other-checkbox" />
                                    <div className="checkbox-content">
                                        <div className="checkbox-title">
                                            <PencilLine class_name={"text-red font-20"} />
                                            <h3 className='color-white font-weight-200'>Other</h3>
                                        </div>
                                        <p className="checkbox-description">Specify a custom reason for rejecting this Form 12BB submission</p>

                                        <input
                                            name="otherIssueReject"
                                            value={updateStatus.otherIssueReject}
                                            onChange={handleInputChange}
                                            type="text"
                                            className="universal-input border-radius-8px"
                                            placeholder="Enter specific reason for rejection (required when Other is selected)..."
                                            aria-label="Custom rejection reason"
                                        />

                                    </div>
                                </label>

                                {/* <div className="other-input-wrapper">
                                    <input
                                        type="text"
                                        className="other-input"
                                        placeholder="Enter specific reason for rejection (required when Other is selected)..."
                                        aria-label="Custom rejection reason"
                                    />
                                </div> */}
                            </div>
                        </section>

                        <section>
                            <div className="section-header-purple d-flex align-items-center gap-2 mb-3 py-3">
                                <ClipboardList class_name={"text-purple"} />
                                <h3 className='color-white font-weight-200'>HR Justification <span className="required">*</span></h3>
                                <span className="color-gray font-weight-200 font-14">(Required for audit trail)</span>
                            </div>

                            <textarea
                                name="hrNotesReject"
                                value={updateStatus.hrNotesReject}
                                onChange={handleInputChange}
                                className="textarea color-white"
                                placeholder="Provide detailed justification for rejection. This will be included in the audit trail and employee notification. Be specific about what needs to be corrected for resubmission..."
                                rows="5"
                                maxlength="1000"
                                aria-label="HR justification for rejection"
                            ></textarea>


                            <div className="textarea-footer">
                                <label className="checkbox-inline">
                                    <input type="checkbox" name="ccNotesRejectEmployee" onChange={handleCheckBox} checked={updateStatus.ccNotesRejectEmployee === "1"} />
                                    <span>CC employee's manager on notification</span>
                                </label>
                                <label className="checkbox-inline">
                                    <input type="checkbox" name="escalateHrDirectorReject" onChange={handleCheckBox} checked={updateStatus.escalateHrDirectorReject === "1"} />
                                    <span>Escalate to HR Director</span>
                                </label>
                                <span className="char-count">0 / 1000 characters</span>
                            </div>
                        </section>

                        <div className="alert alert-impact">
                            <div className="alert-header">
                                <TriangleExclamation class_name={"text-red"} />
                                <h3>Rejection Impact Summary</h3>
                            </div>
                            <dl className="impact-list" style={{ marginLeft: "30px" }}>
                                <div className="impact-item d-flex align-items-center justify-content-between gap-2">
                                    <dt className='color-white font-weight-200'>Employee Status:</dt>
                                    <dd>
                                        <span className="status-badge status-warning">Under Review</span>
                                        <svg className="arrow-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                                            <line x1="5" y1="12" x2="19" y2="12" />
                                            <polyline points="12 5 19 12 12 19" />
                                        </svg>
                                        <span className="status-badge status-error">Rejected</span>
                                    </dd>
                                </div>
                                <div className="impact-item d-flex align-items-center justify-content-between gap-2">
                                    <dt className='color-white font-weight-200'>TDS Processing:</dt>
                                    <dd className="text-red">Reverts to default calculation</dd>
                                </div>
                                <div className="impact-item d-flex align-items-center justify-content-between gap-2">
                                    <dt className='color-white font-weight-200'>Current Month Impact:</dt>
                                    <dd className="value-amount">₹3,750 → ₹8,500 <span className="default-label">(default)</span></dd>
                                </div>
                                <div className="impact-item d-flex align-items-center justify-content-between gap-2">
                                    <dt className='color-white font-weight-200'>Resubmission Required:</dt>
                                    <dd className="yellow-text">Employee must start over</dd>
                                </div>
                                <div className="impact-item d-flex align-items-center justify-content-between gap-2">
                                    <dt className='color-white font-weight-200'>Notifications Sent:</dt>
                                    <dd className="text-info">Employee + Manager (if selected)</dd>
                                </div>
                            </dl>
                        </div>


                        <div className="audit-info d-flex align-items-center justify-content-between gap-2">
                            <div className='d-flex align-items-center gap-2'>
                                <ShieldHalved class_name={"color-gray"} />
                                <p>Rejection will be immediately logged in audit trail with full justification</p>
                            </div>
                            <div className='d-flex align-items-center gap-2'>
                                <button type='button' className='universal-sec-btn d-flex align-items-center gap-2' onClick={cancelFormSUbmission}> <Cross /> Cancel </button>
                                <button type='button' className='universal-btn d-flex align-items-center gap-2' onClick={submitStatus}> <CircleXmark /> Reject Form </button>
                            </div>
                        </div>


                    </div>
                }
            />
            {/* Penalty Impact Preview-------------------- */}
            <Dialog
                width="sm"
                isOpen={isImpact}
                closeOpenDialog={closeImpactDialog}
                submitForm={submitImpactForm}
                isHeader1={false}
                dialogTitle={
                    <div className='d-flex align-items-center gap-2'>
                        <span className='purple-icon-container'> <ChartLine class_name={"text-purple"} /> </span>
                        <div>
                            <h3 className='color-white font-weight-200'>Penalty Impact Preview</h3>
                        </div>
                    </div>
                }
                dialogTitleSec={""}
                buttonTitle={""}
                buttonTitleSec={""}
                isEdit={false}
                body={
                    <div className="form-wrapper">
                        <Row>
                            <Col sm="6">
                                <div className='setting-border height-auto p-3'>
                                    <h3 className='text-purple'><center>247</center></h3>
                                    <span className='color-gray font-weight-200'><center>Employees Affected</center></span>
                                </div>
                            </Col>

                            <Col sm="6">
                                <div className='setting-border height-auto p-3'>
                                    <h3 className='text-red'><center><RupeesIcon /> 24700</center></h3>
                                    <span className='color-gray font-weight-200'><center>Est. Total Deduction</center></span>
                                </div>
                            </Col>

                            <Col sm="12" className='mt-3'>
                                <div className='setting-border height-auto p-3'>
                                    <h3 className='color-white font-weight-200 mb-3' >Department Breakdown</h3>
                                    <div className='d-flex align-items-center justify-content-between gap-2 mb-2'>
                                        <span className='color-gray font-weight-200'>Engineering</span>
                                        <span className='color-white font-weight-200'>142 Employees - <RupeesIcon /> 14200</span>
                                    </div>

                                    <div className='d-flex align-items-center justify-content-between gap-2 mb-2'>
                                        <span className='color-gray font-weight-200'>Sales</span>
                                        <span className='color-white font-weight-200'>68 Employees - <RupeesIcon /> 6800</span>
                                    </div>

                                    <div className='d-flex align-items-center justify-content-between gap-2'>
                                        <span className='color-gray font-weight-200'>Marketing</span>
                                        <span className='color-white font-weight-200'>37 Employees - <RupeesIcon /> 3700</span>
                                    </div>
                                </div>
                            </Col>

                            <Col sm="12" className='mt-3'>
                                <div className='setting-border height-auto p-3'>
                                    <h3 className='color-white font-weight-200 mb-3' >Risk Assesment</h3>
                                    <div>
                                        <span className='color-gray font-14 font-weight-200'> <TriangleExclamation class_name={"yellow-text"} /> &nbsp; High penalty amount may affect employee satisfaction</span>
                                        <br /><br />
                                        <span className='color-gray font-14 font-weight-200'> <CircleInfo class_name={"text-info"} /> &nbsp; Consider implementing grace period for first-time offenders</span>
                                    </div>
                                </div>
                            </Col>

                            <div className='d-flex align-items-center justify-content-center gap-2 mt-3'>
                                <button type='button' className='universal-btn d-flex align-items-center justify-content-center gap-2' style={{ padding: "20px", width: "100%" }}> <Check /> Proceed with Rules </button>
                                <button type='button' className='universal-sec-btn d-flex align-items-center justify-content-center gap-2' style={{ padding: "20px", width: "40%" }}> <Cross /> Cancel </button>
                            </div>
                        </Row>

                    </div>
                }
            />
            {/* Penalty Impact Preview-------------------- */}
            <Dialog
                width="sm"
                isOpen={isApproved}
                closeOpenDialog={closeApproveDialog}
                submitForm={null}
                isHeader1={false}
                dialogTitle={
                    <div className='d-flex align-items-center gap-2'>
                        <span className='green-icon-container'> <CircleCheck class_name={"green-text"} /> </span>
                        <div>
                            <h3 className='color-white font-weight-200'>Approval</h3>
                        </div>
                    </div>
                }
                dialogTitleSec={""}
                buttonTitle={""}
                buttonTitleSec={""}
                isEdit={false}
                body={
                    <div className="form-wrapper">
                        <Row>
                            <Col sm="12">
                                <div className='setting-border height-auto p-3'>
                                    <h3 className='text-purple font-weight-200'><center>Do you want to Approve!</center></h3>
                                </div>
                            </Col>

                            <div className='d-flex align-items-center justify-content-center gap-2 mt-3'>
                                <button type='button' className='universal-btn d-flex align-items-center justify-content-center gap-2' style={{ padding: "20px", width: "100%" }} onClick={submitStatus}> <Check /> Yes </button>
                                <button type='button' className='universal-sec-btn d-flex align-items-center justify-content-center gap-2' style={{ padding: "20px", width: "40%" }} onClick={closeApproveDialog}> <Cross /> No </button>
                            </div>
                        </Row>

                    </div>
                }
            />
        </div>
    )
}

export default TdsDialoge