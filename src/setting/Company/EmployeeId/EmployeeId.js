import React, { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import AddIcon from "@mui/icons-material/Add";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import Button from "@mui/material/Button";
import { Form, Row, Col } from "react-bootstrap";
import { PiPencilSimpleLineBold } from "react-icons/pi";
import ButtonCom from "../../../components/button/button";
import { useDispatch, useSelector } from "react-redux";
import {
  commonGetDataOne,
  commonSaveData,
  initCommonState,
} from "../../../redux/slices/commonSlice";
import { fetchBranchData } from "../../../redux/slices/branchSlice";
import { AgGridReact } from "ag-grid-react";
import {
  getEmployerIdListPath,
  createEmployerIdPath,
  updateEmployerIdPath,
} from "../../../services/config";
import Widgets from "../../../components/Widgets";
import WidgetsIcon from "../../../components/Widgets/icon";
import CustomPagination from "../../../components/CustomPagination";
import { HasPermission } from "../../../services/hasPermission";

const EmployeeId = () => {
  const dispatch = useDispatch();
  const state = useSelector((state) => state.common);
  const branchState = useSelector((state) => state.branch);

  const user = localStorage.getItem("user_data")
    ? JSON.parse(localStorage.getItem("user_data"))
    : [];

  const [open, setOpen] = useState(false);
  const [validated, setValidated] = useState(false);
  const [employerIdNameList, setEmployeeIdList] = useState([]);
  const [filterEmployeeIdList, setFilterEmployeeIdList] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [branchesList, setBranchesList] = useState([]);
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [notificationMessage, setNotificationMessage] = useState("");
  const [notificationTitle, setNotificationTitle] = useState("");

  const [addEmployeeId, setAddEmployeeId] = useState({
    employerId: null,
    employerIdName: "",
    empIdNumber: "",
    userId: user.user_id,
  });
  const [isEdit, setIsEdit] = useState(false);

  const [gridApi, setGridApi] = useState(null);

  const onGridReady = (params) => {
    setGridApi(params.api);
  };

  const getEmpList = useCallback(() => {
    dispatch(commonGetDataOne(`${getEmployerIdListPath}${user.user_id}`));
  }, [dispatch, user.user_id]);

  useEffect(() => {
    getEmpList();
  }, [getEmpList]);

  useEffect(() => {
    if (state?.commonGetOneSuccess) {
      setEmployeeIdList(state.commonGetOneData || []);
      setFilterEmployeeIdList(state.commonGetOneData || []);
      dispatch(fetchBranchData());
      dispatch(initCommonState());
    }
    if (branchState?.brnGetSuccess) {
      setBranchesList(branchState.brnGetData || []);
    }
  }, [state, branchState, dispatch]);

  const handleClose = () => {
    setAddEmployeeId({
      employerId: null,
      employerIdName: "",
      empIdNumber: "",
      userId: user.user_id,
    });
    setValidated(false);
    setOpen(false);
    setIsEdit(false);
  };

  const handleClickOpen = () => {
    setAddEmployeeId({
      employerId: null,
      employerIdName: "",
      empIdNumber: "",
      userId: user.user_id,
    });
    setOpen(true);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setAddEmployeeId((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const form = e.currentTarget;
    if (form.checkValidity() === false) {
      setValidated(true);
      return;
    }

    const body = {
      path: createEmployerIdPath,
      data: {
        empIdNumber: addEmployeeId.empIdNumber,
        employerIdName: addEmployeeId.employerIdName,
        userId: user.user_id,
      },
    };
    dispatch(commonSaveData(body));
  };

  const handleEdit = (row) => {
    setIsEdit(true);
    setAddEmployeeId({
      employerId: row.employerId,
      employerIdName: row.employerIdName,
      empIdNumber: row.empIdFormat,
      userId: user.user_id,
    });
    setOpen(true);
  };

  const handleEditSubmit = (e) => {
    e.preventDefault();
    const d = {
      path: updateEmployerIdPath,
      data: {
        employerIdName: addEmployeeId.employerIdName,
        userId: user.user_id,
        employerId: addEmployeeId.employerId,
        empIdNumber: addEmployeeId.empIdNumber,
      },
    };
    dispatch(commonSaveData(d));
    setOpen(false);
  };

  useEffect(() => {
    const { commonSuccess, commonError, commonMessage } = state || {};
    
    if (commonSuccess) {
      setNotificationTitle("Success");
      setNotificationMessage(commonMessage || "Operation successful");
      setNotificationOpen(true);
      setOpen(false);
      getEmpList();
      setIsEdit(false);
      setAddEmployeeId({
        employerId: null,
        employerIdName: "",
        empIdNumber: "",
        userId: user.user_id,
      });
      dispatch(initCommonState());
      
      // Auto close after 2 seconds for success
      const timer = setTimeout(() => {
        setNotificationOpen(false);
      }, 2000);
      return () => clearTimeout(timer);
    }
    
    if (commonError) {
      setNotificationTitle("Error");
      setNotificationMessage(commonMessage || "Something went wrong");
      setNotificationOpen(true);
      setOpen(false);
      getEmpList();
      setIsEdit(false);
      setAddEmployeeId({
        employerId: null,
        employerIdName: "",
        empIdNumber: "",
        userId: user.user_id,
      });
      dispatch(initCommonState());
      
      // Auto close after 3 seconds for error
      const timer = setTimeout(() => {
        setNotificationOpen(false);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [state?.commonSuccess, state?.commonError, dispatch, getEmpList, user.user_id]);

  const columns = [
    {
      headerName: "S. No.",
      valueGetter: (params) => params.node.rowIndex + 1,
      width: 80,
    },
    {
      headerName: "Employee Id",
      field: "employerIdName",
      flex: 1,
    },
    {
      headerName: "Actions",
      width: 200,
      cellRenderer: (params) => (
        <>
          {HasPermission("Employee Id", "edit") ? (
            <div className="Branches-table-button">
              <PiPencilSimpleLineBold
                className="edit-icon"
                style={{ cursor: "pointer", fontSize: 30 }}
                onClick={() => handleEdit(params.data)}
              />
            </div>
          ) : (
            "-"
          )}
        </>
      ),
    },
  ];

  const paginationPageSize = 10;

  const preSubmitBsDtl = () => {
    const elem = document.querySelector("#form-save");
    if (elem) elem.click();
  };

  const searchEmployees = (val) => {
    setSearchQuery(val);
    const filtered = filterEmployeeIdList.filter(
      (v) =>
        v?.employerIdName?.toLowerCase().includes(val.toLowerCase()) ||
        v?.employerId?.toString().toLowerCase().includes(val.toLowerCase())
    );
    setEmployeeIdList(filtered);
  };

  const handleCloseNotification = () => {
    setNotificationOpen(false);
  };

  // CSS Styles for the notification modal
  useEffect(() => {
    const style = document.createElement('style');
    style.innerHTML = `
      .notification-modal-overlay {
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background-color: rgba(0, 0, 0, 0.4);
        display: flex;
        justify-content: center;
        align-items: center;
        z-index: 9999;
        animation: fadeIn 0.2s ease-out;
      }
      
      .notification-modal {
        background: white;
        border-radius: 8px;
        width: 320px;
        box-shadow: 0 10px 30px rgba(0, 0, 0, 0.25);
        overflow: hidden;
        animation: slideUp 0.3s ease-out;
      }
      
      .notification-modal-header {
        padding: 20px;
        text-align: center;
        border-bottom: 1px solid #e0e0e0;
      }
      
      .notification-modal-title {
        font-size: 20px;
        font-weight: 600;
        color: #333;
        margin: 0;
      }
      
      .notification-modal-content {
        padding: 30px 20px;
        text-align: center;
      }
      
      .notification-modal-message {
        font-size: 16px;
        color: #666;
        line-height: 1.5;
        margin: 0;
      }
      
      .notification-modal-close {
        position: absolute;
        top: 15px;
        right: 15px;
        background: #f5f5f5;
        border: none;
        width: 30px;
        height: 30px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        font-size: 18px;
        color: #666;
        padding: 0;
        transition: background 0.2s;
      }
      
      .notification-modal-close:hover {
        background: #e0e0e0;
      }
      
      .success-modal .notification-modal-title {
        color: #4CAF50;
      }
      
      .error-modal .notification-modal-title {
        color: #f44336;
      }
      
      @keyframes fadeIn {
        from { opacity: 0; }
        to { opacity: 1; }
      }
      
      @keyframes slideUp {
        from { 
          opacity: 0;
          transform: translateY(20px) scale(0.95);
        }
        to { 
          opacity: 1;
          transform: translateY(0) scale(1);
        }
      }
    `;
    document.head.appendChild(style);
    
    return () => {
      document.head.removeChild(style);
    };
  }, []);

  return (
    <div
      className="SettingBody"
      style={{
        position: "fixed",
        width: "calc(100%)",
        height: "100%",
        borderRadius: "7px",
        overflow: "auto",
        backgroundColor: "transparent",
      }}
    >
      {/* Notification Modal - Center of screen */}
      {notificationOpen && (
        <div className="notification-modal-overlay" onClick={handleCloseNotification}>
          <div 
            className={`notification-modal ${notificationTitle === "Success" ? "success-modal" : "error-modal"}`} 
            onClick={(e) => e.stopPropagation()}
          >
            <button className="notification-modal-close" onClick={handleCloseNotification}>
              ×
            </button>
            <div className="notification-modal-header">
              <h3 className="notification-modal-title">{notificationTitle}</h3>
            </div>
            <div className="notification-modal-content">
              <p className="notification-modal-message">
                {notificationMessage}
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="Branches-container">
        <Widgets
          icon={
            <WidgetsIcon
              icon={
                <Link to="/setting/" className="icon-color">
                  <ArrowBackIcon />
                </Link>
              }
              title="Company Employee ID"
            />
          }
          button={
            HasPermission("Employee Id", "create") && (
              <ButtonCom
                type="button"
                class_name="border-radius-8px universal-btn"
                text="Add New Employee Id"
                url_or_onclick={handleClickOpen}
                icon={<AddIcon style={{ position: "relative", top: "-2px" }} />}
                width=""
              />
            )
          }
          body={
            <>
              <div className="d-flex align-items-center justify-content-start gap-2 mt-3 px-3">
                <Form.Control
                  placeholder="Search Employee By Name and ID"
                  className="universal-input-one"
                  style={{ width: "250px" }}
                  value={searchQuery}
                  onChange={(e) => searchEmployees(e.target.value)}
                />
                {/* ... other selects ... */}
              </div>

              <div
                className="ag-theme-quartz custom-grid"
                style={{
                  height: "calc(100vh - 240px)",
                  width: "100%",
                  padding: "20px",
                }}
              >
                <AgGridReact
                  rowData={Array.isArray(employerIdNameList) ? employerIdNameList : []}
                  columnDefs={columns}
                  domLayout="autoHeight"
                  pagination={true}
                  paginationPageSize={paginationPageSize}
                  onGridReady={onGridReady}
                />
              </div>

              <div className="d-flex align-items-center justify-content-between custom-pagination">
                {gridApi && <CustomPagination gridApi={gridApi} />}
              </div>
            </>
          }
        />
      </div>

      <Dialog fullWidth maxWidth="sm" open={open} onClose={handleClose}>
        <DialogTitle className="dialog-title">
          <div className="dialog-title-icon">
            <span className="close-icon" onClick={handleClose}>
              X
            </span>
            <span className="title">
              {isEdit ? "Update " : "Create "} Employee id
            </span>
          </div>
          <button className="universal-btn" onClick={preSubmitBsDtl}>
            {isEdit ? "Update " : "Add"}
          </button>
        </DialogTitle>

        <Form
          noValidate
          validated={validated}
          onSubmit={isEdit ? handleEditSubmit : handleSubmit}
        >
          <DialogContent>
            <Row>
              <Col sm={12}>
                <Form.Group className="mb-2">
                  <Form.Label className="color-white">Employee ID</Form.Label>
                  <Form.Control
                    type="text"
                    name="employerIdName"
                    value={addEmployeeId.employerIdName}
                    placeholder="Enter Employee Id"
                    onChange={handleChange}
                    className="universal-input"
                    required
                  />
                  <Form.Control.Feedback type="invalid">
                    Please provide valid employee id.
                  </Form.Control.Feedback>
                </Form.Group>
              </Col>

              <Col sm={12}>
                <Form.Group className="mb-2">
                  <Form.Label className="color-white">Employer ID Number</Form.Label>
                  <Form.Select
                    name="empIdNumber"
                    value={addEmployeeId.empIdNumber}
                    onChange={handleChange}
                    className="universal-input"
                    required
                  >
                    <option value="">Select Employer Id Number</option>
                    <option value="1">1</option>
                    <option value="2">01</option>
                    <option value="3">001</option>
                    <option value="4">0001</option>
                  </Form.Select>
                  <Form.Control.Feedback type="invalid">
                    Please provide valid employer id number.
                  </Form.Control.Feedback>
                </Form.Group>
              </Col>
            </Row>
          </DialogContent>

          <DialogActions style={{ marginTop: "-10px" }}>
            <Button
              variant="contained"
              color="info"
              type="submit"
              style={{
                fontWeight: "300",
                fontSize: "14px",
                height: "30px",
                width: "100px",
                display: "none",
              }}
              className="universal-btn"
              id="form-save"
            >
              Save
            </Button>
          </DialogActions>
        </Form>
      </Dialog>
    </div>
  );
};

export default EmployeeId;