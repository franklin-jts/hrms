import "../../style.css";
import { useState, useEffect, useCallback } from "react";
import { Col, Form, Row } from "react-bootstrap";
import ButtonCom from "../../../../components/button/button";
import { Link, useNavigate } from "react-router-dom";
import { HiArrowLongRight } from "react-icons/hi2";
import { MdClear } from "react-icons/md";
import PayrollCard from "../../../../components/PayrollCard/PayrollCard";
import Widgets from "../../../../components/Widgets/index";
import {
  fetchBranchData,
  initBranchState,
} from "../../../../redux/slices/branchSlice";
import {
  fetchDepartmentData,
  initDepartState,
} from "../../../../redux/slices/departmentSlice";
import {
  fetchData,
  initShiftState,
} from "../../../../redux/slices/shiftsSlice";
import {
  commonSaveData,
  initCommonState,
} from "../../../../redux/slices/commonSlice";
import { calculateEarnedSalaryPath } from "../../../../services/config";
import { useDispatch, useSelector } from "react-redux";
import { HasPermission } from "../../../../services/hasPermission";
import { useGlobalToast } from '../../../../stopOldToastGlobally.js';

const PayrollSummary = () => {
   const customToast = useGlobalToast();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem("user_data")) || {};

  const branchState = useSelector((state) => state.branch);
  const departState = useSelector((state) => state.department);
  const shiftState = useSelector((state) => state.shift);
  const commonStore = useSelector((state) => state.common);

  const [branch, setBranch] = useState([]);
  const [depart, setDepart] = useState([]);
  const [shift, setShift] = useState([]);
  const [maxMonth, setMaxMonth] = useState("");
  const [summary, setSummary] = useState({});

  const [state, setState] = useState({
    payrollMonth: "",
    branchId: "",
    shiftId: "",
    departmentId: "",
  });

  // Format currency helper
  const formatAmount = (amount) => {
    if (!amount || isNaN(amount)) return "-";
    return Number(amount).toLocaleString("en-IN", {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    });
  };

  const submitDataForSummary = useCallback(
    (date, branchId, shiftId, departmentId) => {
      if (!date) return;

      const payload = {
        path: calculateEarnedSalaryPath,
        data: {
          userId: user.user_id,
          selectedDate: `${date}-01`,
          branchId: branchId || undefined,
          shiftId: shiftId || undefined,
          departmentId: departmentId || undefined,
        },
      };

      dispatch(commonSaveData(payload));
    },
    [dispatch, user.user_id]
  );

  // Set current month as default
  useEffect(() => {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const currentMonth = `${year}-${month}`;

    setMaxMonth(currentMonth);
    setState((prev) => ({
      ...prev,
      payrollMonth: currentMonth,
    }));
    submitDataForSummary(currentMonth, "", "", "");
  }, [submitDataForSummary]);

  // Fetch dropdown data
  const getDropdownData = useCallback(() => {
    dispatch(fetchBranchData(user.user_id));
    dispatch(fetchDepartmentData(user.user_id));
    dispatch(fetchData(user.user_id));
  }, [dispatch, user.user_id]);

  useEffect(() => {
    getDropdownData();
  }, [getDropdownData]);

  // Populate dropdowns
  useEffect(() => {
    if (branchState.brnGetSuccess) {
      setBranch(branchState.brnGetData);
      dispatch(initBranchState());
    }
    if (departState.depGetSuccess) {
      setDepart(departState.depGetData);
      dispatch(initDepartState());
    }
    if (shiftState.shiftGetSuccess) {
      setShift(shiftState.shiftGetData);
      dispatch(initShiftState());
    }
  }, [
    branchState.brnGetSuccess,
    departState.depGetSuccess,
    shiftState.shiftGetSuccess,
    dispatch,
  ]);

  // Handle input changes
  const handleChange = ({ target: { name, value } }) => {
    const newState = { ...state, [name]: value };
    setState(newState);

    submitDataForSummary(
      name === "payrollMonth" ? value : state.payrollMonth,
      name === "branchId" ? value : state.branchId,
      name === "shiftId" ? value : state.shiftId,
      name === "departmentId" ? value : state.departmentId
    );
  };

  // Handle API response
  useEffect(() => {
    if (commonStore.commonSuccess && commonStore.commonData) {
      setSummary(commonStore.commonData);

      dispatch(initCommonState());
    }

    if (commonStore.commonError) {
      customToast.error(commonStore.commonMessage || "Failed to load payroll summary");
      dispatch(initCommonState());
    }
  }, [commonStore, dispatch]);

  // Clear all filters
  const clearFilter = () => {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const defaultMonth = `${year}-${month}`;

    setState({
      payrollMonth: defaultMonth,
      branchId: "",
      shiftId: "",
      departmentId: "",
    });

    submitDataForSummary(defaultMonth, "", "", "");
  };

  const navigateToRunPayroll = () => {
    navigate("/payroll#run-payroll");
  };

  const hasFiltersApplied =
    state.payrollMonth !== maxMonth ||
    state.branchId ||
    state.shiftId ||
    state.departmentId;

  const summaryData = summary.summary || {};
  const earnings = summary.earnings || {};
  const statutory = summary.statutory || {};
  const loans = summary.loans || {};

  return (
    <div className="mt-2">
      <Widgets
        body={
          <div className="px-1">
            <div
              style={{ marginTop: "-20px" }}
              className="d-flex align-items-center justify-content-between flex-wrap gap-3 mb-3"
            >
              <Form className="d-flex flex-wrap align-items-center gap-3">
                <Form.Group>
                  <Form.Control
                    type="month"
                    name="payrollMonth"
                    value={state.payrollMonth}
                    max={maxMonth}
                    onChange={handleChange}
                    className="universal-input"
                  />
                </Form.Group>

                <Form.Group>
                  <Form.Select
                    name="branchId"
                    value={state.branchId}
                    onChange={handleChange}
                    className="universal-input"
                    style={{ minWidth: "180px" }}
                  >
                    <option value="">All Branches</option>
                    {branch.map((b) => (
                      <option key={b.branchId} value={b.branchId}>
                        {b.branch_name}
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>

                <Form.Group>
                  <Form.Select
                    name="shiftId"
                    value={state.shiftId}
                    onChange={handleChange}
                    className="universal-input"
                    style={{ minWidth: "180px" }}
                  >
                    <option value="">All Shifts</option>
                    {shift.map((s) => (
                      <option key={s.shiftId} value={s.shiftId}>
                        {s.shiftName}
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>

                <Form.Group>
                  <Form.Select
                    name="departmentId"
                    value={state.departmentId}
                    onChange={handleChange}
                    className="universal-input"
                    style={{ minWidth: "180px" }}
                  >
                    <option value="">All Departments</option>
                    {depart.map((d) => (
                      <option key={d.departmentId} value={d.departmentId}>
                        {d.department_name}
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>

                {hasFiltersApplied && (
                  <button
                    type="button"
                    className="clear btn btn-outline-secondary d-flex align-items-center gap-1"
                    onClick={clearFilter}
                  >
                    <MdClear /> Clear Filters
                  </button>
                )}
              </Form>

              {HasPermission("Run Payroll", "view") && (
                <button
                  className="universal-btn"
                  style={{ height: "40px" }}
                  onClick={navigateToRunPayroll}
                >
                  Finalize Payroll
                </button>
              )}
            </div>

            {/* Summary Cards */}
            <Row className="mt-3">
              <Col sm="4">
                <PayrollCard
                  title="Total Payroll"
                  subTitle="Staff"
                  subTitleValue={summaryData.actualStaffCount || 0}
                  amount={summaryData.OverAllNetSalary || 0}
                  dotClassName="inner-dot-primary"
                />
              </Col>
              <Col sm="4">
                <PayrollCard
                  title="Paid"
                  subTitle="Staff"
                  subTitleValue={summaryData.paidStaffCount || "-"}
                  amount={summaryData.paidAmount || "-"}
                  dotClassName="inner-dot-success"
                />
              </Col>
              <Col sm="4">
                <PayrollCard
                  title="Pending"
                  subTitle="Staff"
                  subTitleValue={summaryData.pendingStaffCount || "-"}
                  amount={summaryData.pendingAmount || "-"}
                  dotClassName="inner-dot-warning"
                />
              </Col>
            </Row>

            {/* Earning Details */}
            <Row className="mt-4">
              <Col sm="6">
                <h4 className="color-white mb-3">Earning Details</h4>
                <table className="payroll-sum-table w-100">
                  <thead>
                    <tr>
                      <th>Earning Types</th>
                      <th>No of Staff</th>
                      <th>Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>Work Basis Payment</td>
                      <td>{earnings.workBasisStaff || "-"}</td>
                      <td>₹{formatAmount(earnings.workBasisAmount)}</td>
                    </tr>
                    <tr>
                      <td>Incentives</td>
                      <td>{earnings.incentiveStaff || "-"}</td>
                      <td>₹{formatAmount(earnings.incentiveAmount)}</td>
                    </tr>
                    <tr>
                      <td>Reimbursement</td>
                      <td>{earnings.reimbursementStaff || "-"}</td>
                      <td>₹{formatAmount(earnings.reimbursementAmount)}</td>
                    </tr>
                    <tr>
                      <td>Overtime Pay</td>
                      <td>{earnings.overtimeStaff || "-"}</td>
                      <td>₹{formatAmount(earnings.overtimeAmount)}</td>
                    </tr>
                    <tr>
                      <td>Other Earnings</td>
                      <td>{earnings.otherEarningsStaff || "-"}</td>
                      <td>₹{formatAmount(earnings.otherEarningsAmount)}</td>
                    </tr>
                  </tbody>
                  <tfoot>
                    <tr>
                      <td colSpan={2} className="fw-bold">Total Earnings</td>
                      <td className="fw-bold">₹{formatAmount(earnings.totalEarnings)}</td>
                    </tr>
                  </tfoot>
                </table>
              </Col>

              {/* Statutory Compliance */}
              <Col sm="6">
                <h4 className="color-white mb-3">Statutory Compliance Details</h4>
                <table className="payroll-sum-table w-100">
                  <thead>
                    <tr>
                      <th>Compliance</th>
                      <th>Employer</th>
                      <th>Employee</th>
                      <th>EDLI/Admin</th>
                      <th>Staff</th>
                      <th>Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>Provident Fund (PF)</td>
                      <td>₹{formatAmount(statutory.pfEmployer)}</td>
                      <td>₹{formatAmount(statutory.pfEmployee)}</td>
                      <td>₹{formatAmount(statutory.pfAdmin)}</td>
                      <td>{statutory.pfStaff || "-"}</td>
                      <td>₹{formatAmount(statutory.pfTotal)}</td>
                    </tr>
                    <tr>
                      <td>ESI</td>
                      <td>₹{formatAmount(statutory.esiEmployer)}</td>
                      <td>₹{formatAmount(statutory.esiEmployee)}</td>
                      <td>-</td>
                      <td>{statutory.esiStaff || "-"}</td>
                      <td>₹{formatAmount(statutory.esiTotal)}</td>
                    </tr>
                    <tr>
                      <td>Labour Welfare Fund</td>
                      <td>₹{formatAmount(statutory.lwfEmployer)}</td>
                      <td>₹{formatAmount(statutory.lwfEmployee)}</td>
                      <td>-</td>
                      <td>{statutory.lwfStaff || "-"}</td>
                      <td>₹{formatAmount(statutory.lwfTotal)}</td>
                    </tr>
                    <tr>
                      <td>Professional Tax</td>
                      <td>-</td>
                      <td>₹{formatAmount(statutory.ptAmount)}</td>
                      <td>-</td>
                      <td>{statutory.ptStaff || "-"}</td>
                      <td>₹{formatAmount(statutory.ptAmount)}</td>
                    </tr>
                    <tr>
                      <td>TDS</td>
                      <td>-</td>
                      <td>₹{formatAmount(statutory.tdsAmount)}</td>
                      <td>-</td>
                      <td>{statutory.tdsStaff || "-"}</td>
                      <td>₹{formatAmount(statutory.tdsAmount)}</td>
                    </tr>
                  </tbody>
                  <tfoot>
                    <tr>
                      <td colSpan={5} className="fw-bold">Total Statutory</td>
                      <td className="fw-bold">₹{formatAmount(statutory.totalStatutory)}</td>
                    </tr>
                  </tfoot>
                </table>
              </Col>
            </Row>

            {/* Loan Amount */}
            <Row className="mt-4">
              <Col sm="12">
                <h4 className="color-white mb-3">Loan Summary</h4>
                <table className="payroll-sum-table w-100">
                  <thead>
                    <tr>
                      <th>Loan Type</th>
                      <th>No of Staff</th>
                      <th>Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>Loan Given</td>
                      <td>{loans.givenStaff || "-"}</td>
                      <td>₹{formatAmount(loans.givenAmount)}</td>
                    </tr>
                    <tr>
                      <td>Loan Recovered</td>
                      <td>{loans.recoveredStaff || "-"}</td>
                      <td>₹{formatAmount(loans.recoveredAmount)}</td>
                    </tr>
                    <tr>
                      <td>Pending Loan Balance</td>
                      <td>{loans.pendingStaff || "-"}</td>
                      <td>₹{formatAmount(loans.pendingAmount)}</td>
                    </tr>
                  </tbody>
                  <tfoot>
                    <tr>
                      <td colSpan={2} className="fw-bold">Net Loan Impact</td>
                      <td className="fw-bold">₹{formatAmount(loans.netImpact)}</td>
                    </tr>
                  </tfoot>
                </table>
              </Col>
            </Row>
          </div>
        }
      />
    </div>
  );
};

export default PayrollSummary;