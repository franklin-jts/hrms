import { useState, useEffect, useCallback } from "react";
import { Form, Col, Row } from "react-bootstrap";
import { IoIosAdd } from "react-icons/io";
import { RiDeleteBin5Line } from "react-icons/ri";
import Select from "react-select";
import makeAnimated from "react-select/animated";
import FormControl from "@mui/material/FormControl";
import { useDispatch, useSelector } from "react-redux";
import { commonGetData } from "../../../redux/slices/commonSlice";
import { getAllowanceListPath } from "../../../services/config";

const animatedComponents = makeAnimated();

const SalaryDetails = ({ earnings, addField, removeFields, handleChanges }) => {
  const dispatch = useDispatch();
  const commonState = useSelector((state) => state.common);
  const [allowance, setAllowance] = useState([]);

  const getAllowance = useCallback(() => {
    dispatch(commonGetData(getAllowanceListPath));
  }, []);

  useEffect(() => {
    getAllowance();
  }, []);

  useEffect(() => {
    if (commonState.commonGetSuccess) {
      const newArr = commonState.commonGetData?.map((row) => {
        return { value: row.allowanceId, label: row.allowance_name };
      });
      setAllowance(newArr);
    }
  }, [commonState.commonGetSuccess]);

  const [saveData, setSAveData] = useState({
    designationName: "",
    contributes: [],
  });

  return (
    <>
      <div className="sub-title">
        <h1>Earnings</h1>
      </div>

      <div id="earning">
        {earnings.map((data, index) => {
          const { head, calculation } = data;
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
                  <Form.Select
                    name="calculation"
                    value={calculation}
                    onChange={(e) => handleChanges(index, e)}
                    style={{ color: "gray" }}
                  >
                    <option value=""> Select a value</option>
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
                  </Form.Select>
                </Form.Group>

                {index !== 0 && index !== 1 && index !== 2 ? (
                  <RiDeleteBin5Line
                    className="remove-icon"
                    onClick={(e) => removeFields(e, index)}
                    style={{ cursor: "pointer" }}
                  />
                ) : (
                  ""
                )}
              </Col>
            </Row>
          );
          return;
        })}

        <Row className="mt-2">
          <Col className="remove title-flex" sm="3">
            <FormControl style={{ width: "100%" }} required>
              <Select
                closeMenuOnSelect={true}
                components={animatedComponents}
                value={saveData.contributes}
                options={allowance}
                onChange={addField}
                placeholder={
                  <div
                    className="add-text"
                    style={{ display: "flex", alignItems: "center" }}
                  >
                    <IoIosAdd className="add-icon" /> Add Allowance
                  </div>
                }
                style={{ border: "none" }}
              />
            </FormControl>
          </Col>
        </Row>
      </div>
    </>
  );
};

export default SalaryDetails;
