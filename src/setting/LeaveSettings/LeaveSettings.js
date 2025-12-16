import "./Style.css";
import React, { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import AddIcon from "@mui/icons-material/Add";
import { MdDeleteSweep } from "react-icons/md";
import { MdDelete } from "react-icons/md";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import Button from "@mui/material/Button";
import { Form, Row, Col } from "react-bootstrap";
import ButtonCom from "../../components/button/button";
import Spinner from "react-bootstrap/Spinner";
import { PiPencilSimpleLineBold } from "react-icons/pi";
import Modal from "react-bootstrap/Modal";
import { ToastContainer, toast } from "react-toastify";
import Switch from "@mui/material/Switch";
import { useDispatch, useSelector } from "react-redux";
import {
  commonSaveData,
  commonGetData,
  initState,
  initCommonState,
} from "../../redux/slices/commonSlice";
import {
  insertLeavePath,
  updateLeavePath,
  deleteLeavePath,
  getLeavePath,
} from "../../services/config";
import Widgets from "../../components/Widgets";
import WidgetsIcon from "../../components/Widgets/icon";

const LeaveSettings = () => {
  const navigate = useNavigate();
  const params = useParams();
  const dispatch = useDispatch();
  const state = useSelector((state) => state.common);

  const user = localStorage.getItem("user_data")
    ? JSON.parse(localStorage.getItem("user_data"))
    : null;

  const insertPath = insertLeavePath;
  const updatePath = updateLeavePath;
  const deletePath = deleteLeavePath;
  const getPath = `${getLeavePath}${params.id}`;

  const [open, setOpen] = useState(false);
  const [validated, setValidated] = useState(false);

  const [leaveList, setLeaveList] = useState([]);
  const [carryforwardChecked, setCarryforwardChecked] = useState(false);
  const [encashmentChecked, setEncashmentChecked] = useState(false);
  const [allEncashmentChecked, setAllEncashmentChecked] = useState(false);
  const [allCarryforwardChecked, setAllCarryforwardChecked] = useState(false);
  const [carryforward, setCarryforward] = useState({
    userId: user.user_id,
    leaveId: "",
    leaveName: "",
    periodFrom: "",
    periodTo: "",
    leaveCarryforward: "0",
    leaveEncashment: "0",
    allLeaveCarryForward: "0",
    allowMaxLeaveCarryForward: "",
    allLeaveEncashment: "0",
    allowMaxLeaveEncashment: "",
  });
  const [leaveData, setLeaveData] = useState({
    userId: user?.user_id,
    leaveId: "",
    leaveName: "",
    leaveBalance: "",
    leavePeriod: "",
    periodFrom: "",
    periodTo: "",
  });

  const [count, setCount] = useState(0);
  const [show, setShow] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [delId, setDelId] = useState(null);
  const [validatedLeave, setValidatedLeave] = useState(false);

  const handleToggleCarryforward = (event) => {
    if (event.target.checked) {
      setCarryforward({
        ...carryforward,
        leaveCarryforward: 1,
      });
    } else {
      setCarryforward({
        ...carryforward,
        leaveCarryforward: 0,
        allLeaveCarryForward: 0,
      });
      setAllCarryforwardChecked(false);
    }
    setCarryforwardChecked(event.target.checked);
    setCount(1);
  };

  const handleToggleAllCarryforward = (event) => {
    if (event.target.checked) {
      setCarryforward({
        ...carryforward,
        allLeaveCarryForward: 1,
      });
    } else {
      setCarryforward({
        ...carryforward,
        allLeaveCarryForward: 0,
      });
    }
    setAllCarryforwardChecked(event.target.checked);
    setCount(1);
  };

  const handleToggleEncashment = (event) => {
    if (event.target.checked) {
      setCarryforward({
        ...carryforward,
        leaveEncashment: 1,
      });
    } else {
      setCarryforward({
        ...carryforward,
        leaveEncashment: 0,
        allLeaveEncashment: 0,
      });
      setAllEncashmentChecked(false);
      alert(allEncashmentChecked);
    }
    setCount(1);
    setEncashmentChecked(event.target.checked);
  };

  const handleToggleAllEncashment = (event) => {
    if (event.target.checked) {
      setCarryforward({
        ...carryforward,
        allLeaveEncashment: 1,
      });
    } else {
      setCarryforward({
        ...carryforward,
        allLeaveEncashment: 0,
      });
    }
    setAllEncashmentChecked(event.target.checked);
    setCount(1);
  };

  const handleLeaveChanges = (event) => {
    const { name, value } = event.target;
    setCarryforward({
      ...carryforward,
      [name]: value,
    });
    setCount(1);
  };

  const [carryforwardSubmit, setCarryforwardSubmit] = useState(false);
  const submitLeaveCarryForward = (e) => {
    e.preventDefault();
    e.stopPropagation();

    const form = e.currentTarget;
    if (form.checkValidity() === false) {
      setValidatedLeave(true);
    } else {
      const data = {
        path: updatePath,
        data: JSON.parse(localStorage.getItem("carryforward")),
      };
      setCarryforwardSubmit(true);
      console.log(data);
      dispatch(commonSaveData(data));
    }
  };

  const getLeaveList = useCallback(() => {
    dispatch(commonGetData(getPath));
  }, []);

  useEffect(() => {
    getLeaveList();
  }, []);

  useEffect(() => {
    if (state.commonGetSuccess) {
      let arr = state.commonGetData?.leaves?.filter(
        (v) => v.leaveName == "Casual Leave"
      );
      setCarryforward({
        ...carryforward,
        leaveId: arr[0].leaveId,
        leaveName: arr[0].leaveName,
        periodFrom: state.commonGetData.periodFrom,
        periodTo: state.commonGetData.periodTo,

        leaveCarryforward: arr[0].leave_carryforward,
        allLeaveCarryForward: arr[0].all_leave_carryforward,
        allowMaxLeaveCarryForward: arr[0].allow_max_leave_carryforward,

        leaveEncashment: arr[0].leave_encashment,
        allLeaveEncashment: arr[0].all_leave_encashment,
        allowMaxLeaveEncashment: arr[0].allow_max_leave_encashment,
      });

      setCarryforwardChecked(arr[0].leave_carryforward == "1" ? true : false);
      setAllCarryforwardChecked(
        arr[0].all_leave_carryforward == "1" ? true : false
      );
      setEncashmentChecked(arr[0].leave_encashment == "1" ? true : false);
      setAllEncashmentChecked(
        arr[0].all_leave_encashment == "1" ? true : false
      );

      setLeaveData({
        ...leaveData,
        leavePeriod: state.commonGetData?.leavePeriod,
      });

      setLeaveList(state.commonGetData.leaves);
      dispatch(initState());
    }
  }, [state.commonGetSuccess]);

  const handleClickOpen = () => {
    setIsNavigate(false);
    setOpen(true);
  };

  const handleClose = () => {
    setLeaveData({
      ...leaveData,
      leaveName: "",
      leaveBalance: "",
    });
    setValidated(false);
    setOpen(false);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setLeaveData({
      ...leaveData,
      [name]: value,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const form = e.currentTarget;
    if (form.checkValidity() === false) {
      setValidated(true);
    } else {
      const newArr = [...leaveList];
      newArr.push({
        leaveId: "",
        leaveName: leaveData.leaveName,
        leaveBalance: leaveData.leaveBalance,
      });
      const d = {
        path: insertPath,
        data: {
          moduleId: params.id,
          leavePeriod: leaveData.leavePeriod,
          leaveModule: newArr,
        },
      };

      dispatch(commonSaveData(d));
    }
  };

  useEffect(() => {
    if (state.commonSuccess) {
      handleClose();
      dispatch(initState());
      setLeaveData({
        ...leaveData,
        leaveName: "",
        leaveBalance: "",
      });
      getLeaveList();
      if (carryforwardSubmit) {
        setCarryforwardSubmit(false);
        localStorage.removeItem("carryforward");
      }
      if (count == 1) {
        let elm = document.getElementById("leave-button");
        if (elm) {
          setTimeout(() => {
            elm.click();
            setCount(0);
          }, 1000);
        }
      }
    }
  }, [state.commonSuccess]);

  const handleModalClose = () => setShow(false);
  const handleShow = () => setShow(true);

  const handleEdit = (row) => {
    setIsEdit(true);
    setLeaveData({
      ...leaveData,
      leaveId: row.leaveId,
      leaveName: row.leave_name,
      leaveBalance: row.leave_balance,
      leavePeriod: row.leavePeriod,
    });
    handleClickOpen();
  };

  const handelArrayChange = (e, index) => {
    const { name, value } = e.target;
    const newArr = [...leaveList];
    const updatedItem = { ...newArr[index], [name]: value };
    newArr[index] = updatedItem;
    setLeaveList(newArr);
  };

  const handleEditSubmit = (e) => {
    e.preventDefault();
    const d = {
      path: insertPath,
      data: {
        moduleId: params.id,
        leavePeriod: leaveData.leavePeriod,
        leaveModule: leaveList,
      },
    };
    dispatch(commonSaveData(d));
  };

  const handleDelete = (id) => {
    setDelId(id);
    handleShow();
  };

  const handleDeleteSubmit = () => {
    let d = {
      path: deletePath,
      data: {
        userId: user?.user_id,
        leaveId: delId,
      },
    };
    dispatch(commonSaveData(d));
    handleModalClose();
  };

  useEffect(() => {
    if (state.commonSuccess) {
      toast.success(state.commonMessage);
      setOpen(false);
      getLeaveList();
      setIsEdit(false);
      dispatch(initCommonState());
      if (isNavigate) {
        navigate("/leave-module");
      }
    }
    if (state.commonError) {
      toast.error(state.commonMessage);
      setOpen(false);
      getLeaveList();
      dispatch(initCommonState());
    }
  }, [state.commonSuccess, state.commonError]);

  const [isNavigate, setIsNavigate] = useState(false);

  const handleUpdate = () => {
    setIsNavigate(true);
    const d = {
      path: insertPath,
      data: {
        moduleId: params.id,
        leavePeriod: leaveData.leavePeriod,
        leaveModule: leaveList,
      },
    };
    localStorage.setItem("carryforward", JSON.stringify(carryforward));
    dispatch(commonSaveData(d));
  };

  const preSubmit = () => {
    let elem = document.querySelector("#newLeaveId");
    if (elem) {
      elem.click();
    }
  };

  return (
    <Widgets
      icon={
        <WidgetsIcon
          icon={
            <Link to="/leave-module" className="icon-color">
              <ArrowBackIcon />
            </Link>
          }
          title="Leave"
        />
      }
      body={
        <>
          <div
            style={{
              display: "flex",
              alignItem: "center",
              justifyContent: "center",
              marginTop: "10px",
            }}
          >
            <div className="button-container mt-2">
              <Form
                noValidate
                validated={validatedLeave}
                onSubmit={submitLeaveCarryForward}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "10px",
                }}
                className="color-white"
              >
                Period From:
                <Form.Group style={{ width: "145px" }}>
                  <Form.Select
                    value={carryforward.periodFrom}
                    name="periodFrom"
                    onChange={handleLeaveChanges}
                    className="universal-input-one"
                  >
                    <option value={""}>Select period</option>
                    <option
                      value="1"
                      selected={
                        carryforward.periodFrom == "1" ? "selected" : false
                      }
                    >
                      January
                    </option>
                    <option
                      value="2"
                      selected={
                        carryforward.periodFrom == "2" ? "selected" : false
                      }
                    >
                      February
                    </option>
                    <option
                      value="3"
                      selected={
                        carryforward.periodFrom == "3" ? "selected" : false
                      }
                    >
                      March
                    </option>
                    <option
                      value="4"
                      selected={
                        carryforward.periodFrom == "4" ? "selected" : false
                      }
                    >
                      April
                    </option>
                    <option
                      value="5"
                      selected={
                        carryforward.periodFrom == "5" ? "selected" : false
                      }
                    >
                      May
                    </option>
                    <option
                      value="6"
                      selected={
                        carryforward.periodFrom == "6" ? "selected" : false
                      }
                    >
                      June
                    </option>
                    <option
                      value="7"
                      selected={
                        carryforward.periodFrom == "7" ? "selected" : false
                      }
                    >
                      July
                    </option>
                    <option
                      value="8"
                      selected={
                        carryforward.periodFrom == "8" ? "selected" : false
                      }
                    >
                      August
                    </option>
                    <option
                      value="9"
                      selected={
                        carryforward.periodFrom == "9" ? "selected" : false
                      }
                    >
                      September
                    </option>
                    <option
                      value="10"
                      selected={
                        carryforward.periodFrom == "10" ? "selected" : false
                      }
                    >
                      October
                    </option>
                    <option
                      value="11"
                      selected={
                        carryforward.periodFrom == "11" ? "selected" : false
                      }
                    >
                      Navember
                    </option>
                    <option
                      value="12"
                      selected={
                        carryforward.periodFrom == "12" ? "selected" : false
                      }
                    >
                      December
                    </option>
                  </Form.Select>
                </Form.Group>
                <span className="color-white">To:</span>
                <Form.Group style={{ width: "145px" }}>
                  <Form.Select
                    value={carryforward.periodTo}
                    name="periodTo"
                    onChange={handleLeaveChanges}
                    className="universal-input-one"
                  >
                    <option value={""}>Select period</option>
                    <option
                      value="1"
                      selected={
                        carryforward.periodTo == "1" ? "selected" : false
                      }
                    >
                      January
                    </option>
                    <option
                      value="2"
                      selected={
                        carryforward.periodTo == "2" ? "selected" : false
                      }
                    >
                      February
                    </option>
                    <option
                      value="3"
                      selected={
                        carryforward.periodTo == "3" ? "selected" : false
                      }
                    >
                      March
                    </option>
                    <option
                      value="4"
                      selected={
                        carryforward.periodTo == "4" ? "selected" : false
                      }
                    >
                      April
                    </option>
                    <option
                      value="5"
                      selected={
                        carryforward.periodTo == "5" ? "selected" : false
                      }
                    >
                      May
                    </option>
                    <option
                      value="6"
                      selected={
                        carryforward.periodTo == "6" ? "selected" : false
                      }
                    >
                      June
                    </option>
                    <option
                      value="7"
                      selected={
                        carryforward.periodTo == "7" ? "selected" : false
                      }
                    >
                      July
                    </option>
                    <option
                      value="8"
                      selected={
                        carryforward.periodTo == "8" ? "selected" : false
                      }
                    >
                      August
                    </option>
                    <option
                      value="9"
                      selected={
                        carryforward.periodTo == "9" ? "selected" : false
                      }
                    >
                      September
                    </option>
                    <option
                      value="10"
                      selected={
                        carryforward.periodTo == "10" ? "selected" : false
                      }
                    >
                      October
                    </option>
                    <option
                      value="11"
                      selected={
                        carryforward.periodTo == "11" ? "selected" : false
                      }
                    >
                      Navember
                    </option>
                    <option
                      value="12"
                      selected={
                        carryforward.periodTo == "12" ? "selected" : false
                      }
                    >
                      December
                    </option>
                  </Form.Select>
                </Form.Group>
                <button
                  type="submit"
                  id="leave-button"
                  style={{ display: "none" }}
                ></button>
              </Form>
              <Form.Group style={{ width: "200px" }}>
                <Form.Select
                  name="leavePeriod"
                  onChange={handleChange}
                  className="universal-input-one"
                >
                  <option
                    value="1"
                    selected={leaveData.leavePeriod == "1" ? "selected" : false}
                  >
                    Yearly
                  </option>
                  <option
                    value="2"
                    selected={leaveData.leavePeriod == "2" ? "selected" : false}
                  >
                    Monthly
                  </option>
                </Form.Select>
              </Form.Group>
              <ButtonCom
                type={"button"}
                class_name={"universal-btn border-radius-8px"}
                text={"Update Leave"}
                url_or_onclick={handleUpdate}
                icon={<PiPencilSimpleLineBold />}
                width={""}
              />

              <ButtonCom
                type={"button"}
                class_name={"universal-btn border-radius-8px"}
                text={"Create New Leave"}
                url_or_onclick={handleClickOpen}
                icon={<AddIcon />}
                width={""}
              />
            </div>
          </div>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
            }}
          >
            <div style={{ width: "80%" }}>
              <div className="leave-container">
                {leaveList.map((row, idx) => {
                  return (
                    <>
                      <div className="leaves mb-2">
                        <div style={{ width: "300px"}} className="color-white">
                          {row.leaveName}
                        </div>
                        <div
                          style={{
                            width: "200px",
                            textAlign: "left",
                            paddingLeft: "0px",
                          }}
                           className="color-white"
                        >
                          <input
                            className="universal-input-one leaves-input"
                            type="text"
                            name="leaveBalance"
                            value={row.leaveBalance}
                            onChange={(e) => handelArrayChange(e, idx)}
                            placeholder="Enter leave balance"
                          /> &nbsp;&nbsp; Leave
                        </div>
                        <div style={{ width: "50px"}}>
                          {row.leaveName != "Casual Leave" &&
                            row.leaveName != "Sick Leave" && (
                              <MdDelete
                                className="icon delete"
                                onClick={() => handleDelete(row.leaveId)}
                              />
                            )}
                        </div>
                      </div>
                    </>
                  );
                })}
              </div>

              <div style={{ padding: "0 245px" }}>
                <div
                  style={{
                    padding: "20px",
                    border: "1px solid lightgray",
                    borderRadius: "7px",
                    width: "100%",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                     
                    }}
                     className="color-white"
                  >
                    <span>Allow Leave Carryforward</span>
                    <Switch
                      checked={
                        carryforward.leaveCarryforward == "1"
                          ? true
                          : carryforwardChecked
                      }
                      onChange={handleToggleCarryforward}
                      inputProps={{ "aria-label": "controlled" }}
                    />
                  </div>

                  {carryforwardChecked && (
                    <div
                      className={
                        carryforwardChecked
                          ? "drop-container mt-3"
                          : "container-hide"
                      }
                    >
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          
                        }}
                         className="color-white"
                      >
                        <span>Allow All Leave Carryforward</span>
                        <Switch
                          checked={
                            carryforward.allLeaveCarryForward == "1"
                              ? true
                              : allCarryforwardChecked
                          }
                          onChange={handleToggleAllCarryforward}
                          inputProps={{ "aria-label": "controlled" }}
                        />
                      </div>
                      <Form.Group
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "10px",
                          
                        }}
                         className="color-white"
                      >
                        Allow more
                        <Form.Control
                          onChange={handleLeaveChanges}
                          value={carryforward.allowMaxLeaveCarryForward}
                          name="allowMaxLeaveCarryForward"
                          style={{ width: "200px" }}
                          placeholder="eg: 2 days"
                          className="universal-input-one"
                        />
                        leaves to be carryforward
                      </Form.Group>
                    </div>
                  )}

                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      
                    }}
                     className="color-white"
                  >
                    <span>Allow Leave Encashment</span>
                    <Switch
                      checked={
                        carryforward.leaveEncashment == "1"
                          ? true
                          : encashmentChecked
                      }
                      onChange={handleToggleEncashment}
                      inputProps={{ "aria-label": "controlled" }}
                    />
                  </div>
                  {encashmentChecked && (
                    <div
                      className={
                        encashmentChecked
                          ? "drop-container mt-3"
                          : "container-hide"
                      }
                    >
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          
                        }}
                         className="color-white"
                      >
                        <span>
                          Add all pending paid Leaves to be Encashment
                        </span>
                        <Switch
                          checked={
                            carryforward.allLeaveEncashment == "1"
                              ? true
                              : allEncashmentChecked
                          }
                          onChange={handleToggleAllEncashment}
                          inputProps={{ "aria-label": "controlled" }}
                        />
                      </div>
                      <Form.Group
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "10px",
                          
                        }}
                         className="color-white"
                      >
                        Allow more
                        <Form.Control
                          onChange={handleLeaveChanges}
                          value={carryforward.allowMaxLeaveEncashment}
                          name="allowMaxLeaveEncashment"
                          style={{ width: "200px" }}
                          placeholder="eg: 2 days"
                          className="universal-input-one"
                        />
                        leaves to be Encashment
                      </Form.Group>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
          {/* ----------------------------------- */}
          <Modal show={show} onHide={handleModalClose} backdrop="static">
            <Modal.Header closeButton>
              <Modal.Title className="color-white">Delete Leave</Modal.Title>
            </Modal.Header>
            <Modal.Body className="color-white">
              Are you sure! to delete this record?
            </Modal.Body>
            <Modal.Footer>
              <Button
                style={{
                  backgroundColor: "gray",
                  color: "#fff",
                  marginRight: "5px",
                }}
                className="border-none"
                onClick={handleModalClose}
              >
                Cancel
              </Button>
              <Button
                style={{ backgroundColor: "red", color: "#fff" }}
                onClick={handleDeleteSubmit}
              >
                Delete
              </Button>
            </Modal.Footer>
          </Modal>

          <Dialog fullWidth={true} maxWidth={"sm"} open={open}>
            <DialogTitle className="dialog-title">
              <div className="dialog-title-icon">
                <span className="close-icon" onClick={() => setOpen(false)}>
                  X
                </span>
                <span className="title">Employment Details</span>
              </div>
              <button className="universal-btn" onClick={preSubmit}>
                {isEdit ? "Update Leave" : "Add New Leave"}
              </button>
            </DialogTitle>

            <div style={{ overflow: "auto" }}>
              <Form
                noValidate
                validated={validated}
                onSubmit={isEdit ? handleEditSubmit : handleSubmit}
              >
                <DialogContent>
                  <Row>
                    <Col sm="12">
                      <Form.Group className="mb-2">
                        <Form.Label className="color-white">
                          Leave Name <span style={{ color: "red" }}> *</span>
                        </Form.Label>
                        <Form.Control
                          type="text"
                          name="leaveName"
                          value={leaveData.leaveName}
                          placeholder="Enter Leave Name"
                          className="universal-input-one"
                          onChange={handleChange}
                          required
                        />
                        <Form.Control.Feedback type={"invalid"}>
                          Please provide valid leave name.
                        </Form.Control.Feedback>
                      </Form.Group>
                    </Col>
                    <Col sm="12">
                      <Form.Group className="mb-2">
                        <Form.Label className="color-white">
                          Leave Balance
                          <span style={{ color: "red" }}> *</span>
                        </Form.Label>
                        <Form.Control
                          type="text"
                          name="leaveBalance"
                          value={leaveData.leaveBalance}
                          placeholder="Enter Balance"
                          className="universal-input-one"
                          onChange={handleChange}
                          required
                        />
                        <Form.Control.Feedback type={"invalid"}>
                          Please provide valid value.
                        </Form.Control.Feedback>
                      </Form.Group>
                    </Col>
                  </Row>
                </DialogContent>
                <DialogActions>
                  <Button
                    variant="contained"
                    color="info"
                    type="submit"
                    style={{
                      display: "none",
                    }}
                    id="newLeaveId"
                  >
                    Save &nbsp;
                    {state.commonLoading && (
                      <Spinner animation="border" variant="light" size="sm" />
                    )}
                  </Button>
                </DialogActions>
              </Form>
            </div>
          </Dialog>

          <ToastContainer
            position="top-right"
            autoClose={2000}
            className="toast-custom"
          />
        </>
      }
    />
  );
};

export default LeaveSettings;
