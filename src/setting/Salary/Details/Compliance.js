import { useState } from "react";
import { Form, Col, Row } from "react-bootstrap";
import { FiInfo } from "react-icons/fi";
import Select from "react-select";
import makeAnimated from "react-select/animated";
import FormControl from "@mui/material/FormControl";

const animatedComponents = makeAnimated();

const SalaryDetails = ({ onChange }) => {
  const contributions = [
    { value: "text 1", label: "text 1" },
    { value: "text 2", label: "text 2" },
    { value: "text 3", label: "text 3" },
  ];

  const [saveCompliances, setSaveCompliances] = useState({
    designationName: "",
    contributes: [],
  });

  const handleChange = (e) => {
    setSaveCompliances({
      ...saveCompliances,
      compliances: e,
    });
  };

  return (
    <>
      <div className="sub-title mt-5">
        <h1>Compliances</h1>
      </div>

      <div id="compliances">
        <Row>
          <Col sm="3" className="text-bold">
            Employer Contributions
          </Col>
          <Col sm="3" className="text-bold">
            Select Components
          </Col>
        </Row>

        <Row className="mt-4">
          <Col className="color-gray" sm="3">
            Employer PF Contribution
          </Col>
          <Col sm="3">
            <Form.Group>
              <FormControl style={{ width: "100%" }} required>
                <Select
                  closeMenuOnSelect={false}
                  components={animatedComponents}
                  value={saveCompliances.compliances}
                  isMulti
                  options={contributions}
                  onChange={handleChange}
                />
              </FormControl>
            </Form.Group>
          </Col>
        </Row>

        <Row className="mt-2">
          <Col className="color-gray" sm="3">
            Employer ESI Contribution
          </Col>
          <Col sm="3">
            <Form.Group>
              <FormControl style={{ width: "100%" }} required>
                <Select
                  closeMenuOnSelect={false}
                  components={animatedComponents}
                  value={saveCompliances.contributes}
                  isMulti
                  options={contributions}
                  onChange={handleChange}
                />
              </FormControl>
            </Form.Group>
          </Col>
        </Row>

        <Row className="mt-2">
          <Col className="color-gray" sm="3">
            Professional Tax
          </Col>
          <Col sm="3">
            <Form.Group className="color-gray">
              You can see this at staff level
            </Form.Group>
          </Col>
        </Row>

        <Row className="mt-4">
          <Col className="color-gray" sm="3">
            Employer LWF
          </Col>
          <Col sm="3">
            <Form.Group className="color-gray">
              You can see this at staff level
            </Form.Group>
          </Col>
        </Row>

        <Row className="mt-4">
          <Col className="color-gray" sm="3">
            TDS
          </Col>
          <Col sm="3">
            <Form.Group className="color-gray">
              System Calculated <FiInfo className="info-icon" />
            </Form.Group>
          </Col>
        </Row>
      </div>
    </>
  );
};

export default SalaryDetails;
