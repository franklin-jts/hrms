import React, { useState } from 'react'
import { Col, Row } from 'react-bootstrap'
import { AgGridReact } from "ag-grid-react";
import CustomPagination from "../../../../../../../components/CustomPagination";
import { Calculator, CircleCheck, CircleInfo, FileCircleXmark, FileExcel, RefreshCw, ScaleBalanced } from '../../../../../../../components/icons/Icons';

const SlabWiseTds = ({ tdsEmpList, regimeType, setRegimeType, reviewTdsDeclaration, tdsCalculation }) => {

    const [gridApi, setGridApi] = useState(null);

    const onGridReady = (params) => {
        setGridApi(params.api);
    };

    const columnDefs = [
        {
            headerName: "Income Range",
            width: "250px",
            flex: "1",
            pinned: "left",
            cellRenderer: (rowData) => {
                return rowData.data.range || "-"
            },
        },
        {
            headerName: "Tax Rate (%)",
            width: "250px",
            cellRenderer: (rowData) => {
                return rowData.data.rate || "-"
            },
        },
        {
            headerName: "Portion Taxed",
            width: "220px",
            cellRenderer: (rowData) => {
                return rowData.data.incomeInSlab || "-"
            },
        },

        {
            headerName: "Tax for Slab",
            width: "220px",
            cellRenderer: (rowData) => {
                return rowData.data.taxInSlab || "-"
            },
        },

        {
            headerName: "Actions",
            width: "120px",
            pinned: "right",
            cellRenderer: (rowData) => {
                return <CircleInfo class_name={"text-purple"} />
            },
        },




    ];

    const paginationPageSize = 10;
    const paginationPageSizeSelector = [10, 20, 50, 100];

    return (
        <div className='scrol-x'>
            <Row>
                <Col sm="9" className='mt-3 scrol-x'>
                    <h3 className='color-white font-weight-200'>Slab-wise TDS Computation</h3>
                    <h3span className='color-gray font-weight-200'>Detailed tax calculation breakdown for current regime</h3span>

                    <div className='setting-border height-auto p-3 mt-4 mb-4' style={{ overflowX: "scroll" }}>
                        <h3 className='text-purple font-weight-200 font-18 mb-3'>Income Summary</h3>

                        <div className='d-flex align-items-center justify-content-around gap-3'>
                            <div>
                                <h3 className='color-white font-weight-200'>₹{tdsCalculation.annualSalary}</h3>
                                <span className='color-gray font-14 font-weight-200'>Gross Salary</span>
                            </div>

                            <div>
                                <h3 className='green-text font-weight-200'>₹{regimeType === "old" ? tdsCalculation?.tdsCalculation?.oldRegimeCalculation?.exemptions?.standardDeduction : tdsCalculation?.tdsCalculation?.newRegimeCalculation?.exemptions?.standardDeduction}</h3>
                                <span className='color-gray font-14 font-weight-200'>Standard Deduction</span>
                            </div>

                            <div>
                                <h3 className='text-info font-weight-200'>₹{regimeType === "old" ? tdsCalculation?.tdsCalculation?.oldRegimeCalculation?.totalDeductions : tdsCalculation?.tdsCalculation?.newRegimeCalculation?.totalDeductions}</h3>
                                <span className='color-gray font-14 font-weight-200'>Total Deduction</span>
                            </div>

                            <div>
                                <h3 className='text-purple font-weight-200'>₹{regimeType === "old" ? tdsCalculation?.tdsCalculation?.oldRegimeCalculation?.taxableIncome : tdsCalculation?.tdsCalculation?.newRegimeCalculation?.taxableIncome}</h3>
                                <span className='color-gray font-14 font-weight-200'>Taxable Income</span>
                            </div>
                        </div>
                    </div>

                    <div className='setting-border height-auto mb-4'>
                        <div className='p-3'>
                            <h3 className='text-purple font-weight-200'>Tax Slab Computation</h3>
                            <span className='color-gray font-weight-200 font-14'>Old Regime - AY 2024-25</span>
                        </div>

                        <div
                            className="ag-theme-quartz custom-grid mt-4 mb-4"
                            style={{ height: "calc(100vh - 353px)", width: "100%" }}
                        >
                            {/*  */}
                            <AgGridReact
                                rowData={Array.isArray(
                                    regimeType === "old" ? tdsCalculation?.tdsCalculation?.oldRegimeCalculation?.taxSlabsBreakDown
                                        :
                                        tdsCalculation?.tdsCalculation?.newRegimeCalculation?.taxSlabsBreakDown
                                ) ? regimeType === "old" ? tdsCalculation?.tdsCalculation?.oldRegimeCalculation?.taxSlabsBreakDown
                                    :
                                    tdsCalculation?.tdsCalculation?.newRegimeCalculation?.taxSlabsBreakDown : []}
                                columnDefs={columnDefs}
                                pagination={true}
                                paginationPageSize={paginationPageSize}
                                paginationPageSizeSelector={paginationPageSizeSelector}
                                onGridReady={onGridReady}
                            />
                        </div>
                        <div className="d-flex align-items-center justify-content-between custom-pagination" style={{ position: "relative", top: "-1px" }}>
                            {gridApi && <CustomPagination gridApi={gridApi} />}
                        </div>
                    </div>

                    <div className='setting-border height-auto mb-4 p-3'>
                        <h3 className='text-purple font-weight-200 mb-3'>Tax Slab Visualization</h3>

                        <div className='d-flex align-items-center justify-content-center gap-0'>
                            <div className='border-radius-8px badge-green-slab border-right-none ' style={{ width: "300px" }}>0%</div>
                            <div className='border-radius-8px badge-yellow-slab border-left-right-none ' style={{ width: "400px" }}>5%</div>
                            <div className='border-radius-8px badge-orange-slab border-left-none' style={{ width: "500px", borderLeft: "none" }}>20%</div>
                        </div>
                        <div className='d-flex align-items-center justify-content-between gap-3'>
                            <span className='font-12 font-weight-200 color-gray'>₹0</span>
                            <span className='font-12 font-weight-200 color-gray'>₹2.5L</span>
                            <span className='font-12 font-weight-200 color-gray'>₹5L</span>
                            <span className='font-12 font-weight-200 color-gray'>₹8.25L</span>
                            <span className='font-12 font-weight-200 color-gray'>₹10L</span>
                        </div>
                    </div>

                    <Row>
                        <Col sm="6" className='mb-4'>
                            <div className='setting-border height-auto p-3'>
                                <h3 className='text-purple font-weight-200 mb-4'>Final Tax Calculation</h3>

                                <div className='d-flex align-items-center justify-content-between gap-2 mb-4'>
                                    <span className='color-gray'>Tax Before Rebate</span>
                                    <span className='color-white'>₹77,500</span>
                                </div>

                                <div className='d-flex align-items-center justify-content-between gap-2 mb-4'>
                                    <span className='color-gray'>Rebate u/s 87A</span>
                                    <span className='green-text'>₹12,500</span>
                                </div>


                                <div className='d-flex align-items-center justify-content-between gap-2 mb-4'>
                                    <span className='color-gray'>Tax After Rebate</span>
                                    <span className='color-white'>₹65,000</span>
                                </div>

                                <div className='d-flex align-items-center justify-content-between gap-2 mb-4'>
                                    <span className='color-gray'>Health & Education Cess (4%)</span>
                                    <span className='text-info'>₹2,600</span>
                                </div>


                                <div className='badge-purple d-flex align-items-center justify-content-between gap-2 mb-4 border-radius-8px' style={{ height: "40px" }}>
                                    <span>Annual Tax Liability</span>
                                    <h3 className='font-weight-200'>₹67,600</h3>
                                </div>

                                <div className='badge-gray d-flex align-items-center justify-content-between gap-2 border-radius-8px' style={{ height: "40px", marginBottom: "38px" }}>
                                    <span className='color-white'>Annual Tax Liability</span>
                                    <h3 className='color-white font-weight-200'>₹5633</h3>
                                </div>
                            </div>
                        </Col>

                        <Col sm="6" className='mb-4'>
                            <div className='setting-border height-auto p-3'>
                                <h3 className='text-purple font-weight-200 mb-4'>System vs HR Override</h3>

                                <div className='setting-border height-auto mb-3 p-3'>
                                    <span className='color-gray'>System Calculated</span>
                                    <h3 className='color-white mb-2 mt-2 font-weight-200'>₹5,633</h3>
                                    <span className='color-gray font-14'>Monthly TDS</span>
                                </div>

                                <div className='setting-border height-auto mb-3 p-3'>
                                    <div className='d-flex align-items-center justify-content-between gap-2'>
                                        <span className='color-gray'>System Calculated</span>
                                        <span className='badge-yellow'>
                                            Δ ₹158
                                        </span>
                                    </div>

                                    <h3 className='yellow-text mb-2 mt-2 font-weight-200'>₹5,475</h3>
                                    <span className='color-gray font-14'>Monthly TDS</span>
                                </div>

                                <span className='badge-orange border-radius-8px' style={{ height: "40px" }}>
                                    <CircleInfo />   Medical reimbursement adjustment applied
                                </span>
                            </div>
                        </Col>
                    </Row>
                </Col>
                <Col sm="3" className='scrol-x'>
                    <div className='setting-border height-auto p-3'>
                        <h3 className='text-purple font-weight-200'>Tax Calculation Guide</h3>

                        <div className='setting-border height-auto p-3 mb-4 mt-4'>
                            <h3 className='font-weight-200 color-white mb-4'>Old Tax Regime</h3>

                            <div className='color-gray mb-2 font-14'>• Standard deduction of ₹50,000</div>
                            <div className='color-gray mb-2 font-14'>• All deductions under Chapter VI-A allowed</div>
                            <div className='color-gray mb-2 font-14'>• Section 87A rebate applicable up to ₹5L taxable income</div>
                            <div className='color-gray mb-2 font-14'>• Progressive tax slabs with rates: 0%, 5%, 20%, 30%</div>
                        </div>

                        <h3 className='color-white font-weight-200 mb-4'>Calculation Steps</h3>

                        <div className='setting-border height-auto p-3 mb-4 mt-4'>
                            <h3 className='text-purple font-weight-200  font-16 mb-4'>Step 1: Taxable Income</h3>

                            <div className='color-gray mb-2 font-14'>Gross - Standard Deduction - Exemptions - Deductions</div>
                            <div className='color-white mb-2 font-14'>₹12,50,000 - ₹50,000 - ₹1,80,000 - ₹3,75,000 = ₹8,25,000</div>
                        </div>

                        <div className='setting-border height-auto p-3 mb-4 mt-4'>
                            <h3 className='text-purple font-weight-200  font-16 mb-4'>Step 2: Slab-wise Tax</h3>

                            <div className='color-gray mb-2 font-14'>₹2.5L @ 0% = ₹0</div>
                            <div className='color-gray mb-2 font-14'>₹2.5L @ 5% = ₹12,500</div>
                            <div className='color-gray font-14'>₹3.25L @ 20% = ₹65,000</div>

                            <hr className='color-gray mb-2' />
                            <span className='color-white mb-2 font-14'>Total = ₹77,500</span>
                        </div>

                        <div className='setting-border height-auto p-3 mb-4 mt-4'>
                            <h3 className='text-purple font-weight-200  font-16 mb-4'>Step 3: Rebate & Cess</h3>

                            <div className='color-gray mb-2 font-14'>87A Rebate: ₹12,500</div>
                            <div className='color-gray mb-2 font-14'>Tax after rebate: ₹65,000</div>
                            <div className='color-gray font-14'>Cess @ 4%: ₹2,600</div>

                            <hr className='color-gray mb-2' />
                            <span className='color-white mb-2 font-14'>Final Tax = ₹67,600</span>
                        </div>

                        <h3 className='color-white font-weight-200 mb-4'>Key Insights</h3>

                        <div className='badge-green border-radius-8px d-flex flex-column align-items-start justify-content-start p-3 mb-4'>
                            <h3 className='font-weight-200 mb-1 d-flex align-items-center gap-1'>
                                <CircleCheck />
                                Rebate Eligible
                            </h3>

                            <span className='color-gray font-14'>Taxable income below ₹5L qualifies for full ₹12,500 rebate</span>
                        </div>

                        <div className='badge-skyblue border-radius-8px d-flex flex-column align-items-start justify-content-start p-3 mb-4'>
                            <h3 className='font-weight-200 mb-1 d-flex align-items-center gap-1'>
                                <CircleInfo />
                                Effective Rate
                            </h3>

                            <span className='color-gray font-14'>Overall tax rate: 8.2% of taxable income</span>
                        </div>

                        <div className='badge-purple border-radius-8px d-flex flex-column align-items-start justify-content-start p-3'>
                            <h3 className='font-weight-200 mb-1 d-flex align-items-center gap-1'>
                                <Calculator />
                                Optimization
                            </h3>

                            <span className='text-purple font-14'>Optimization</span>
                            <span className='color-gray font-14'>₹6,000</span>

                        </div>

                        <h3 className='color-white font-weight-200 mb-4 mt-4'>Quick Actions</h3>



                        <button className='universal-btn mb-2 d-flex align-items-center justify-content-center gap-2' style={{ width: "100%", height: "40px" }}> <RefreshCw /> Recalculate (T)</button>
                        <button className='universal-sec-btn mb-2 d-flex align-items-center justify-content-center gap-2' style={{ width: "100%", height: "40px" }}> <FileExcel /> Download XLSX</button>
                        <button className='universal-sec-btn mb-2 d-flex align-items-center justify-content-center gap-2' style={{ width: "100%", height: "40px" }}><ScaleBalanced /> Compare Regimes</button>
                    </div>
                </Col>
            </Row>

            <Row className='mb-4'>
                <Col sm="12">
                    <div className='setting-border height-auto d-flex alig-items-center justify-content-between gap-3 p-3'>
                        <div className='d-flex alig-items-center gap-3'>
                            <button className='universal-btn d-flex align-items-center justify-content-center gap-2'><Calculator /> Recalculate</button>
                            <button className='universal-sec-btn d-flex align-items-center justify-content-center gap-2'><FileCircleXmark /> Download Calc Sheet (XLSX)</button>
                        </div>
                        <div className='d-flex alig-items-center gap-3'>
                            <div className='d-flex align-items-center gap-2 color-white'>
                                <h3 className='badge-gray border-radius-8px'>T</h3> Recalculate
                            </div>
                            <div className='d-flex align-items-center gap-2 color-white'>
                                <h3 className='badge-gray border-radius-8px'>R</h3> Reset
                            </div>
                            <div className='d-flex align-items-center gap-2 color-white'>
                                <span>Last calculated:</span>
                                <span className='green-text'>Just now</span>
                            </div>
                        </div>
                    </div>
                </Col>
            </Row>
        </div>
    )
}

export default SlabWiseTds