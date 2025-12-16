import "./SalaryDetails.css";
import { lazy, useCallback, useEffect, useState } from "react";
import ButtonCom from "../../../components/button/button";
import { Form, Row, Col } from "react-bootstrap";
import {
  getPayrollModelListPath,
  calculatePayrollPath,
} from "../../../services/config";
import { useDispatch, useSelector } from "react-redux";
import {
  commonGetData,
  commonSaveData,
  initCommonState,
} from "../../../redux/slices/commonSlice";
import { getPayrollModuleList } from "../../../redux/slices/payrollSlice";
import { ToastContainer, toast } from "react-toastify";
import { PDFDownloadLink } from '@react-pdf/renderer';
import WageSlip from "../../../components/PDF/WageSlip"


const Earning = lazy(() => import("./Details/Earning"));
const Compliance = lazy(() => import("./Details/Compliances"));
const Deduction = lazy(() => import("./Details/Deductions"));
const SalaryDetails = () => {
  const user = localStorage.getItem("user_data")
    ? JSON.parse(localStorage.getItem("user_data"))
    : [];
  const dispatch = useDispatch();
  const commonStore = useSelector((state) => state.common);
  const payrollListStore = useSelector((state) => state.payroll);

  const [state, setState] = useState({
    payrollList: [],
    month: "",
    payrollType: "",
    ctc: "",
    data: {},
  });

  const getPayrollList = useCallback(() => {
    const path = getPayrollModelListPath + user.user_id;
    dispatch(getPayrollModuleList(path));
  }, []);

  useState(() => {
    getPayrollList();
  }, []);

  const handleMonth = (e) => {
    setState((pre) => ({
      ...pre,
      month: e.target.value,
    }));
    const data = {
      path: calculatePayrollPath,
      data: {
        userId: user.user_id,
        payrollModelId: state.payrollModelId,
        ctc: state.ctc,
        payrollType: state.payrollType,
      },
    };
    dispatch(commonSaveData(data));
  };

  const handleSalaryType = (e) => {
    setState((pre) => ({
      ...pre,
      payrollType: e.target.value,
    }));
    if (state.ctc && state.payrollModelId) {
      const data = {
        path: calculatePayrollPath,
        data: {
          userId: user.user_id,
          payrollModelId: state.payrollModelId,
          ctc: state.ctc,
          payrollType: e.target.value,
        },
      };
      dispatch(commonSaveData(data));
    } else {
      toast.error("Please select Salary Structure and CTC first to proceed");
    }
  };

  const handleSalaryStructure = (e) => {
    setState((pre) => ({
      ...pre,
      payrollModelId: e.target.value,
    }));
    if (state.ctc && state.payrollType) {
      const data = {
        path: calculatePayrollPath,
        data: {
          userId: user.user_id,
          payrollModelId: e.target.value,
          ctc: state.ctc,
          payrollType: state.payrollType,
        },
      };
      dispatch(commonSaveData(data));
    } else {
      toast.error("Please select Salary Type and CTC first to proceed");
    }
  };

  const handleCTC = (e) => {
    setState((pre) => ({
      ...pre,
      ctc: e.target.value,
    }));
    if (e.target.value.length > 3) {
      if (state.payrollModelId && state.payrollType) {
        const data = {
          path: calculatePayrollPath,
          data: {
            userId: user.user_id,
            payrollModelId: state.payrollModelId,
            ctc: e.target.value,
            payrollType: state.payrollType,
          },
        };
        dispatch(commonSaveData(data));
      } else {
        toast.error(
          "Please select Salary Type and Salary Structure first to proceed"
        );
      }
    }
  };

  useEffect(() => {
    if (payrollListStore.payrollModListSuccess) {
      setState((pre) => ({
        ...pre,
        payrollList: payrollListStore.payrollModListData || [],
      }));
    }
    if (payrollListStore.payrollModListError) {
    }

    if (commonStore.commonSuccess) {
      setState((pre) => ({
        ...pre,
        data: commonStore.commonData,
      }));
    }
    if (commonStore.commonError) {
      toast.error(commonStore.commonMessage);
    }
  }, [dispatch, commonStore, payrollListStore]);

  const [earnings, setEarnings] = useState([
    {
      id: "basic1",
      head: "Basic",
      calculation: "basic",
      amount: 0,
    },

    {
      id: "hra1",
      head: "HRA",
      calculation: "hra",
      amount: 0,
    },

    {
      id: "dearness1",
      head: "Dearness Allowance",
      calculation: "dearness",
      amount: 0,
    },
  ]);
  const addEarningField = (e) => {
    const { value, label } = e;
    setEarnings([
      ...earnings,
      {
        id: value,
        head: label,
        calculation: "",
        amount: 0,
      },
    ]);
  };
  const removeEarningFields = (e, index) => {
    e.preventDefault();
    const rows = [...earnings];
    rows.splice(index, 1);
    setEarnings(rows);
  };
  const handleEarningChanges = (index, e) => {
    const { name, value } = e.target;
    const list = [...earnings];
    list[index][name] = value;
    setEarnings(list);
  };

  const [deductions, setDeductions] = useState([]);
  const addDeductionsField = (e) => {
    const { value, label } = e;
    setDeductions([
      ...deductions,
      {
        id: value,
        head: label,
        calculation: "",
        amount: 0,
      },
    ]);
  };
  const removeDeductionsFields = (e, index) => {
    e.preventDefault();
    const rows = [...deductions];
    rows.splice(index, 1);
    setDeductions(rows);
  };
  const handleDeductionsChanges = (index, e) => {
    const { name, value } = e.target;
    const list = [...deductions];
    list[index][name] = value;
    setDeductions(list);
  };

  return (
    <div className="salary-details-container">
      <div className="page-top-bar">
        <h1>Salary Details</h1>
        <ButtonCom
          type="button"
          class_name={"p_btn"}
          text="Update Details"
          icon={null}
          width={""}
        />
      </div>

      <Form>
        <div className="page-body">
          <Row>
            <Col sm="3">
              <Form.Group>
                <Form.Label>Effective Month of Change</Form.Label>
                <Form.Control
                  type="month"
                  name="month"
                  value={state.month}
                  onChange={handleMonth}
                />
              </Form.Group>
            </Col>
            <Col sm="3">
              <Form.Group>
                <Form.Label>Salary Type</Form.Label>
                <Form.Select
                  name="payrollType"
                  value={state.payrollType}
                  onChange={handleSalaryType}
                  style={{ color: "gray" }}
                >
                  <option value="">Select Salary Type</option>
                  <option value="monthly">Per Month</option>
                  <option value="weekly">Per Week</option>
                </Form.Select>
              </Form.Group>
            </Col>
            <Col sm="3">
              <Form.Group>
                <Form.Label>Salary Structure</Form.Label>
                <Form.Select
                  name="payrollModelId"
                  value={state.payrollModelId}
                  onChange={handleSalaryStructure}
                  style={{ color: "gray" }}
                >
                  <option value="">Select Salary Structure</option>
                  {state.payrollList?.map((val, idx) => {
                    return (
                      <option value={val.payrollModelId} key={idx}>
                        {val.payrollModelName}
                      </option>
                    );
                  })}
                  {/* <option value="custom">Custom</option> */}
                </Form.Select>
              </Form.Group>
            </Col>
            <Col sm="2">
              <Form.Group>
                <Form.Label>CTC Amount</Form.Label>
                <Form.Control
                  type="number"
                  name="ctc"
                  value={state.ctc}
                  onChange={handleCTC}
                  placeholder="0"
                />
              </Form.Group>
            </Col>
          </Row>
        </div>

        <div className="page-body mt-1">
          <Earning
            data={state.data}
            earnings={earnings}
            addField={addEarningField}
            removeFields={removeEarningFields}
            handleChanges={handleEarningChanges}
          />
          <Compliance data={state.data} />
          <Deduction
            data={state.data}
            deductions={deductions}
            addField={addDeductionsField}
            removeFields={removeDeductionsFields}
            handleChanges={handleDeductionsChanges}
          />

          <div className="sub-title mt-5">
            <h1></h1>
          </div>
          <Row className="mt-4">
            <Col style={{ color: "gray" }} sm="3">
              Gross Salary
            </Col>
            <Col sm="3">
              <Form.Group>
                <Form.Control
                  style={{ color: "gray" }}
                  value={"On Attendance"}
                  readOnly
                />
              </Form.Group>
            </Col>
            <Col sm="3"></Col>
            <Col sm="2">
              <Form.Group>
                <Form.Control
                  type="number"
                  placeholder="0"
                  value={state.data.grossSalary}
                  readOnly
                />
              </Form.Group>
            </Col>
          </Row>

          <Row className="mt-4">
            <Col style={{ color: "gray" }} sm="3">
              Net Salary
            </Col>
            <Col sm="3">
              <Form.Group>
                <Form.Control
                  style={{ color: "gray" }}
                  value={"On Attendance"}
                  readOnly
                />
              </Form.Group>
            </Col>
            <Col sm="3"></Col>
            <Col sm="2">
              <Form.Group>
                <Form.Control
                  type="number"
                  placeholder="0"
                  value={state.data.netSalary}
                  readOnly
                />
              </Form.Group>
            </Col>
          </Row>

          <Row className="mt-4">
            <Col style={{ color: "gray" }} sm="3">
              Cost To Company
            </Col>
            <Col sm="3">
              <Form.Group>
                <Form.Control
                  style={{ color: "gray" }}
                  value={"On Attendance"}
                  readOnly
                />
              </Form.Group>
            </Col>
            <Col sm="3"></Col>
            <Col sm="2">
              <Form.Group>
                <Form.Control
                  type="number"
                  placeholder="0"
                  value={state.data.costToCompany}
                  readOnly
                />
              </Form.Group>
            </Col>
          </Row>

          <br />
          <br />
          <br />
          <br />
          <br />
          <br />
          <br />
          <br />
          <br />
          <br />
        </div>
      </Form>

      <ToastContainer
        position="top-right"
        autoClose={2000}
        className="toast-custom"
      />
    </div>
  );
};

export default SalaryDetails;

// "grossSalary": "11916.67",
// "netSalary": "11615.29",
// "totalEmployeeContributions": "301.38",
// "totalEmployerContributions": "900.29",
// "costToCompany": "12816.96",
// "basicPay": "1000.00",
// "hraPay": "4166.67",
// "employeePf": "12.00",
// "employeeEsiPercent": "0.75",
// "employerPf": "12.00",
// "employerEsi": "387.29",
// "employerEdli": "1.00",
// "allowanceList": [
//     {
//         "Special Allowance": "15|Percentage"
//     },
//     {
//         "Mobile Allowanc": "500|Fixed"
//     }
// ],
// "newAllowanceList": [
//     {
//         "Internet Allowance": "500|Fixed"
//     }
// ]
