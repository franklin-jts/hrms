import React from "react";
import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import { AgGridReact } from "ag-grid-react";
import AddIcon from "@mui/icons-material/Add";
import { PiPencilSimpleLineBold } from "react-icons/pi";
import { MdOutlineAssignmentTurnedIn } from "react-icons/md";
import { PiUserCheck } from "react-icons/pi";
import { RiDeleteBinLine } from "react-icons/ri";
import Button from "react-bootstrap/Button";
import ButtonCom from "../../components/button/button";
import { ToastContainer, toast } from "react-toastify";
import Modal from "react-bootstrap/Modal";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import { Col, Form, Row } from "react-bootstrap";
import { useDispatch, useSelector } from "react-redux";

import {
  fetchBranchData,
  initBranchState,
} from "../../redux/slices/branchSlice";

import {
  fetchDepartmentData,
  initDepartState,
} from "../../redux/slices/departmentSlice.js";

import {
  commonGetData,
  commonGetDataFourth,
  commonSaveData,
  initCommonState,
} from "../../redux/slices/commonSlice";
import {
  deleteLeaveMainPath,
  getLeaveMain,
  insertLeaveMainPath,
  getStaffLeaveListPath,
  assignLeaveEmployee,
} from "../../services/config";
import Widgets from "../../components/Widgets";
import WidgetsIcon from "../../components/Widgets/icon";
import CustomPagination from "../../components/CustomPagination";
import { HasPermission } from "../../services/hasPermission";
import AssignEmployee from "../../components/AssignEmployee";
import { useToast } from "../../CustomToast/ToastContext.js";

const LeaveModule = () => {
  const navigate = useNavigate();
const toast = useToast();
  const user = JSON.parse(localStorage.getItem("user_data")) || {};

  const dispatch = useDispatch();
  const commonStore = useSelector((state) => state.common);
  const branchStore = useSelector((state) => state.branch);
  const departmentStore = useSelector((state) => state.department);

  const [isSave, setIsSave] = useState(false);
  const [moduleList, setModuleList] = useState([]);
  const [branchList, setBranchList] = useState([]);
  const [departmentList, setDepartmentList] = useState([]);
  const [show, setShow] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [show1, setShow1] = useState(false);
  const [show2, setShow2] = useState(false);
  const [moduleName, setModuleName] = useState("");
  const [employeeList, setEmployeeList] = useState([]);
  const [filterEmployeeList, setFilterEmployeeList] = useState([]);
  const [leave_id, set_leave_id] = useState("");
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [selectedUsersList, setSelectedUsersList] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const isSelectAll =
    selectedUsers?.length === employeeList?.length && employeeList?.length > 0;

  const [state, setState] = useState({
    branchId: "",
    departmentId: "",
  });

  const [gridApi, setGridApi] = useState(null);
  const onGridReady = (params) => {
    setGridApi(params.api);
  };

  const handleModalOpen = () => setShow(true);
  const handleModalClose = () => {
    setShow(false);
    setSearchQuery("");
  };

  const handleDelete = (id) => {
    setDeleteId(id);
    handleModalOpen();
  };

  const handleDeleteSubmit = () => {
    let data = {
      path: deleteLeaveMainPath,
      data: {
        userId: user.user_id,
        leaveId: deleteId,
      },
    };
    dispatch(commonSaveData(data));
    handleModalClose();
  };

  useEffect(() => {
    if (commonStore.commonSuccess) {
      toast.success(commonStore.commonMessage);
      handleModalClose2();
      getLeaveModuleList();
      handleModalClose1();
      setSearchQuery("");
      setState((pre) => ({
        ...pre,
        branchId: "",
        departmentId: "",
      }));
      if (isSave) {
        setIsSave(false);
        navigate(`/leave-attendance/${commonStore.commonData.id}`);
      }
    }
    if (commonStore.commonError) {
      toast.error(commonStore.commonMessage);
      setSearchQuery("");
    }

    if (departmentStore.depGetSuccess) {
      setDepartmentList(departmentStore.depGetData);
      dispatch(initDepartState());
    }

    if (branchStore.brnGetSuccess) {
      setBranchList(branchStore.brnGetData);
      dispatch(initBranchState());
    }
  }, [commonStore, departmentStore, branchStore, dispatch]);

  const getLeaveModuleList = useCallback((id) => {
    const path = `${getLeaveMain}${user.user_id}`;
    dispatch(commonGetDataFourth(path));

    dispatch(fetchBranchData());
    dispatch(fetchDepartmentData(user.user_id));
  }, []);

  useEffect(() => {
    getLeaveModuleList();
  }, []);

  useEffect(() => {
    if (commonStore.commonGetFourthSuccess) {
      setModuleList(commonStore.commonGetFourthData);
      dispatch(initCommonState());
    }
  }, [commonStore.commonGetFourthSuccess]);

  const handleModalClose1 = () => {
    setShow1(false);
  };
  const handleShow1 = () => setShow1(true);

  const leaveHandleChange = (e) => {
    setModuleName(e.target.value);
  };

  const createHolidayModule = (e) => {
    e.preventDefault();
    const data = {
      path: insertLeaveMainPath,
      data: {
        userId: user.user_id,
        moduleName: moduleName,
      },
    };
    dispatch(commonSaveData(data));
    setIsSave(true);
  };

  const heading = [
    {
      headerName: "S.No",
      field: "serialNumber",
      width: 100,
      cellRenderer: (params) => {
        return params.node.rowIndex + 1;
      },
      sortable: false,
      filter: false,
      resizable: false,
      suppressMovable: true,
      cellClass: "text-center",
    },
    {
      headerName: "Module Name",
      field: "moduleName",
      flex: 1,
    },
    {
      headerName: "Action",
      field: "id",
      width: 200,
      cellRenderer: (rowData) => {
        return (
          <>
            <div className="Branches-table-buttons d-flex align-items-center gap-2">
              {HasPermission("Leave Settins", "create") && (
                <PiUserCheck
                  style={{
                    cursor: "pointer",
                    position: "relative",
                    top: "2px",
                  }}
                  className="assign-icon"
                  onClick={() => {
                    handleShow2();
                    handleAssignId(rowData.data);
                  }}
                />
              )}

              {HasPermission("Leave Settins", "edit") && (
                <Link to={`/leave-attendance/${rowData.data.moduleId}`}>
                  <PiPencilSimpleLineBold
                    style={{ cursor: "pointer", fontSize: 30 }}
                    className="edit-icon"
                  />
                </Link>
              )}

              {HasPermission("Leave Settins", "delete") && (
                <RiDeleteBinLine
                  className="delete-icon"
                  style={{ cursor: "pointer", fontSize: 30 }}
                  onClick={() => handleDelete(rowData.data.moduleId)}
                />
              )}

              {!HasPermission("Leave Settins", "approve") &&
                !HasPermission("Leave Settins", "edit") &&
                !HasPermission("Leave Settins", "delete") &&
                "-"}
            </div>
          </>
        );
      },
    },
  ];

  const handleModalClose2 = () => {
    setShow2(false);
    setSelectedUsers([]);
    setSearchQuery("");
    setState((pre) => ({
      ...pre,
      branchId: "",
      departmentId: "",
    }));
  };
  const handleShow2 = () => setShow2(true);

  const getEmployeeList = useCallback((leave_id) => {
    const path = getStaffLeaveListPath(
      user.user_id,
      leave_id,
      state.branchId,
      state.departmentId
    );
    dispatch(commonGetData(path));
  }, []);

  useEffect(() => {
    const path = getStaffLeaveListPath(
      user.user_id,
      leave_id,
      state.branchId,
      state.departmentId
    );
    dispatch(commonGetData(path));
  }, [state.branchId, state.departmentId]);

  useEffect(() => {
    if (commonStore.commonGetSuccess) {
      if (searchQuery != "") {
        searchEmployees(searchQuery, commonStore.commonGetData);
      } else {
        setEmployeeList(commonStore.commonGetData || []);
        setFilterEmployeeList(commonStore.commonGetData || []);

        if (commonStore.commonGetData.length > 0) {
          const initSelectedUser = commonStore.commonGetData
            ?.filter((v) => v.leaveAssignedStatus === "1")
            .map((staff) => staff.staffId);
          setSelectedUsers(initSelectedUser);

          const initSelectedUserList = commonStore.commonGetData
            ?.filter((v) => v.leaveAssignedStatus === "1")
            .map((staff) => staff);
          setSelectedUsersList(initSelectedUserList);
        }
      }

      dispatch(initCommonState());
    }
  }, [commonStore.commonGetSuccess]);
  const [outletName, setOutletName] = useState("");
  const handleAssignId = (data) => {
    set_leave_id(data.moduleId);
    setOutletName(data.moduleName);
    getEmployeeList(data.moduleId);
  };

  const selectUser = (event, userId, user) => {
    const isChecked = event.target.checked;
    setSelectedUsers((prevSelected) =>
      isChecked
        ? [...prevSelected, userId]
        : prevSelected.filter((id) => id !== userId)
    );

    setSelectedUsersList((prevSelected) =>
      isChecked
        ? [...prevSelected, user]
        : prevSelected.filter((u) => u.staffId !== user.staffId)
    );
  };

  const SelectAll = (event) => {
    const isChecked = event.target.checked;
    if (isChecked) {
      const allUserIds = employeeList.map((row) => row.staffId);
      setSelectedUsers(allUserIds);
    } else {
      setSelectedUsers([]);
    }
  };

  const searchEmployees = (val, dataList) => {
    setSearchQuery(val);
    const filteredEmployees = dataList.filter(
      (v) =>
        v.full_name.toLowerCase().includes(val.toLowerCase()) ||
        v.employee_id.toLowerCase().includes(val.toLowerCase())
    );
    setEmployeeList(filteredEmployees);
    setFilterEmployeeList(dataList);
  };

  const handleAssignShiftSubmit = (e) => {
    e.preventDefault();
    const data = {
      path: assignLeaveEmployee,
      data: {
        userId: user.user_id,
        staffId: selectedUsers.toString(),
        moduleId: leave_id,
      },
    };
    dispatch(commonSaveData(data));
  };

  const paginationPageSize = 10;
  const paginationPageSizeSelector = [10, 20, 50, 100];

  const handleInputChange = ({ target: { name, value } }) => {
    setState((preState) => ({
      ...preState,
      [name]: value,
    }));
  };

  const preSubmitBsDtl = () => {
    let elem = document.querySelector("#form-save");
    if (elem) {
      elem.click();
    }
  };

  return (
    <div
      style={{
        position: "fixed",
        width: "calc(100%)",
        height: "100%",
        backgroundColor: "transparent",
      }}
    >
      <ToastContainer
        position="top-right"
        autoClose={2000}
        className="toast-custom"
      />

      <AssignEmployee
        isOpen={show2}
        closeOpenDialog={handleModalClose2}
        submitData={handleAssignShiftSubmit}
        isSelectAll={isSelectAll}
        SelectAll={SelectAll}
        selectedUsersList={selectedUsersList}
        employeeList={employeeList}
        selectedUsers={selectedUsers}
        selectUser={selectUser}
        branchList={branchList}
        departmentList={departmentList}
        state={state}
        handleInputChange={handleInputChange}
        getData={""}
        searchQuery={searchQuery}
        searchEmployees={searchEmployees}
        outletName={outletName}
        dataList={filterEmployeeList}
      />

      <Dialog
        fullWidth={true}
        maxWidth={"sm"}
        open={show1}
        onClose={handleModalClose1}
      >
        <DialogTitle className="dialog-title">
          <div className="dialog-title-icon">
            <span className="close-icon" onClick={handleModalClose1}>
              X
            </span>
            <span className="title">Create new module</span>
          </div>
          <button className="universal-btn" onClick={createHolidayModule}>
            Add
          </button>
        </DialogTitle>
        <Form>
          <DialogContent>
            <Row>
              <Col sm="12">
                <Form.Group className="mb-2">
                  <Form.Label className="color-white">Module Name</Form.Label>
                  <Form.Control
                    placeholder="Enter leave module name"
                    value={moduleName}
                    name="moduleName"
                    onChange={leaveHandleChange}
                    className="universal-input"
                  />
                  <Form.Control.Feedback type={"invalid"}>
                    Please provide valid module name.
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

      <Modal show={show} onHide={handleModalClose} backdrop="static">
        <Modal.Header closeButton>
          <Modal.Title>Delete Module</Modal.Title>
        </Modal.Header>
        <Modal.Body>Are you sure! to delete this record?</Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={handleModalClose}>
            Cancel
          </Button>
          <Button variant="danger" onClick={handleDeleteSubmit}>
            Delete
          </Button>
        </Modal.Footer>
      </Modal>

      <div className="SettingBody">
        <div className="SettingBody-card mt-3">
          <Widgets
            icon={
              <WidgetsIcon
                icon={
                  <Link to="/setting/" className="icon-color">
                    <ArrowBackIcon />
                  </Link>
                }
                title="Leave Module"
              />
            }
            button={
              HasPermission("Leave Settins", "create") && (
                <ButtonCom
                  type="button"
                  class_name="universal-btn  border-radius-8px"
                  text={"Create Leave Module"}
                  url_or_onclick={handleShow1}
                  icon={<AddIcon />}
                  width={""}
                />
              )
            }
            body={
              <>
                <div
                  className="ag-theme-quartz custom-grid"
                  style={{
                    height: "calc(100vh - 200px)",
                    width: "100%",
                    padding: "20px",
                  }}
                >
                  <AgGridReact
                    rowData={Array.isArray(moduleList) ? moduleList : []}
                    columnDefs={heading}
                    onGridReady={onGridReady}
                    domLayout="autoHeight"
                    pagination={true}
                    paginationPageSize={paginationPageSize}
                    paginationPageSizeSelector={paginationPageSizeSelector}
                  />
                </div>
              </>
            }
          />
        </div>
      </div>
    </div>
  );
};

export default React.memo(LeaveModule);