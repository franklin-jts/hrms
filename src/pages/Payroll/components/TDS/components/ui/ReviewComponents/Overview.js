import React from 'react'
import { Col, Row } from 'react-bootstrap'
import { CircleMinus, ShieldHalved, RupeeSign } from "../../../../../../../components/icons/Icons";
import { getSumOfObjectValue } from '../../../../../../../services/commonServices';
import LeftSidebar from './LeftSidebar'
import RightSidebar from './RightSidebar'

const Overview = ({ tdsEmpList, regimeType, setRegimeType, reviewTdsDeclaration, tdsCalculation }) => {
    // Get the selected employee from localStorage (set when clicking Eye Icon in dashboard)
    const selectedEmployee = JSON.parse(localStorage.getItem("tdsUser") || "{}");

    // Fallback to first employee if no selection (should not happen when coming from Eye click)
    const currentEmployee = selectedEmployee?.staffId ? selectedEmployee : (tdsEmpList[0] || {});

    const staffId = currentEmployee.staffId;

    const handleChangeOldNewRegime = (type) => {
        setRegimeType(type);
    }

    // Safely get regime-specific data
    const getRegimeData = (path) => {
        if (!tdsCalculation?.tdsCalculation) return 0;
        
        const regimeKey = regimeType === "old" ? "oldRegimeCalculation" : "newRegimeCalculation";
        const regimeData = tdsCalculation.tdsCalculation[regimeKey];
        
        if (!regimeData) return 0;
        
        // Handle nested paths like exemptions.standardDeduction
        return path.split('.').reduce((obj, key) => (obj && obj[key] !== undefined) ? obj[key] : 0, regimeData);
    }

    const standardDeduction = getRegimeData('exemptions.standardDeduction');
    const totalExemptions = getSumOfObjectValue(getRegimeData('exemptions') || {});
    const totalDeductions = getRegimeData('totalDeductions');
    const taxableIncome = getRegimeData('taxableIncome');

    // Calculation steps for current regime
    const calculationSteps = regimeType === "old" 
        ? tdsCalculation?.tdsCalculation?.oldRegimeCalculation?.calculationSteps || []
        : tdsCalculation?.tdsCalculation?.newRegimeCalculation?.calculationSteps || [];

    return (
        <Row>
            {/* Uncomment if you want LeftSidebar back */}
            {/* <LeftSidebar 
                staffId={staffId} 
                regimeType={regimeType} 
                setRegimeType={setRegimeType} 
                reviewTdsDeclaration={reviewTdsDeclaration} 
                haldleChangeOldNewRegime={handleChangeOldNewRegime} 
            /> */}

            <Col sm="9" className="erd-main" style={{ paddingTop: "0" }}>
                <div className="erd-grid p-1">
                    <div className="erd-card erd-kpi">
                        <div className="erd-kpi-h d-flex align-items-center justify-content-between gap-3 color-gray font-weight-200">
                            Gross Salary <RupeeSign class_name={"text-purple"} />
                        </div>
                        <div className="erd-kpi-v text-purple">
                            ₹{tdsCalculation?.annualSalary || currentEmployee.annualSalary || 0}
                        </div>
                        <div className="erd-kpi-s">Annual CTC</div>
                    </div>

                    <div className="erd-card erd-kpi g">
                        <div className="erd-kpi-h d-flex align-items-center justify-content-between gap-3 color-gray font-weight-200">
                            Standard Deduction <CircleMinus class_name={"green-text"} /> 
                        </div>
                        <div className="erd-kpi-v green-text">₹{standardDeduction}</div>
                        <div className="erd-kpi-s">u/s 16(ia)</div>
                    </div>

                    <div className="erd-card erd-kpi t">
                        <div className="erd-kpi-h d-flex align-items-center justify-content-between gap-3 color-gray font-weight-200">
                            Total Exemptions <ShieldHalved class_name={"text-info"} /> 
                        </div>
                        <div className="erd-kpi-v text-info">₹{totalExemptions}</div>
                        <div className="erd-kpi-s">HRA + Others</div>
                    </div>

                    <div className="erd-card erd-list">
                        <div className="erd-card-h color-white font-weight-200">Deductions Claimed</div>
                        <ul>
                            {regimeType === "old" 
                                ? Object.entries(tdsCalculation?.tdsCalculation?.oldRegimeCalculation?.deductions || {}).map(([key, value]) => (
                                    <li className="color-white font-weight-200" key={key}>
                                        <span>{key}</span>
                                        <span>₹{value}</span>
                                    </li>
                                  ))
                                : Object.entries(tdsCalculation?.tdsCalculation?.newRegimeCalculation?.deductions || {}).map(([key, value]) => (
                                    <li className="color-white font-weight-200" key={key}>
                                        <span>{key}</span>
                                        <span>₹{value}</span>
                                    </li>
                                  ))
                            }
                            <li className="erd-total color-white font-weight-200">
                                <span>Total Deductions</span>
                                <span>₹{totalDeductions}</span>
                            </li>
                        </ul>
                    </div>

                    <div className="erd-card erd-list">
                        <div className="erd-card-h color-white font-weight-200 d-flex align-items-center gap-2">
                            Tax Calculation <span className="badge-skyblue p s ">Current: {regimeType.toUpperCase()}</span>
                        </div>
                        <ul>
                            {calculationSteps.map((item, idx) => (
                                <li className="color-white font-weight-200" key={idx}>
                                    <span>{item.label || "-"}</span>
                                    <span>₹{item.amount ?? item.deduction ?? "-"}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>

                <div className="erd-card erd-compare mt-3">
                    <div className="erd-card-h color-white font-weight-200">Regime Comparison (What-if Analysis)</div>
                    <div className="erd-compare-grid">
                        <div className="erd-compare-box">
                            <div className="erd-kpi-h color-white font-weight-200 d-flex align-items-center gap-2">
                                Old Regime {regimeType === "old" && <span className="badge-skyblue s">Current</span>}
                            </div>
                            <div className="erd-row color-white font-weight-200">
                                <span>Taxable Income</span>
                                <span>₹{tdsCalculation?.tdsCalculation?.oldRegimeCalculation?.taxableIncome || 0}</span>
                            </div>
                            <div className="erd-row color-white font-weight-200">
                                <span>Annual Tax</span>
                                <span>₹{tdsCalculation?.tdsCalculation?.oldRegimeCalculation?.totalTax || 0}</span>
                            </div>
                            <div className="erd-tag color-gray font-weight-200">
                                {regimeType === "old" ? "Currently Selected" : "Switch to Old"}
                            </div>
                        </div>

                        <div className="erd-compare-box">
                            <div className="erd-kpi-h color-white font-weight-200 d-flex align-items-center gap-2">
                                New Regime {regimeType === "new" && <span className="badge-skyblue s">Current</span>}
                            </div>
                            <div className="erd-row color-white font-weight-200">
                                <span>Taxable Income</span>
                                <span>₹{tdsCalculation?.tdsCalculation?.newRegimeCalculation?.taxableIncome || 0}</span>
                            </div>
                            <div className="erd-row color-white font-weight-200">
                                <span>Annual Tax</span>
                                <span>₹{tdsCalculation?.tdsCalculation?.newRegimeCalculation?.totalTax || 0}</span>
                            </div>
                            <div className="erd-tag color-gray font-weight-200">
                                {regimeType === "new" ? "Currently Selected" : "Switch to New"}
                            </div>
                        </div>
                    </div>
                </div>
            </Col>

            <RightSidebar 
                staffId={staffId} 
                reviewTdsDeclaration={reviewTdsDeclaration} 
                haldleChangeOldNewRegime={handleChangeOldNewRegime} 
            />
        </Row>
    )
}

export default Overview