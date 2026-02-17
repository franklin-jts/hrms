import React from "react";
import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import { AgGridReact } from "ag-grid-react";
import AddIcon from "@mui/icons-material/Add";
import { MdOutlineAssignmentTurnedIn } from "react-icons/md";
import { PiUserCheck } from "react-icons/pi";
import { TbEye } from "react-icons/tb";
import { RiDeleteBinLine } from "react-icons/ri";
import Button from "react-bootstrap/Button";
import ButtonCom from "../../../components/button/button";
import { ToastContainer } from "react-toastify";
import Modal from "react-bootstrap/Modal";
import { Form } from "react-bootstrap";
import AssignEmployee from "../../../components/AssignEmployee";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";

import { useDispatch, useSelector } from "react-redux";
import {
  fetchBranchData,
  initBranchState,
} from "../../../redux/slices/branchSlice";

// import { useGlobalToast } from "../../../stopOldToastGlobally";
// import {useGlobalToast as useToast} from "../../../stopOldToastGlobally";
import {
  fetchDepartmentData,
  initDepartState,
} from "../../../redux/slices/departmentSlice.js";
import { useGlobalToast } from "../../../stopOldToastGlobally.js";

import {
  commonGetDataFourth,
  commonSaveData,
  initCommonState,
} from "../../../redux/slices/commonSlice";
import {
  getAttendModule,
  initMoreSettState,
} from "../../../redux/slices/moreSettings";

import {
  getHolidayMainPath,
  deleteHolidayMainPath,
  getStaffHolidayListPath,
  assignHolidayEmployeePath,
  insertHolidayMainPath,
} from "../../../services/config";
import Widgets from "../../../components/Widgets";
import WidgetsIcon from "../../../components/Widgets/icon";

import CustomPagination from "../../../components/CustomPagination";
import { HasPermission } from "../../../services/hasPermission";

const HolidayModule = () => {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user_data")) || {};
  const toast = useGlobalToast();
  const dispatch = useDispatch();
  const store = useSelector((state) => state.moreSettings);
  const commonStore = useSelector((state) => state.common);
  const branchStore = useSelector((state) => state.branch);
  const departmentStore = useSelector((state) => state.department);

  const [moduleList, setModuleList] = useState([]);
  const [show, setShow] = useState(false);
  const handleModalOpen = () => setShow(true);
  const handleModalClose = () => setShow(false);
  const [deleteId, setDeleteId] = useState(null);
  const handleDelete = (id) => {
    setDeleteId(id);
    handleModalOpen();
  };
  const [employeeList, setEmployeeList] = useState([]);
  const [filterEmployeeList, setFilterEmployeeList] = useState([]);
  const [branchList, setBranchList] = useState([]);
  const [departmentList, setDepartmentList] = useState([]);
  const [show1, setShow1] = useState(false);
  const [moduleName, setModuleName] = useState("");
  const [isAssigning, setIsAssigning] = useState(false);
  const [show2, setShow2] = useState(false);
  const [moduleId, setModuleId] = useState("");
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [selectedUsersList, setSelectedUsersList] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const isSelectAll =
    selectedUsers.length === employeeList.length && employeeList.length > 0;

  const [state, setState] = useState({
    branchId: "",
    departmentId: "",
  });

  const [gridApi, setGridApi] = useState(null);
  const onGridReady = (params) => {
    setGridApi(params.api);
  };

  const getModule = useCallback(() => {
    const path = `${getHolidayMainPath}${user.user_id}`;
    dispatch(getAttendModule(path));

    dispatch(fetchBranchData());
    dispatch(fetchDepartmentData(user.user_id));
  }, []);

  useEffect(() => {
    getModule();
  }, []);

  useEffect(() => {
    if (store.mSetGetAttModSuccess) {
      setModuleList(store.mSetGetAttModData);
      dispatch(initMoreSettState());
    }
    if (departmentStore.depGetSuccess) {
      setDepartmentList(departmentStore.depGetData);
      dispatch(initDepartState());
    }

    if (branchStore.brnGetSuccess) {
      setBranchList(branchStore.brnGetData);
      dispatch(initBranchState());
    }
  }, [store, departmentStore, branchStore, dispatch]);

  const handleDeleteSubmit = () => {
    let data = {
      path: deleteHolidayMainPath,
      data: {
        userId: user.user_id,
        holidayId: deleteId,
      },
    };
    dispatch(commonSaveData(data));
    handleModalClose();
  };

  const getEmployeeList = useCallback((moduleId) => {
    const path = getStaffHolidayListPath(user.user_id, moduleId, state.branchId, state.departmentId);
    dispatch(commonGetDataFourth(path));
  }, []);

  useEffect(() => {
    const path = getStaffHolidayListPath(user.user_id, moduleId, state.branchId, state.departmentId);
    dispatch(commonGetDataFourth(path));
  }, [state.branchId, state.departmentId])

  useEffect(() => {
    if (commonStore.commonGetFourthSuccess) {
      if (searchQuery != "") {
        searchEmployees(searchQuery, commonStore.commonGetFourthData)
      } else {
        setEmployeeList(commonStore.commonGetFourthData);
        setFilterEmployeeList(commonStore.commonGetFourthData);

        const initSelectedUser = commonStore.commonGetFourthData
          .filter((v) => v.holidayAssignedStatus === "1")
          .map((staff) => staff.staffId);
        setSelectedUsers(initSelectedUser);

        const initSelectedUserList = commonStore.commonGetFourthData
          .filter((v) => v.holidayAssignedStatus === "1")
          .map((staff) => staff);
        setSelectedUsersList(initSelectedUserList);
      }

      dispatch(initCommonState());
    }
  }, [commonStore.commonGetFourthSuccess]);

  const handleModalClose1 = () => {
    setShow1(false);
    setSearchQuery("");
  };

  const handleShow1 = () => setShow1(true);

  const handleChange = (event) => {
    const {
      target: { value },
    } = event;
    setModuleName(value);
  };

  const createHolidayModule = (e) => {
    e.preventDefault();
    const data = {
      path: insertHolidayMainPath,
      data: {
        userId: user.user_id,
        moduleName: moduleName,
      },
    };
    dispatch(commonSaveData(data));
  };

  useEffect(() => {
    if (commonStore.commonSuccess) {
      toast.success(commonStore.commonMessage);
      getModule();
      handleModalClose1();
      setSearchQuery("");
      setState((pre) => ({
        ...pre,
        branchId: "",
        departmentId: "",
      }))
      if (isAssigning) {
        if (commonStore.commonData?.id != undefined) {
          navigate(`/attendance-settings-holiday/${commonStore.commonData.id}`);
        }
      }
      handleModalClose2();
      dispatch(initCommonState());
      setTimeout(() => {
        setIsAssigning(false);
      }, 300);
    }
    if (commonStore.commonError) {
      toast.error(commonStore.commonMessage);
      handleModalClose1();
      handleModalClose2();
      dispatch(initCommonState());
      setSearchQuery("");
      setState((pre) => ({
        ...pre,
        branchId: "",
        departmentId: "",
      }))
    }
  }, [commonStore]);

  const paginationPageSize = 10;
  const paginationPageSizeSelector = [10, 20, 50, 100];

  const handleModalClose2 = () => {
    setShow2(false);
    setEmployeeList([]);
    setSelectedUsers([]);
    setSearchQuery("");
    setState((pre) => ({
      ...pre,
      branchId: "",
      departmentId: "",
    }))
  };

  const handleShow2 = () => setShow2(true);
  const [outletName, setOutletName] = useState("");
  const handleAssignId = (data) => {
    
    setModuleId(data.moduleId);
    setOutletName(data.moduleName);
    getEmployeeList(data.moduleId);
    setTimeout(() => {
      setIsAssigning(true);
    }, 300)

  };

  const handleInputChange = ({ target: { name, value } }) => {
    setState((preState) => ({
      ...preState,
      [name]: value,
    }));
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

      const allUserList = employeeList.map((row) => row);
      setSelectedUsersList(allUserList);
    } else {
      setSelectedUsers([]);
      setSelectedUsersList([]);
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
    setFilterEmployeeList(dataList)
  };

  const handleAssignHolidaySubmit = (e) => {
    e.preventDefault();
    const data = {
      path: assignHolidayEmployeePath,
      data: {
        userId: user.user_id,
        staffId: selectedUsers.toString(),
        moduleId: moduleId,
      },
    };
    dispatch(commonSaveData(data));
  };

  // UPDATED: Added S.No column to the heading array
const heading = [
  {
    headerName: "S.No",
    field: "sno",
    width: 80,
    sortable: false,
    filter: false,
    suppressMovable: true,
    cellStyle: { 
      textAlign: "center",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontWeight: "500",
      padding: "0px",
      margin: "0px",
    },
    headerClass: "text-center",
    valueGetter: (params) => {
      // Handle edge cases safely
      if (!params || !params.node) {
        return '';
      }
      
      const api = params.api;
      const rowIndex = params.node.rowIndex;
      
      // If no API available, return simple row index
      if (!api) {
        return rowIndex + 1;
      }
      
      try {
        // Check if pagination is enabled
        const paginationEnabled = api.isPaginationActive();
        
        if (paginationEnabled) {
          const currentPage = api.paginationGetCurrentPage();
          const pageSize = api.paginationGetPageSize();
          return (currentPage * pageSize) + rowIndex + 1;
        } else {
          // If pagination is not enabled, return simple row index
          return rowIndex + 1;
        }
      } catch (error) {
        // Fallback in case of any error
        console.error('Error calculating serial number:', error);
        return rowIndex + 1;
      }
    },
    // Add comparator to handle sorting if needed
    comparator: (valueA, valueB, nodeA, nodeB) => {
      // Compare based on row index to maintain natural order
      const indexA = nodeA?.rowIndex ?? 0;
      const indexB = nodeB?.rowIndex ?? 0;
      return indexA - indexB;
    }
  },
  {
    headerName: "Module Name",
    field: "moduleName",
    flex: 1,
    minWidth: 150,
    cellStyle: { 
      textAlign: "left",
      display: "flex",
      alignItems: "center",
      paddingLeft: "15px",
    },
    headerClass: "text-left",
  },
  {
    headerName: "Action",
    field: "id",
    width: 180,
    cellStyle: { 
      textAlign: "center",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: "0px",
    },
    headerClass: "text-center",
    cellRenderer: (params) => {
      return (
        <div 
          style={{ 
            display: "flex", 
            alignItems: "center", 
            justifyContent: "center",
            gap: "12px",
            width: "100%",
            height: "100%",
            padding: "0px",
            margin: "0px",
          }}
        >
          {HasPermission("Holiday", "create") && (
            <PiUserCheck
              style={{
                cursor: "pointer",
                fontSize: "24px",
                color: "green",
                margin: "0px",
                padding: "0px",
              }}
              className="assign-icon"
              onClick={() => {
                handleShow2();
                handleAssignId(params.data);
              }}
            />
          )}

          {HasPermission("Holiday", "view") && (
            <Link
              to={`/attendance-settings-holiday/${params.data.moduleId}`}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                margin: "0px",
                padding: "0px",
              }}
            >
              <TbEye
                style={{ 
                  cursor: "pointer", 
                  fontSize: "24px", 
                  color: "blue",
                  margin: "0px",
                  padding: "0px",
                }}
              />
            </Link>
          )}

          {HasPermission("Holiday", "delete") && (
            <RiDeleteBinLine 
              className="delete-icon"
              style={{ 
                cursor: "pointer", 
                fontSize: "24px", 
                color: "red",
                margin: "0px",
                padding: "0px",
              }}
              onClick={() => handleDelete(params.data.moduleId)}
            />
          )}

          {!HasPermission("Holiday", "approve") &&
            !HasPermission("Holiday", "edit") &&
            !HasPermission("Holiday", "delete") &&
            <span style={{ margin: "0px", padding: "0px" }}>-</span>}
        </div>
      );
    },
  },
];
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
        submitData={handleAssignHolidaySubmit}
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
        onClose={(event, reason) => {
          if (reason !== "backdropClick") {
            handleModalClose1();
          }
        }}
        disableEscapeKeyDown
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

        <Form.Group className="p-4">
          <Form.Control
            placeholder="Eneter holiday module name"
            value={moduleName}
            name="moduleName"
            onChange={handleChange}
            className="universal-input"
          />
        </Form.Group>
      </Dialog>

      <Modal show={show} onHide={handleModalClose} backdrop="static">
        <Modal.Header closeButton>
          <Modal.Title className="color-white">Delete Module</Modal.Title>
        </Modal.Header>
        <Modal.Body>Are you sure! to delete this record?</Modal.Body>
        <Modal.Footer>
          <Button
            variant="secondary"
            style={{
              color: "#fff",
              height: "30px",
              lineHeight: "10px",
              border: "none",
              width: "100px",
              marginRight: "5px",
            }}
            onClick={handleModalClose}
          >
            Cancel
          </Button>
          <Button
            variant="danger"
            style={{
              color: "#fff",
              height: "30px",
              lineHeight: "10px",
              border: "none",
              width: "100px",
              marginRight: "5px",
            }}
            onClick={handleDeleteSubmit}
          >
            Delete
          </Button>
        </Modal.Footer>
      </Modal>

      <div className="SettingBody">
        <div className="SettingBody-card mt-1" style={{ width: "100%" }}>
          <Widgets
            icon={
              <WidgetsIcon
                icon={
                  <Link to="/setting/" className="icon-color">
                    <ArrowBackIcon />
                  </Link>
                }
                title="Holiday Module"
              />
            }
            button={
              HasPermission("Holiday", "create") && (
                <ButtonCom
                  type="button"
                  class_name="border-radius-8px universal-btn"
                  text={"Create Holiday Module"}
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
                    height: "calc(100vh - 240px)",
                    width: "100%",
                    padding: "20px",
                  }}
                >
                 <AgGridReact
  rowData={Array.isArray(moduleList) ? moduleList : []}
  columnDefs={heading}
  domLayout="autoHeight"
  pagination={true}
  paginationPageSize={paginationPageSize}
  paginationPageSizeSelector={paginationPageSizeSelector}
  onGridReady={onGridReady}
  // Add these props for better row/header sizing
  rowHeight={48}
  headerHeight={48}
  suppressCellFocus={true}
  // Add default column definition
  defaultColDef={{
    resizable: true,
    sortable: false,
    filter: false,
    suppressMenu: true,
  }}
/>
                </div>
                <div className="d-flex align-items-center justify-content-between custom-pagination">
                  {gridApi && <CustomPagination gridApi={gridApi} />}
                </div>
              </>
            }
          />
        </div>
      </div>
    </div>
  );
};

export default React.memo(HolidayModule);