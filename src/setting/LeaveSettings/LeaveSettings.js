import "./Style.css";
import React, { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import AddIcon from "@mui/icons-material/Add";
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
  deleteLeavePath,
  getLeavePath,
} from "../../services/config";
import Widgets from "../../components/Widgets";
import WidgetsIcon from "../../components/Widgets/icon";

const LeaveSettings = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const state = useSelector((state) => state.common);
  
  // Global theme from Redux
  const themeStore = useSelector((state) => state.theme);
  const isDark = themeStore?.theme === "dark" || !themeStore?.theme; // fallback to dark

  const user = JSON.parse(localStorage.getItem("user_data") || "{}");

  const getPath = `${getLeavePath}${id}`;

  const [leaveList, setLeaveList] = useState([]);
  const [carryforward, setCarryforward] = useState({
    userId: user?.user_id || "",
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
    userId: user?.user_id || "",
    leaveId: "",
    leaveName: "",
    leaveBalance: "",
    leavePeriod: "1",
  });

  const [open, setOpen] = useState(false);
  const [showDelete, setShowDelete] = useState(false);
  const [delId, setDelId] = useState(null);
  const [validated, setValidated] = useState(false);

  const [carryforwardEnabled, setCarryforwardEnabled] = useState(false);
  const [encashmentEnabled, setEncashmentEnabled] = useState(false);

  // Fetch data
  const fetchData = useCallback(() => {
    dispatch(commonGetData(getPath));
  }, [dispatch, getPath]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    if (state.commonGetSuccess && state.commonGetData?.leaves) {
      const casual = state.commonGetData.leaves.find(
        (v) => v.leaveName === "Casual Leave"
      ) || {};

      setCarryforward({
        ...carryforward,
        leaveId: casual.leaveId || "",
        leaveName: casual.leaveName || "",
        periodFrom: state.commonGetData.periodFrom || "",
        periodTo: state.commonGetData.periodTo || "",
        leaveCarryforward: casual.leave_carryforward || "0",
        allLeaveCarryForward: casual.all_leave_carryforward || "0",
        allowMaxLeaveCarryForward: casual.allow_max_leave_carryforward || "",
        leaveEncashment: casual.leave_encashment || "0",
        allLeaveEncashment: casual.all_leave_encashment || "0",
        allowMaxLeaveEncashment: casual.allow_max_leave_encashment || "",
      });

      setCarryforwardEnabled(casual.leave_carryforward === "1");
      setEncashmentEnabled(casual.leave_encashment === "1");

      setLeaveList(state.commonGetData.leaves || []);
      setLeaveData((prev) => ({
        ...prev,
        leavePeriod: state.commonGetData.leavePeriod || "1",
      }));

      dispatch(initState());
    }
  }, [state.commonGetSuccess, state.commonGetData, dispatch]);

  // Handlers
  const handleCarryforwardToggle = (e) => {
    const checked = e.target.checked;
    setCarryforwardEnabled(checked);
    setCarryforward((prev) => ({
      ...prev,
      leaveCarryforward: checked ? "1" : "0",
      ...(checked ? {} : { allLeaveCarryForward: "0", allowMaxLeaveCarryForward: "" }),
    }));
  };

  const handleEncashmentToggle = (e) => {
    const checked = e.target.checked;
    setEncashmentEnabled(checked);
    setCarryforward((prev) => ({
      ...prev,
      leaveEncashment: checked ? "1" : "0",
      ...(checked ? {} : { allLeaveEncashment: "0", allowMaxLeaveEncashment: "" }),
    }));
  };

  const handleCarryforwardChange = (e) => {
    const { name, value } = e.target;
    setCarryforward((prev) => ({ ...prev, [name]: value }));
  };

  const handleLeaveBalanceChange = (e, index) => {
    const newList = [...leaveList];
    newList[index] = { ...newList[index], leaveBalance: e.target.value };
    setLeaveList(newList);
  };

  const handleDelete = (leaveId) => {
    setDelId(leaveId);
    setShowDelete(true);
  };

  const confirmDelete = () => {
    dispatch(
      commonSaveData({
        path: deleteLeavePath,
        data: { userId: user?.user_id, leaveId: delId },
      })
    );
    setShowDelete(false);
  };

  const handleSaveAll = () => {
    dispatch(
      commonSaveData({
        path: insertLeavePath,
        data: {
          moduleId: id,
          leavePeriod: leaveData.leavePeriod,
          leaveModule: leaveList,
        },
      })
    );
  };

  const handleAddLeave = () => {
    setOpen(true);
  };

  const handleSubmitNewLeave = (e) => {
    e.preventDefault();
    if (!e.currentTarget.checkValidity()) {
      setValidated(true);
      return;
    }

    const newLeave = {
      leaveId: "",
      leaveName: leaveData.leaveName,
      leaveBalance: leaveData.leaveBalance,
    };

    setLeaveList([...leaveList, newLeave]);
    setOpen(false);
    setLeaveData({ ...leaveData, leaveName: "", leaveBalance: "" });
    setValidated(false);
  };

  useEffect(() => {
    if (state.commonSuccess) {
      toast.success(state.commonMessage || "Saved");
      fetchData();
      dispatch(initCommonState());
    }
    if (state.commonError) {
      toast.error(state.commonMessage || "Error");
      dispatch(initCommonState());
    }
  }, [state.commonSuccess, state.commonError, fetchData, dispatch]);

  return (
    <Widgets
      icon={
        <WidgetsIcon
          icon={
            <Link to="/leave-module" className="icon-color">
              <ArrowBackIcon />
            </Link>
          }
          title="Leave Settings"
        />
      }
      body={
        <div style={{ padding: "24px", maxWidth: "1200px", margin: "0 auto" }}>
          {/* Header Controls */}
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: "16px",
              alignItems: "center",
              marginBottom: "32px",
              background: isDark ? "#0a0023" : "#f8f9fa",
              padding: "16px 20px",
              borderRadius: "12px",
              border: `1px solid ${isDark ? "#0a0023" : "#dee2e6"}`,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "12px", color: isDark ? "#ffffff" : "#212529" }}>
              <span>Period From</span>
              <Form.Select
                value={carryforward.periodFrom}
                name="periodFrom"
                onChange={handleCarryforwardChange}
                style={{
                  width: "140px",
                  background: isDark ? "#0a0023" : "#ffffff",
                  color: isDark ? "#e0e0ff" : "#212529",
                  border: `1px solid ${isDark ? "#3a3a5c" : "#ced4da"}`,
                  borderRadius: "6px",
                }}
              >
                <option value="">—</option>
                <option value="1">January</option>
                <option value="2">February</option>
                <option value="3">March</option>
                <option value="4">April</option>
                <option value="5">May</option>
                <option value="6">June</option>
                <option value="7">July</option>
                <option value="8">August</option>
                <option value="9">September</option>
                <option value="10">October</option>
                <option value="11">November</option>
                <option value="12">December</option>
              </Form.Select>

              <span>To</span>
              <Form.Select
                value={carryforward.periodTo}
                name="periodTo"
                onChange={handleCarryforwardChange}
                style={{
                  width: "140px",
                  background: isDark ? "#0a0023" : "#ffffff",
                  color: isDark ? "#e0e0ff" : "#212529",
                  border: `1px solid ${isDark ? "#3a3a5c" : "#ced4da"}`,
                  borderRadius: "6px",
                }}
              >
                <option value="">—</option>
                <option value="1">January</option>
                {/* ... other months ... */}
                <option value="12">December</option>
              </Form.Select>
            </div>

            <Form.Select
              value={leaveData.leavePeriod}
              onChange={(e) => setLeaveData({ ...leaveData, leavePeriod: e.target.value })}
              style={{
                width: "160px",
                background: isDark ? "#0a0023" : "#ffffff",
                color: isDark ? "#e0e0ff" : "#212529",
                border: `1px solid ${isDark ? "#3a3a5c" : "#ced4da"}`,
                borderRadius: "6px",
              }}
            >
              <option value="1">Yearly</option>
              <option value="2">Monthly</option>
            </Form.Select>

            <ButtonCom
              type="button"
              class_name="universal-btn"
              text="Save Settings"
              url_or_onclick={handleSaveAll}
              icon={<PiPencilSimpleLineBold />}
            />

            <ButtonCom
              type="button"
              class_name="universal-btn"
              text="Add Leave Type"
              url_or_onclick={handleAddLeave}
              icon={<AddIcon />}
            />
          </div>

          {/* Leave Types & Balances – Two Column Cards */}
          <div style={{ marginBottom: "40px" }}>
            <h3 style={{ 
              color: isDark ? "#ffffff" : "#212529", 
              marginBottom: "24px",
              fontWeight: 600 
            }}>
              Leave Types & Balances
            </h3>

            <Row>
              {leaveList.map((row, idx) => (
                <Col md={6} key={row.leaveId || idx} className="mb-4">
                  <div
                    style={{
                      background: isDark ? "#0a0023" : "#ffffff",
                      borderRadius: "12px",
                      padding: "20px",
                      border: `1px solid ${isDark ? "#0a0023" : "#dee2e6"}`,
                      boxShadow: isDark 
                        ? "0 6px 20px rgba(0,0,0,0.6)" 
                        : "0 6px 20px rgba(0,0,0,0.08)",
                      transition: "transform 0.2s ease, box-shadow 0.2s ease",
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = "translateY(-4px)";
                      e.currentTarget.style.boxShadow = isDark 
                        ? "0 12px 30px rgba(124,58,237,0.25)" 
                        : "0 12px 30px rgba(0,0,0,0.12)";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = "translateY(0)";
                      e.currentTarget.style.boxShadow = isDark 
                        ? "0 6px 20px rgba(0,0,0,0.6)" 
                        : "0 6px 20px rgba(0,0,0,0.08)";
                    }}
                  >
                    <div style={{ 
                      display: "flex", 
                      justifyContent: "space-between", 
                      alignItems: "center",
                      marginBottom: "16px" 
                    }}>
                      <h5 style={{ 
                        margin: 0, 
                        color: isDark ? "#e0e0ff" : "#212529", 
                        fontWeight: 600,
                        fontSize: "1.1rem"
                      }}>
                        {row.leaveName}
                      </h5>

                      {row.leaveName !== "Casual Leave" && row.leaveName !== "Sick Leave" && (
                        <MdDelete
                          onClick={() => handleDelete(row.leaveId)}
                          style={{ 
                            color: "#f87171", 
                            fontSize: "22px", 
                            cursor: "pointer" 
                          }}
                        />
                      )}
                    </div>

                    <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                      <input
                        type="number"
                        min="0"
                        value={row.leaveBalance ?? "0"}
                        onChange={(e) => handleLeaveBalanceChange(e, idx)}
                        style={{
                          width: "100px",
                          padding: "10px 12px",
                          textAlign: "center",
                          background: isDark ? "#1e1e38" : "#f8f9fa",
                          color: isDark ? "#e0e0ff" : "#212529",
                          border: `1px solid ${isDark ? "#3a3a5c" : "#ced4da"}`,
                          borderRadius: "8px",
                          fontSize: "1.1rem",
                        }}
                      />
                      <span style={{ 
                        color: isDark ? "#aaa" : "#495057", 
                        fontSize: "1rem" 
                      }}>
                        days
                      </span>
                    </div>
                  </div>
                </Col>
              ))}
            </Row>
          </div>

          {/* Advanced Leave Rules */}
          <div style={{ 
            background: isDark ? "#0a0023" : "#ffffff", 
            borderRadius: "12px", 
            padding: "24px", 
            border: `1px solid ${isDark ? "#333350" : "#dee2e6"}` 
          }}>
            <h3 style={{ 
              color: isDark ? "#ffffff" : "#212529", 
              marginBottom: "24px",
              fontWeight: 600 
            }}>
              Advanced Leave Rules
            </h3>

            {/* Carryforward */}
            <div style={{ marginBottom: "32px" }}>
              <div style={{ 
                display: "flex", 
                justifyContent: "space-between", 
                alignItems: "center", 
                marginBottom: "16px" 
              }}>
                <span style={{ 
                  fontSize: "1.1rem", 
                  color: isDark ? "#ffffff" : "#212529" 
                }}>
                  Allow Leave Carryforward
                </span>
                <Switch
                  checked={carryforwardEnabled}
                  onChange={handleCarryforwardToggle}
                  color="primary"
                />
              </div>

              {carryforwardEnabled && (
                <div style={{
                  background: isDark ? "#1a1a2e" : "#f8f9fa",
                  padding: "20px",
                  borderRadius: "10px",
                  border: `1px solid ${isDark ? "#3a3a5c" : "#dee2e6"}`,
                }}>
                  {/* Your carryforward content here */}
                  <div style={{ 
                    display: "flex", 
                    justifyContent: "space-between", 
                    alignItems: "center", 
                    marginBottom: "16px" 
                  }}>
                    <span style={{ color: isDark ? "#e0e0ff" : "#212529" }}>
                      Carry forward all unused leaves
                    </span>
                    <Switch
                      checked={carryforward.allLeaveCarryForward === "1"}
                      onChange={(e) => setCarryforward(p => ({
                        ...p,
                        allLeaveCarryForward: e.target.checked ? "1" : "0"
                      }))}
                      size="small"
                    />
                  </div>

                  <div style={{ 
                    display: "flex", 
                    alignItems: "center", 
                    gap: "12px", 
                    color: isDark ? "#e0e0ff" : "#212529" 
                  }}>
                    <span>Maximum carry-forward limit:</span>
                    <input
                      type="number"
                      min="0"
                      value={carryforward.allowMaxLeaveCarryForward}
                      onChange={handleCarryforwardChange}
                      name="allowMaxLeaveCarryForward"
                      placeholder="Unlimited"
                      style={{
                        width: "110px",
                        padding: "8px 12px",
                        background: isDark ? "#1e1e38" : "#ffffff",
                        color: isDark ? "#e0e0ff" : "#212529",
                        border: `1px solid ${isDark ? "#3a3a5c" : "#ced4da"}`,
                        borderRadius: "8px",
                        textAlign: "right",
                      }}
                    />
                    <span>days</span>
                  </div>
                </div>
              )}
            </div>

            {/* Encashment */}
            <div>
              <div style={{ 
                display: "flex", 
                justifyContent: "space-between", 
                alignItems: "center", 
                marginBottom: "16px" 
              }}>
                <span style={{ 
                  fontSize: "1.1rem", 
                  color: isDark ? "#ffffff" : "#212529" 
                }}>
                  Allow Leave Encashment
                </span>
                <Switch
                  checked={encashmentEnabled}
                  onChange={handleEncashmentToggle}
                  color="primary"
                />
              </div>

              {encashmentEnabled && (
                <div style={{
                  background: isDark ? "#1a1a2e" : "#f8f9fa",
                  padding: "20px",
                  borderRadius: "10px",
                  border: `1px solid ${isDark ? "#3a3a5c" : "#dee2e6"}`,
                }}>
                  {/* Your encashment content here */}
                  <div style={{ 
                    display: "flex", 
                    justifyContent: "space-between", 
                    alignItems: "center", 
                    marginBottom: "16px" 
                  }}>
                    <span style={{ color: isDark ? "#e0e0ff" : "#212529" }}>
                      Encash all unused paid leaves
                    </span>
                    <Switch
                      checked={carryforward.allLeaveEncashment === "1"}
                      onChange={(e) => setCarryforward(p => ({
                        ...p,
                        allLeaveEncashment: e.target.checked ? "1" : "0"
                      }))}
                      size="small"
                    />
                  </div>

                  <div style={{ 
                    display: "flex", 
                    alignItems: "center", 
                    gap: "12px", 
                    color: isDark ? "#e0e0ff" : "#212529" 
                  }}>
                    <span>Maximum encashment limit:</span>
                    <input
                      type="number"
                      min="0"
                      value={carryforward.allowMaxLeaveEncashment}
                      onChange={handleCarryforwardChange}
                      name="allowMaxLeaveEncashment"
                      placeholder="Unlimited"
                      style={{
                        width: "110px",
                        padding: "8px 12px",
                        background: isDark ? "#1e1e38" : "#ffffff",
                        color: isDark ? "#e0e0ff" : "#212529",
                        border: `1px solid ${isDark ? "#3a3a5c" : "#ced4da"}`,
                        borderRadius: "8px",
                        textAlign: "right",
                      }}
                    />
                    <span>days</span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Modals */}
          <Modal show={showDelete} onHide={() => setShowDelete(false)}>
            <Modal.Header closeButton>
              <Modal.Title>Delete Leave Type</Modal.Title>
            </Modal.Header>
            <Modal.Body>Are you sure you want to delete this leave type?</Modal.Body>
            <Modal.Footer>
              <Button variant="secondary" onClick={() => setShowDelete(false)}>
                Cancel
              </Button>
              <Button variant="danger" onClick={confirmDelete}>
                Delete
              </Button>
            </Modal.Footer>
          </Modal>

          <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="sm">
            <DialogTitle>Add New Leave Type</DialogTitle>
            <DialogContent>
              <Form noValidate validated={validated} onSubmit={handleSubmitNewLeave}>
                <Form.Group className="mb-3">
                  <Form.Label>Leave Name *</Form.Label>
                  <Form.Control
                    required
                    value={leaveData.leaveName}
                    onChange={(e) => setLeaveData({ ...leaveData, leaveName: e.target.value })}
                  />
                  <Form.Control.Feedback type="invalid">
                    Please enter leave name
                  </Form.Control.Feedback>
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>Default Balance (days) *</Form.Label>
                  <Form.Control
                    required
                    type="number"
                    min="0"
                    value={leaveData.leaveBalance}
                    onChange={(e) => setLeaveData({ ...leaveData, leaveBalance: e.target.value })}
                  />
                  <Form.Control.Feedback type="invalid">
                    Please enter valid balance
                  </Form.Control.Feedback>
                </Form.Group>

                <DialogActions>
                  <Button onClick={() => setOpen(false)}>Cancel</Button>
                  <Button type="submit" variant="contained">
                    Add Leave
                  </Button>
                </DialogActions>
              </Form>
            </DialogContent>
          </Dialog>

          <ToastContainer 
            position="top-right" 
            autoClose={2500} 
            theme={isDark ? "dark" : "light"} 
          />
        </div>
      }
    />
  );
};

export default LeaveSettings;