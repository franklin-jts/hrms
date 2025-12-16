import { useState, useCallback, useEffect } from "react";
import { Form, Col, Row } from "react-bootstrap";
import { IoIosAdd } from "react-icons/io";
import { RiDeleteBin5Line } from "react-icons/ri";
import Select from "react-select";
import makeAnimated from "react-select/animated";
import FormControl from "@mui/material/FormControl";
import { useDispatch, useSelector } from "react-redux";
import { commonGetDataOne } from "../../../../redux/slices/commonSlice";
import { getDeductionListPath } from "../../../../services/config";

const animatedComponents = makeAnimated();
const SalaryDetails = ({
  data = {},
  deductions,
  addField,
  removeFields,
  handleChanges,
}) => {
  const dispatch = useDispatch();
  const commonState = useSelector((state) => state.common);
  const [deduction, setDeduction] = useState([]);
  const [newDeduction, setNewDeduction] = useState([]);
  const getDeduction = useCallback(() => {
    dispatch(commonGetDataOne(getDeductionListPath));
  }, []);

  useEffect(() => {
    getDeduction();
  }, []);

  useEffect(() => {
    const newAllowanceArray = data.newAllowanceList?.map((val, idx) => {
      const keys = Object.keys(val)[0];
      const calcArr = val[keys].split("|");
      return {
        id: idx + 1,
        head: keys,
        calculation: calcArr[0],
        calculationType: calcArr[1],
      };
    });
    setNewDeduction(newAllowanceArray);
  }, [data]);

  useEffect(() => {
    if (commonState.commonGetOneSuccess) {
      const newArr = commonState.commonGetOneData?.map((row) => {
        return { value: row.deductionId, label: row.deduction_name };
      });
      setDeduction(newArr);
    }
  }, [commonState.commonGetOneSuccess]);

  const [saveDeductionData, setSaveDeductionData] = useState({
    designationName: "",
    deductions: [],
  });

  return (
    <>
      <div className="sub-title mt-5">
        <h1>Deductions</h1>
      </div>

      <div id="deduction">
        <Row>
          <Col sm="3" className="text-bold">
            Heads
          </Col>
          <Col sm="3" className="text-bold">
            Calculations
          </Col>
          <Col sm="3"></Col>
          <Col sm="3" className="text-bold">
            Amount
          </Col>
        </Row>

        {/* {!deductions.length ? (
          <Row className="mt-3">
            <Col className="color-gray" sm="3">
              No Deductions Added
            </Col>
          </Row>
        ) : null} */}

        {newDeduction?.map((data, index) => {
          const { head, calculation, calculationType } = data;
          return (
            <Row className="mt-2" key={index}>
              <Col className="color-gray" sm="3">
                {head}
              </Col>
              <Col
                sm="3"
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: "10px",
                }}
              >
                <Form.Group style={{ width: "100%" }}>
                  <Form.Control
                    name="calculation"
                    value={"On Attendance"}
                    onChange={(e) => handleChanges(index, e)}
                    style={{ color: "gray" }}
                  />
                  {/* <option value=""> Select a value</option>
                    <option
                      value="basic"
                      selected={calculation == "basic" ? "selected" : null}
                    >
                      Basic Calculation
                    </option>
                    <option
                      value="hra"
                      selected={calculation == "hra" ? "selected" : null}
                    >
                      HRA Calculation
                    </option>
                    <option
                      value="dearness"
                      selected={calculation == "dearness" ? "selected" : null}
                    >
                      Dearness Calculation
                    </option>
                  </Form.Control> */}
                </Form.Group>
              </Col>
              <Col sm="3"></Col>
              <Col
                sm="2"
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: "10px",
                }}
              >
                <Form.Group
                  style={{
                    width: "100%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "flex-start",
                    gap: "5px",
                  }}
                >
                  <Form.Control
                    type="number"
                    placeholder="0"
                    value={calculation}
                  />
                  <label>{calculationType}</label>
                </Form.Group>
                {/* <Form.Group>
                  <Form.Control type="number" placeholder="0" />
                </Form.Group> */}

                {/* {deductions.length ? (
                  <RiDeleteBin5Line
                    className="remove-icon"
                    onClick={(e) => removeFields(e, index)}
                    style={{ cursor: "pointer", fontSize: "40px" }}
                  />
                ) : (
                  ""
                )} */}
              </Col>
            </Row>
          );
          return;
        })}

        {/* <Row className="mt-2">
          <Col className="remove title-flex" sm="3">
            <FormControl style={{ width: "100%" }} required>
              <Select
                closeMenuOnSelect={true}
                components={animatedComponents}
                value={saveDeductionData.deductions}
                options={deduction}
                onChange={addField}
                placeholder={
                  <div
                    className="add-text"
                    style={{ display: "flex", alignItems: "center" }}
                  >
                    <IoIosAdd className="add-icon" /> Add Deduction
                  </div>
                }
                style={{ border: "none" }}
              />
            </FormControl>
          </Col>
        </Row> */}
      </div>
    </>
  );
};

export default SalaryDetails;
