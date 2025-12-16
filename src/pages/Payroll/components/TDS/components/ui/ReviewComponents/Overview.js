import React  from 'react'
import LeftSidebar from './LeftSidebar'
import { Col, Row } from 'react-bootstrap'
import RightSidebar from './RightSidebar'
import { CircleMinus, ShieldHalved, RupeeSign } from "../../../../../../../components/icons/Icons";
import { getSumOfObjectValue } from '../../../../../../../services/commonServices';

const Overview = ({ tdsEmpList, regimeType, setRegimeType, reviewTdsDeclaration, tdsCalculation }) => {
    const staffId = JSON.parse(localStorage.getItem("tdsUser") || "{}")?.staffId ?? tdsEmpList[0].staffId

    const haldleChangeOldNewRegime = (type) => {
        setRegimeType(type)
    }

    

    return (
        <Row>
            {/* <LeftSidebar staffId={staffId} regimeType={regimeType} setRegimeType={setRegimeType} reviewTdsDeclaration={reviewTdsDeclaration} haldleChangeOldNewRegime={haldleChangeOldNewRegime} /> */}
            <Col sm="9" className="erd-main" style={{ paddingTop: "0" }}>
                <div className="erd-grid p-1">
                    <div className="erd-card erd-kpi">
                        <div className="erd-kpi-h d-flex align-items-center justify-content-between gap-3 color-gray font-weight-200">Gross Salary <RupeeSign class_name={"text-purple"} /></div>
                        <div className="erd-kpi-v text-purple">{tdsCalculation.annualSalary ?? 0}</div>
                        <div className="erd-kpi-s">Annual CTC</div>
                    </div>
                    <div className="erd-card erd-kpi g">
                        <div className="erd-kpi-h d-flex align-items-center justify-content-between gap-3 color-gray font-weight-200">Standard Deduction <CircleMinus class_name={"green-text"} /> </div>
                        <div className="erd-kpi-v green-text">₹{regimeType === "old" ? tdsCalculation?.tdsCalculation?.oldRegimeCalculation?.exemptions?.standardDeduction : tdsCalculation?.tdsCalculation?.newRegimeCalculation?.exemptions?.standardDeduction}</div>
                        <div className="erd-kpi-s">u/s 16(ia)</div>
                    </div>
                    <div className="erd-card erd-kpi t">
                        <div className="erd-kpi-h d-flex align-items-center justify-content-between gap-3 color-gray font-weight-200">Total Exemptions <ShieldHalved class_name={"text-info"} /> </div>
                        <div className="erd-kpi-v text-info">₹{getSumOfObjectValue(regimeType === "old" ? tdsCalculation?.tdsCalculation?.oldRegimeCalculation?.exemptions : tdsCalculation?.tdsCalculation?.newRegimeCalculation?.exemptions)}</div>
                        <div className="erd-kpi-s">HRA + Others</div>
                    </div>

                    <div className="erd-card erd-list">
                        <div className="erd-card-h color-white font-weight-200">Deductions Claimed</div>
                        <ul>
                            {
                                regimeType === "old" ?
                                    Object.entries(tdsCalculation?.tdsCalculation?.oldRegimeCalculation?.deductions || {}).map(([key, value]) => (
                                        <li className="color-white font-weight-200" key={key}><span>{key}</span><span>₹{value}</span></li>
                                    ))
                                    :
                                    Object.entries(tdsCalculation?.tdsCalculation?.newRegimeCalculation?.deductions || {}).map(([key, value]) => (
                                        <li className="color-white font-weight-200" key={key}><span>{key}</span><span>₹{value}</span></li>
                                    ))
                            }
                            {/* calculationSteps */}
                            <li className="erd-total color-white font-weight-200"><span>Total Deductions</span><span>₹{regimeType === "old" ? tdsCalculation?.tdsCalculation?.oldRegimeCalculation?.totalDeductions : tdsCalculation?.tdsCalculation?.newRegimeCalculation?.totalDeductions}</span></li>
                        </ul>
                    </div>

                    <div className="erd-card erd-list">
                        <div className="erd-card-h color-white font-weight-200 d-flex align-items-center gap-2">Tax Calculation <span className="badge-skyblue p s ">Old</span></div>
                        <ul>
                            {
                                regimeType === "old" ?
                                    tdsCalculation?.tdsCalculation?.oldRegimeCalculation?.calculationSteps.map((item, idx) => (
                                        <li className="color-white font-weight-200" key={idx}> <span>{item.label ?? "-"}</span><span>₹{item.amount ?? item.deduction ?? "-"}</span></li>
                                    ))
                                    :
                                    tdsCalculation?.tdsCalculation?.newRegimeCalculation?.calculationSteps.map((item, idx) => (
                                        <li className="color-white font-weight-200" key={idx}><span>{item.label ?? "-"}</span><span>₹{item.amount ?? item.deduction ?? "-"}</span></li>
                                    ))
                            }
                            {/* <li className="erd-total color-white font-weight-200"><span>Annual Tax</span><span>₹92,040</span></li>
                            <li className="erd-total subtle color-white font-weight-200"><span>Monthly TDS</span><span>₹7,670</span></li> */}
                        </ul>
                    </div>
                </div>

                {/* System vs HR Override */}
                {/* <div className="erd-card erd-compare mb-3 mt-3">
                    <div className="erd-card-h d-flex align-items-center justify-content-between gap-2">
                        <span className="color-white font-weight-200">System vs HR Override</span>
                        <span className="erd-diff">Difference: ₹2,360</span>
                    </div>
                    <div className="erd-compare-grid">
                        <div className="erd-compare-box">
                            <div className="erd-kpi-h color-white font-weight-200">System Calculated</div>
                            <div className="erd-kpi-v color-white">₹7,670</div>
                            <div className="erd-kpi-s color-gray">Monthly TDS</div>
                        </div>
                        <div className="erd-compare-box">
                            <div className="erd-kpi-h color-white font-weight-200">HR Override</div>
                            <div className="erd-kpi-v color-white">₹7,475</div>
                            <div className="erd-kpi-s color-gray">Reason: Medical reimbursement adjustment</div>
                        </div>
                    </div>
                </div> */}

                <div className="erd-card erd-compare mt-2">
                    <div className="erd-card-h color-white font-weight-200">Regime Comparison (What-if Analysis)</div>
                    <div className="erd-compare-grid">
                        <div className="erd-compare-box">
                            <div className="erd-kpi-h color-white font-weight-200 d-flex align-items-center gap-2">Old Regime <span className="badge-skyblue  s">Current</span></div>
                            <div className="erd-row color-white font-weight-200"><span>Taxable Income</span><span>₹{tdsCalculation?.tdsCalculation?.oldRegimeCalculation?.taxableIncome}</span></div>
                            <div className="erd-row color-white font-weight-200"><span>Annual Tax</span><span>₹92,040</span></div>
                            <div className="erd-tag color-gray font-weight-200">Take Home Impact: Higher</div>
                        </div>
                        <div className="erd-compare-box">
                            <div className="erd-kpi-h color-white font-weight-200">New Regime <span className="erd-link">Switch</span></div>
                            <div className="erd-row color-white font-weight-200"><span>Taxable Income</span><span>₹{tdsCalculation?.tdsCalculation?.newRegimeCalculation?.taxableIncome}</span></div>
                            <div className="erd-row color-white font-weight-200"><span>Annual Tax</span><span>₹1,56,000</span></div>
                            <div className="erd-tag bad color-gray font-weight-200">Take Home Impact: Lower</div>
                        </div>
                    </div>
                </div>
            </Col>
            <RightSidebar staffId={staffId} reviewTdsDeclaration={reviewTdsDeclaration} haldleChangeOldNewRegime={haldleChangeOldNewRegime} />
        </Row>
    )
}

export default Overview