import { useCallback, useEffect, useState } from "react";
import "./AddStaff.css";
import { Link, useNavigate } from "react-router-dom";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import { Row, Col, Form, InputGroup, Button } from "react-bootstrap";
import Modal from "react-bootstrap/Modal";
import { ToastContainer, toast } from "react-toastify";
import Switch from "@mui/material/Switch";

import FormControl from "@mui/material/FormControl";
import Select from "react-select";
import makeAnimated from "react-select/animated";
import { useDispatch, useSelector } from "react-redux";
import {
  createEmployee,
  initEmpState,
} from "../../../redux/slices/employeeSlice";
import {
  fetchBranchData,
  initBranchState,
} from "../../../redux/slices/branchSlice";
import {
  fetchDepartmentData,
  initDepartState,
} from "../../../redux/slices/departmentSlice";
import {
  commonGetData,
  initCommonState,
} from "../../../redux/slices/commonSlice";
import {
  fetchDesignationList,
  initDesigState,
} from "../../../redux/slices/designationSlice";
import { getEmployerIdListPath } from "../../../services/config";
import { HasPermission } from "../../../services/hasPermission";

const animatedComponents = makeAnimated();

const AddStaff = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const employeeState = useSelector((state) => state.employee);
  const designationStore = useSelector((state) => state.designation);
  const [checked, setChecked] = useState(false);

  const user = localStorage.getItem("user_data")
    ? JSON.parse(localStorage.getItem("user_data"))
    : null;
  const geDataLists = useCallback(() => {
    dispatch(fetchBranchData(user.user_id));
    dispatch(fetchDepartmentData(user.user_id));

    dispatch(commonGetData(`${getEmployerIdListPath}${user.user_id}`));
    dispatch(fetchDesignationList(user.user_id));
  }, []);

  const branchState = useSelector((state) => state.branch);
  const departmentState = useSelector((state) => state.department);
  const commonState = useSelector((state) => state.common);

  useEffect(() => {
    geDataLists();
  }, []);

  const [branchList, setBranchList] = useState([]);
  const [departmentList, setDepartmentList] = useState([]);
  const [employerList, setEmployerList] = useState([]);
  const [designationList, setDesignationList] = useState([]);
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (departmentState.depGetSuccess) {
      const newArr = departmentState.depGetData.map((v) => {
        return { label: v.department_name, value: v.departmentId };
      });
      setDepartmentList(newArr);
      dispatch(initCommonState());
    }
    if (branchState.brnGetSuccess) {
      const newArr = branchState.brnGetData.map((v) => {
        return { label: v.branch_name, value: v.branchId };
      });
      setBranchList(newArr);
      dispatch(initBranchState());
    }
    if (commonState.commonGetSuccess) {
      if (commonState.commonGetData.length < 1) {
        handleShow();
        return;
      }
      setEmployerList(commonState.commonGetData);
      dispatch(initDepartState());
    }
    if (designationStore.desigSuccess) {
      const newArr = designationStore.desigData?.map((v) => {
        return { label: v.designation_name, value: v.designationId };
      });

      setDesignationList(newArr);
      dispatch(initDesigState());
    }
  }, [departmentState, branchState, commonState, designationStore]);

  const handleModalClose = () => setShow(false);
  const handleShow = () => setShow(true);

  const handleDeleteSubmit = () => {
    navigate("/setting/my-employee-id");
    handleModalClose();
  };

  const inputsOne = [
    {
      type: "text",
      name: "name",
      label: "Name",
      placeholder: "Enter Name",
      required: true,
    },
    {
      type: "text",
      name: "designationId",
      label: " Job Title",
      placeholder: "Select Job Title",
      isMulti: false,
      chi: designationList
    },
    {
      type: "text",
      name: "branch",
      label: "Branch",
      placeholder: "Enter Branch",
      required: true,
      isMulti: true,
      chi: branchList,
    },
    {
      type: "text",
      name: "department",
      label: "Department",
      placeholder: "Select  Department",
      isMulti: false,
      chi: departmentList,
    },
  ];

  const inputsTwo = [
    {
      type: "email",
      name: "personalEmailId",
      required: true,
      label: "Personal Email Id",
      placeholder: "Enter Personal Email Id",
    },
    {
      type: "text",
      name: "empId",
      required: true,
      label: "Employee Id",
      chi: employerList,
    },
  ];

  const [saveBranch, setSaveBranch] = useState({
    modules: [],
  });

  const [addStaff, setAddStaff] = useState({
    userId: user?.user_id,
    name: "",
    jobTitle: "",
    branch: "",
    department: "",
    code: "+91",
    number: "",
    loginOtp: "",
    empId: "",
    gender: "",
    personalEmailId: "",
    officeEmailId: "",
    dateOfJoining: "",
    address: "",
    isEnableManualEmpId: "",
    empCustomNumber: "",
    designationId: ""
  });
  const [validated, setValidated] = useState(false);

  const handleBranchChange = (e) => {
    setSaveBranch({
      ...saveBranch,
      modules: e,
    });
    setModuleError(false);
  };

  const handleChange = (event) => {
    setChecked(event.target.checked);
    setAddStaff({
      ...addStaff,
      isEnableManualEmpId: event.target.checked ? 1 : 0,
    });
    if (event.target.checked == false) {
      setAddStaff({
        ...addStaff,
        empCustomNumber: "",
      });
    }
  };

  const handleCustomChange = (e) => {
    const value = e.target.value;
    if (/^\d*$/.test(value)) {
      setAddStaff({
        ...addStaff,
        empCustomNumber: value,
      });
    }
  };

  const handelChange = (e) => {
    const { name, value } = e.target;
    setAddStaff((pv) => ({ ...pv, [name]: value }));
  };

  const [moduleError, setModuleError] = useState(false);

  const handelSubmit = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const form = e.currentTarget;
    if (form.checkValidity() === false) {
      setValidated(true);
      if (saveBranch.modules.length < 1) {
        setModuleError(true);
      }
    } else {
      let data = {
        userId: user?.user_id,
        cmp_name: user?.company_name,
        fullname: addStaff.name,
        designationId: addStaff.designationId,
        branch: saveBranch.modules.map((v) => v.value).toString(),
        department: addStaff.department,
        emp_mobile: addStaff.number,
        pwd: addStaff.loginOtp,
        empId: addStaff.empId,
        gender: addStaff.gender,
        personalEmailId: addStaff.personalEmailId,
        office_email: addStaff.personalEmailId,
        dateof_join: addStaff.dateOfJoining,
        address: addStaff.address,
        isEnableManualEmpId: addStaff.isEnableManualEmpId,
        empCustomNumber: addStaff.empCustomNumber,
      };
      dispatch(createEmployee(data));
    }
  };

  useEffect(() => {
    if (employeeState.empSuccess) {
      toast.success(employeeState.empMessage);
      dispatch(initEmpState());
      setAddStaff({
        name: "",
        jobTitle: "",
        branch: "",
        department: "",
        code: "+91",
        number: "",
        loginOtp: "",
        empId: "",
        gender: "",
        personalEmailId: "",
        officeEmailId: "",
        dateOfJoining: "",
        address: "",
        empCustomNumber: "",
      });
      setChecked(false);
      setSaveBranch({
        ...saveBranch,
        modules: [],
      });

      navigate("/empmanagement");
    }
    if (employeeState.empError) {
      toast.error(employeeState.empMessage);
      dispatch(initEmpState());
    }
  }, [employeeState.empSuccess, employeeState.empError]);

  const checkLengthHandle = (e) => {
    const { name, value } = e.target;
    if (value === "" || (/^[0-9\b]+$/.test(value) && value.length <= 8)) {
      setAddStaff({ ...addStaff, [name]: value });
    }
  };

  const handleKeyPress = (e) => {
    const { name, value } = e.target;
    if (e.key == "Backspace") {
      setAddStaff({ ...addStaff, [name]: value });
    } else if (!/[0-9]/.test(e.key)) {
      e.preventDefault();
    }
  };

  return (
    <>
      <Modal show={show} backdrop="static">
        <Modal.Header closeButton={false}>
          <Modal.Title>
            Please Create an Employer id first to add staff here.
          </Modal.Title>
        </Modal.Header>
        <Modal.Footer>
          <Button
            variant="info"
            style={{ color: "#fff" }}
            onClick={handleDeleteSubmit}
          >
            GO
          </Button>
        </Modal.Footer>
      </Modal>
      <ToastContainer
        position="top-right"
        autoClose={2000}
        className="toast-custom"
      />
      <div className="back pure-dark-bg-color">
        <Link to={"/empmanagement"}>
          <ArrowBackIcon sx={{ scale: 1 }} />
        </Link>
        <p>Add Staff </p>
      </div>
      <div className="AddStaff universal-bg-color">
        <Form noValidate validated={validated} onSubmit={handelSubmit}>
          <Row>
            {inputsOne.map((item, i) => (
              <Col sm="6" className="mt-3" key={i}>
                <Form.Group>
                  <Form.Label>
                    {item.label}
                    <span style={{ color: "red" }}>
                      {item.required ? "*" : ""}
                    </span>
                  </Form.Label>

                  {item.isMulti && item.chi ? (
                    <>
                      <FormControl
                        style={{
                          width: "100%",
                          border: moduleError && "1px solid red",
                          borderRadius: "7px",
                        }}
                      >
                        <Select
                          closeMenuOnSelect={false}
                          components={animatedComponents}
                          value={saveBranch.modules}
                          name={item.name}
                          isMulti
                          placeholder="Select branch"
                          options={item.chi}
                          onChange={handleBranchChange}
                          // className="universal-input"
                          styles={customStyles}
                        />
                      </FormControl>
                      {moduleError && (
                        <label style={{ color: "red", fontSize: "14px" }}>
                          Please select a valid branch
                        </label>
                      )}
                    </>
                  ) : !item.isMulti && item.chi ? (
                    <Form.Select
                      style={{ width: "100%", color: "gray" }}
                      name={item.name}
                      onChange={handelChange}
                      value={addStaff[item.name]}
                      className="universal-input"
                    >
                      <option value="">{item.placeholder}</option>
                      {item.chi.map((v, id) => {
                        return (
                          <option value={v.value} key={id}>
                            {v.label}
                          </option>
                        );
                      })}
                      {item.chi.length < 1 && (
                        <option value="">
                          <Link to=""> Add Department </Link>
                        </option>
                      )}
                    </Form.Select>
                  ) : (
                    <Form.Control
                      name={item.name}
                      type={item.type || ""}
                      placeholder={item.placeholder}
                      value={addStaff[item.name]}
                      onChange={handelChange}
                      required={item.required ? true : false}
                      style={{ marginBottom: "10px" }}
                      className="universal-input"
                    />
                  )}
                  <Form.Control.Feedback type="invalid">
                    Please provide a valid {item.label}.
                  </Form.Control.Feedback>
                </Form.Group>
              </Col>
            ))}
            <Col sm="6" className="mt-3">
              <Form.Group>
                <Form.Label>
                  Mobile Number <span style={{ color: "red" }}>*</span>
                </Form.Label>
                <InputGroup>
                  <InputGroup.Text
                    id="basic-addon1"
                    style={{
                      height: " 40px",
                      backgroundColor: " #ffffff04",
                      color: " #a5a4a4",
                      border: " 1px solid gray",
                      borderTopLeftRadius: "12px",
                      borderBottomLeftRadius: "12px",
                    }}
                  >
                    +91
                  </InputGroup.Text>
                  <Form.Control
                    type="text"
                    name="number"
                    pattern="\d*"
                    maxlength="10"
                    placeholder={"Enter Mobile Number"}
                    aria-label="number"
                    aria-describedby="basic-addon1"
                    required
                    value={addStaff.number}
                    onChange={handelChange}
                    onKeyDown={() => {
                      checkLengthHandle, handleKeyPress;
                    }}
                    style={{
                      border: " 1px solid gray",
                      borderTopRightRadius: "12px",
                      borderBottomRightRadius: "12px",
                      zIndex: 0,
                      height: " 40px",
                      backgroundColor: " #ffffff04",
                      color: " #a5a4a4",
                    }}
                    className="placeholder-color-gray"
                  />
                  <Form.Control.Feedback type="invalid">
                    Please provide a valid mobile number.
                  </Form.Control.Feedback>
                </InputGroup>
              </Form.Group>
            </Col>

            {inputsTwo.map((item, i) =>
              item.chi ? (
                <Col sm="6" className="mt-3" key={i}>
                  <Form.Group>
                    <Form.Label>
                      {item.label}
                      <span style={{ color: "red" }}>
                        {item.required ? "*" : ""}
                      </span>
                    </Form.Label>
                    <Form.Select
                      required
                      name={item.name}
                      onChange={handelChange}
                      value={addStaff[item.name]}
                      style={{ color: "gray" }}
                      className="universal-input"
                    >
                      <option value="">Select Employee ID Prefix</option>
                      {item.chi.map((dv, i) => (
                        <option key={i} value={dv.employerId}>
                          {dv.employerIdName}
                        </option>
                      ))}
                    </Form.Select>
                    <Form.Control.Feedback type="invalid">
                      Please select a valid option.
                    </Form.Control.Feedback>
                  </Form.Group>
                </Col>
              ) : (
                <Col
                  sm={item.type == "date" ? "12" : "6"}
                  key={i}
                  className="mt-3"
                >
                  <Form.Group>
                    <Form.Label>
                      {item.label}
                      <span style={{ color: "red" }}>
                        {item.required ? "*" : ""}
                      </span>
                    </Form.Label>

                    <Form.Control
                      name={item.name}
                      type={item.type || ""}
                      value={addStaff[item.name]}
                      placeholder={item.placeholder}
                      onChange={handelChange}
                      required={item.required ? true : false}
                      className="universal-input"
                    />

                    <Form.Control.Feedback type="invalid">
                      Please provide a valid {item.label}.
                    </Form.Control.Feedback>
                  </Form.Group>
                </Col>
              )
            )}
            <Col sm="6" style={{ position: "relative", top: "33px" }}>
              <Form.Group>
                <Form.Label>Manual Assignment Enabled</Form.Label>
                <Switch
                  name="isEnableManualEmpId"
                  checked={checked}
                  onChange={handleChange}
                  inputProps={{ "aria-label": "controlled" }}
                />
                <br />
                <span
                  style={{
                    position: "relative",
                    fontSize: "12px",
                    top: "-8px",
                    color: "gray",
                  }}
                >
                  {!checked &&
                    "Allocate ID number Manually (Disabling this the system will auto allocate the number in sequence) "}
                </span>
              </Form.Group>
            </Col>
          </Row>
          {checked && (
            <Row className="mt-4">
              <Col sm="12">
                <Form.Group>
                  <Form.Label>Employee Custom Number: </Form.Label>
                  <Form.Control
                    name="empCustomNumber"
                    value={addStaff.empCustomNumber}
                    onChange={handleCustomChange}
                    placeholder="Employee Custom Number"
                    className="universal-input"
                  />
                  <span
                    style={{
                      position: "relative",
                      fontSize: "12px",
                      // top: "-8px",
                      color: "gray",
                    }}
                  >
                    Enter the required number in this format (sequence selected
                    in the backend when adding the Employee ID Prefix basis on
                    the selection of employee ID prefix)
                  </span>
                </Form.Group>
              </Col>
            </Row>
          )}

          {HasPermission("Employee", "create") && (
            <div className="submit-btn">
              <button
                type="submit"
                disabled={employeeState.empLoading ? true : false}
                className="universal-btn"
              >
                {" "}
                {employeeState.empLoading ? "Saving..." : "Save"}
              </button>
            </div>
          )}
        </Form>
      </div>
    </>
  );
};

const customStyles = {
  // control: (provided, state) => ({
  //   ...provided,
  //   backgroundColor: "#000000", // background of select input
  //   borderColor: state.isFocused ? "#666" : "#ccc",
  //   boxShadow: state.isFocused ? "0 0 0 1px #666" : "none",
  //   "&:hover": {
  //     borderColor: "#888"
  //   }
  // }),
  menuPortal: (base) => ({
    ...base,
    // zIndex: 1600,
    width: "340px",
    height: "40px",
  }),
  control: (provided, state) => ({
    ...provided,
    border: "1px solid gray",
    borderRadius: "12px",
    boxShadow: "none",
    backgroundColor: "transparent",
  }),
  option: (provided, state) => ({
    ...provided,
    backgroundColor: state.isFocused
      ? "gray"
      : state.isSelected
      ? "#90caf9"
      : "#1e1d2e",
    color: "#fff",
    cursor: "pointer",
  }),
  menu: (provided) => ({
    ...provided,
    backgroundColor: "#1e1d2e",
  }),
  singleValue: (provided) => ({
    ...provided,
    color: "#222", // selected value text color
  }),
};

export default AddStaff;
