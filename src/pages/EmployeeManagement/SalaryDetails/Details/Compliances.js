import { useEffect, useState } from "react";
import { Form, Col, Row } from "react-bootstrap";
import { FiInfo } from "react-icons/fi";
import makeAnimated from "react-select/animated";

const Compliances = ({ data = {} }) => {
  const [saveCompliances, setSaveCompliances] = useState({
    designationName: "",
    contributes: [],

    costToCompany: "",
    employeeEsiPercent: "",
    employeePf: "",
    employerEdli: "",
    employerEsi: "",
    employerPf: "",
    grossSalary: "",
    netSalary: "",
  });

  useEffect(() => {
    setSaveCompliances((pre) => ({
      ...pre,
      costToCompany: data.costToCompany,
      employeeEsiPercent: data.employeeEsiPercent,
      employeePf: data.employeePf,

      employerEdli: data.employerEdli,
      employerEsi: data.employerEsi,
      employerPf: data.employerPf,

      grossSalary: data.grossSalary,
      netSalary: data.netSalary,
    }));
  }, [data]);

  const handleChange = (e) => {
    setSaveCompliances({
      ...saveCompliances,
      compliances: e,
    });
  };

  return (
    <>
      <div className="sub-title mt-5">
        <h1></h1>
      </div>

      <div id="compliances">
        <Row className="mt-4">
          <Col sm="3" className="text-bold">
            Employee Contributions
          </Col>
          <Col sm="3" className="text-bold">
            Select Components
          </Col>
          <Col sm="3" className="text-bold"></Col>
          <Col sm="3" className="text-bold">
            {/* Amount */}
          </Col>
        </Row>

        <Row className="mt-4">
          <Col style={{ color: "gray" }} sm="3">
            Employee PF Contribution
          </Col>
          <Col sm="3">
            <Form.Group>
              <Form.Control
                style={{ color: "gray" }}
                value={"On Attendance"}
                onChange={handleChange}
                readOnly
              />
              {/* <Form.Select
                style={{ color: "gray" }}
                value={saveCompliances.compliances}
                onChange={handleChange}
              >
                <option value={""}>Select PF</option>
                <option value={"pf"}>PF</option>
              </Form.Select> */}
            </Form.Group>
          </Col>
          <Col sm="3"></Col>
          <Col sm="2">
            {/* <Form.Group>
              <Form.Control
                type="number"
                placeholder="0"
                onChange={handleChange}
                value={saveCompliances.employeePf}
                readOnly
              />
            </Form.Group> */}
          </Col>
        </Row>

        <Row className="mt-2">
          <Col style={{ color: "gray" }} sm="3">
            Employee ESI Contribution
          </Col>
          <Col sm="3">
            <Form.Group>
              <Form.Control
                style={{ color: "gray" }}
                value={"On Attendance"}
                onChange={handleChange}
                readOnly
              />
              {/* <Form.Select
                style={{ color: "gray" }}
                value={saveCompliances.compliances}
                onChange={handleChange}
              >
                <option value={""}>Select ESI</option>
                <option value={"ESI"}>ESI</option>
              </Form.Select> */}
            </Form.Group>
          </Col>
          <Col sm="3"></Col>
          <Col sm="2">
            <Form.Group>
              {/* <Form.Control
                type="number"
                placeholder="0"
                onChange={handleChange}
                value={saveCompliances.employeeEsiPercent}
                readOnly
              /> */}
            </Form.Group>
          </Col>
        </Row>
        {/* Professional Tax */}
        {/* <Row className="mt-2">
          <Col style={{ color: "gray" }} sm="3">
            Professional Tax
          </Col>
          <Col sm="3">
            <Form.Group>
              <Form.Control
                style={{ color: "gray" }}
                value={"On Attendance"}
                onChange={handleChange}
                readOnly
              /> */}
        {/* <Form.Select
                      style={{ color: "gray" }}
                      value={saveCompliances.compliances}
                      onChange={handleChange}
                    >
                      <option value={""}>Select TAX</option>
                      <option value={"TAX"}>TAX</option>
                    </Form.Select> */}
        {/* </Form.Group>
          </Col>
          <Col sm="3"></Col>
          <Col sm="2">
            <Form.Group>
              <Form.Control
                type="number"
                placeholder="0"
                onChange={handleChange}
              />
            </Form.Group>
          </Col>
        </Row> */}

        {/* <Row className="mt-2">
          <Col style={{ color: "gray" }} sm="3">
            Employee LWF
          </Col>
          <Col sm="3">
            <Form.Group>
              <Form.Select
                style={{ color: "gray" }}
                value={saveCompliances.compliances}
                onChange={handleChange}
              >
                <option value={""}>Select LWF</option>
                <option value={"LWF"}>LWF</option>
              </Form.Select>
            </Form.Group>
          </Col>
          <Col sm="3"></Col>
          <Col sm="2">
            <Form.Group>
              <Form.Control
                type="number"
                placeholder="0"
                onChange={handleChange}
              />
            </Form.Group>
          </Col>
        </Row> */}

        <Row className="mt-4">
          <Col style={{ color: "gray" }} sm="3">
            TDS
          </Col>
          <Col sm="3">
            <Form.Group style={{ color: "gray" }}>
              System Calculated <FiInfo className="info-icon" />
            </Form.Group>
          </Col>
        </Row>

        {/* ------------------------------ */}
        <Row className="mt-4">
          <Col sm="3" className="text-bold">
            Employer Contributions
          </Col>
          <Col sm="3" className="text-bold">
            Select Components
          </Col>
          <Col sm="3" className="text-bold">
            {/* Included in CTC */}
          </Col>
          <Col sm="3" className="text-bold">
            {/* Amount */}
          </Col>
        </Row>

        <Row className="mt-4">
          <Col style={{ color: "gray" }} sm="3">
            Employer PF Contribution
          </Col>
          <Col sm="3">
            <Form.Group>
              <Form.Control
                style={{ color: "gray" }}
                value={"On Attendance"}
                onChange={handleChange}
                readOnly
              />
              {/* <Form.Select
                style={{ color: "gray" }}
                value={saveCompliances.compliances}
                onChange={handleChange}
              >
                <option value={""}>Select PF</option>
                <option value={"pf"}>PF</option>
              </Form.Select> */}
            </Form.Group>
          </Col>
          <Col sm="3">
            {/* <Form.Group>
              <Form.Check onChange={handleChange} />
            </Form.Group> */}
          </Col>
          <Col sm="2">
            <Form.Group>
              {/* <Form.Control
                type="number"
                placeholder="0"
                onChange={handleChange}
                value={saveCompliances.employerPf}
                readOnly
              /> */}
            </Form.Group>
          </Col>
        </Row>

        <Row className="mt-2">
          <Col style={{ color: "gray" }} sm="3">
            PF EDLI & Admin Charges
          </Col>
          <Col sm="3">
            <Form.Group>
              <Form.Control
                style={{ color: "gray" }}
                value={"On Attendance"}
                onChange={handleChange}
                readOnly
              />
              {/* <Form.Select
                style={{ color: "gray" }}
                value={saveCompliances.compliances}
                onChange={handleChange}
              > */}
              {/* <option value={""}>Select PF EDLI</option>
                <option value={"ESI"}>ESI</option>
              </Form.Select> */}
            </Form.Group>
          </Col>
          <Col sm="3">
            {/* <Form.Group>
              <Form.Check onChange={handleChange} />
            </Form.Group> */}
          </Col>
          <Col sm="2">
            <Form.Group>
              {/* <Form.Control
                type="number"
                placeholder="0"
                onChange={handleChange}
                value={saveCompliances.employerEdli}
                readOnly
              /> */}
            </Form.Group>
          </Col>
        </Row>

        <Row className="mt-2">
          <Col style={{ color: "gray" }} sm="3">
            Employer ESI Contribution
          </Col>
          <Col sm="3">
            <Form.Group>
              <Form.Control
                style={{ color: "gray" }}
                // value={saveCompliances.compliances}
                value={"On Attendance"}
                onChange={handleChange}
                readOnly
              />
              {/* <option value={""}>Select ESI</option>
                <option value={"ESI"}>ESI</option>
              </Form.Select> */}
            </Form.Group>
          </Col>
          <Col sm="3">
            {/* <Form.Group>
              <Form.Check onChange={handleChange} />
            </Form.Group> */}
          </Col>
          <Col sm="2">
            <Form.Group>
              {/* <Form.Control
                type="number"
                placeholder="0"
                onChange={handleChange}
                value={saveCompliances.employerEsi}
                readOnly
              /> */}
            </Form.Group>
          </Col>
        </Row>

        {/* <Row className="mt-2">
          <Col style={{ color: "gray" }} sm="3">
            Employer LWF
          </Col>
          <Col sm="3">
            <Form.Group>
              <Form.Select
                style={{ color: "gray" }}
                value={saveCompliances.compliances}
                onChange={handleChange}
              >
                <option value={""}>Select LWF</option>
                <option value={"LWF"}>LWF</option>
              </Form.Select>
            </Form.Group>
          </Col>
          <Col sm="3">
            <Form.Group>
              <Form.Check onChange={handleChange} />
            </Form.Group>
          </Col>
          <Col sm="2">
            <Form.Group>
              <Form.Control
                type="number"
                placeholder="0"
                onChange={handleChange}
              />
            </Form.Group>
          </Col>
        </Row> */}
      </div>
    </>
  );
};

export default Compliances;
