import "./restaurant.css";
import React, { useCallback, useEffect, useState, useMemo } from "react";
import { Card, Col, Row } from "react-bootstrap";
import { Link } from "react-router-dom";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import Button from "@mui/material/Button";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import AddIcon from "@mui/icons-material/Add";
import { HiOutlinePencil } from "react-icons/hi";
import { MdOutlineAssignmentTurnedIn } from "react-icons/md";
import { PiUserCheck } from "react-icons/pi";
import { RiDownload2Fill } from "react-icons/ri";
import { IoEyeOutline } from "react-icons/io5";
import { RiDeleteBinLine } from "react-icons/ri";
import Modal from "react-bootstrap/Modal";
import { ToastContainer, toast } from "react-toastify";
import { AgGridReact } from "ag-grid-react";
import ButtonCom from "../../components/button/button";

import {
  fetchBranchData,
  initBranchState,
} from "../../redux/slices/branchSlice";
import {
  commonGetData,
  commonSaveData,
  initCommonState,
} from "../../redux/slices/commonSlice";
import {
  getStaffBranchAssignListPath,
  assignBranchToEmployeePath,
  deleteBranchPath
} from "../../services/config";
import { useDispatch, useSelector } from "react-redux";

// import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
// import { PieChart } from "@mui/x-charts/PieChart";

// import CardLink from "../../components/CardLink";

// import Typography from "@mui/material/Typography";
// import Stack from "@mui/material/Stack";

// const items = [
//   { value: 10, label: "Series A ( no Id )" },
//   { id: "id_B", value: 15, label: "Series B" },
//   { id: "id_C", value: 20, label: "Series C" },
// ];

// const formatObject = (obj) => {
//   if (obj === null) {
//     return "  undefined";
//   }
//   return JSON.stringify(obj, null, 2)
//     .split("\n")
//     .map((l) => `  ${l}`)
//     .join("\n");
// };

const Index = () => {
  // const [identifier, setIdentifier] = React.useState(null);
  // const [id, setId] = React.useState(undefined);

  // const handleClick = (event, itemIdentifier, item) => {
  //   setId(item.id);
  //   setIdentifier(itemIdentifier);
  // };
  const user = JSON.parse(localStorage.getItem("user_data")) || {};
  const dispatch = useDispatch();
  const branchStore = useSelector((state) => state.branch);
  const commonStore = useSelector((state) => state.common);

  const [branchList, setBranchList] = useState([]);

  const [open, setOpen] = useState(false);
  const [branchId, setBranchId] = useState("");
  const [show, setShow] = useState(false);
  const [show1, setShow1] = useState(false);
  const [employeeList, setEmployeeList] = useState([]);
  const [filterEmployeeList, setFilterEmployeeList] = useState([]);
  const [selectIs, setSelectIs] = useState(true);
  const [unSelectStaffId, setUnSelectStaffId] = useState([]);
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const paginationPageSize = 10;
  const paginationPageSizeSelector = [10, 20, 50, 100];
  const isSelectAll =
    selectedUsers.length === employeeList.length && employeeList.length > 0;

  const getBranchList = useCallback(() => {
    dispatch(fetchBranchData());
  }, [dispatch]);

  useEffect(() => {
    getBranchList();
  }, []);

  useEffect(() => {
    if (branchStore.brnGetSuccess || branchStore.brnGetError) {
      if (branchStore.brnGetSuccess) {
        setBranchList(branchStore.brnGetData);
        dispatch(initBranchState());
      }
      if (branchStore.brnGetError) {
        dispatch(initBranchState());
      }
    }
  }, [dispatch, branchStore]);

  const getEmployeeList = useCallback((id) => {
    const path = getStaffBranchAssignListPath(user.user_id, id);
    dispatch(commonGetData(path));
  }, []);

  const handleModalClose1 = () => {
    setShow1(false);
    setSelectedUsers([]);
    setUnSelectStaffId([]);
  };

  const handleShow1 = () => setShow1(true);

  const handleAssignId = (id) => {
    setBranchId(id);
    getEmployeeList(id);
    setTimeout(() => {
      setShow1(true);
    }, 500);
  };

  const selectUser = (event, userId) => {
    const isChecked = event.target.checked;
    // Checked employees -------------
    setSelectedUsers((prevSelected) => {
      const updatedList = isChecked
        ? [...prevSelected, userId]
        : prevSelected.filter((id) => id !== userId);
      return updatedList;
    });
    // Unchecked employees -------------
    setUnSelectStaffId((prevSelected) => {
      const updatedList = isChecked
        ? prevSelected.filter((id) => id !== userId)
        : [...prevSelected, userId];
      return updatedList;
    });
  };

  const SelectAll = (event) => {
    const isChecked = event.target.checked;
    if (isChecked) {
      const allUserIds = employeeList.map((row) => row.staffId);
      setSelectedUsers(allUserIds);
      setUnSelectStaffId([])
    } else {
      const allUserIds = employeeList.map((row) => row.staffId);
      setUnSelectStaffId(allUserIds);
      setSelectedUsers([]);
    }
  };

  const searchEmployees = (val) => {
    setSearchQuery(val);
    const filteredEmployees = filterEmployeeList.filter((v) =>
      v.full_name.toLowerCase().includes(val.toLowerCase())
    );
    setEmployeeList(filteredEmployees);
  };

  const handleAssignShiftSubmit = (e) => {
    e.preventDefault();
    const data = {
      path: assignBranchToEmployeePath,
      data: {
        userId: user.user_id,
        staffId: selectedUsers.toString(),
        unSelectStaffId:  unSelectStaffId.toString(),
        branchId: branchId,
      },
    };
    dispatch(commonSaveData(data));
  };
  // Delete branch ------------------------------
  const [delId, setDelId] = useState("");

  const deleteData = (id) => {
    setDelId(id);
    setShow(true);
  };
  const handleDeleteSubmit = () => {
    let d = {
      path: deleteBranchPath,
      data: {
        userId: user?.user_id,
        branchId: delId,
      },
    };
    dispatch(commonSaveData(d));
    setShow(false);
  };

  useEffect(() => {
    if (commonStore.commonGetSuccess || commonStore.commonGetError) {
      if (commonStore.commonGetSuccess) {
        setEmployeeList(commonStore.commonGetData);
        setFilterEmployeeList(commonStore.commonGetData);
        const initiallySelected = commonStore.commonGetData
          .filter((row) => row.audit_status === "Assigned")
          .map((row) => row.staffId);

        setSelectedUsers(initiallySelected);
      }
      if (commonStore.commonGetError) {
        console.log(commonStore.commonGetMessage);
      }
    }

    if (commonStore.commonSuccess || commonStore.commonError) {
      getBranchList();

      commonStore.commonSuccess
        ? toast.success(commonStore.commonMessage)
        : toast.error(commonStore.commonMessage);

      // setOutletData((pre) => ({
      //   ...pre,
      //   userId: user.user_id,
      //   staffId: "1",
      //   outletId: "",
      //   outletName: "",
      //   frequencyType: "",
      //   frequencyRepeat: "",
      // }));
      // setIsEdit(false);
      // setDelId("");
      setBranchId("");
      // handleClose();
      handleModalClose1();
      dispatch(initCommonState());
    }
  }, [dispatch, commonStore]);

  const columns = useMemo(
    () => [
      {
        headerName: "Branch Name",
        field: "branch_name",
        flex: 1,
      },

      {
        headerName: "Actions",
        cellRenderer: (row) => {
          console.log(row);
          return (
            <div>
              <PiUserCheck
                style={{
                  cursor: "pointer",
                  fontSize: 25,
                  marginRight: "10px",
                }}
                className="assign-icon"
                onClick={() => {
                  handleAssignId(row.data.branchId);
                }}
              />
              <Link to={`/questionnaire?branchId=${row.data.branchId}`}>
                <IoEyeOutline
                  style={{
                    cursor: "pointer",
                    fontSize: 25,
                    color: "#04caf1",
                    marginRight: "10px",
                  }}
                />
              </Link>

              <HiOutlinePencil
                //  onClick={() => editData(row.data)}
                style={{
                  cursor: "pointer",
                  fontSize: 22,
                  color: "#2e44c1",
                  marginRight: "10px",
                }}
              />
              <RiDeleteBinLine className="delete-icon"
                onClick={() => deleteData(row.data.branchId)}
                style={{
                  cursor: "pointer",
                  fontSize: 25,
                  color: "red",
                  marginRight: "10px",
                }}
              />
              <RiDownload2Fill
                style={{
                  cursor: "pointer",
                  fontSize: 25,
                  color: "#000",
                  marginRight: "10px",
                }}
              />
            </div>
          );
        },
        ignoreRowClick: true,
        allowOverflow: true,
        button: true,
        width: "200px",
      },
    ],
    []
  );

  return (
    <div>
      <div className="restaurant-container">
        {/* <Link to="#" className="item">Restaurant Outlet Management</Link>
            <Link to="/user-management" className="item">User Management</Link> */}

        {/* <Link to="/questionnaire" className="item">
          Questionnaire
        </Link> */}
        {/* <Row>
          <Col sm="4">
            <CardLink
              icon={""}
              heading={"Audit Trail"}
              subHeading={""}
              routPath={"/questionnaire"}
              style={{ width: "100%" }}
            />
          </Col>
          <Col sm="4">
            <CardLink
              icon={""}
              heading={"Audit Q&A"}
              subHeading={""}
              routPath={"/audit-assigned-employee"}
              style={{ width: "100%" }}
            />
          </Col>
        </Row>
        <Row>
          <Col sm="12">
            <PieChart
              series={[
                {
                  data: items,
                },
              ]}
              onItemClick={handleClick}
              width={600}
              height={660}
              margin={{ right: 200 }}
            />
          </Col>
        </Row> */}

        <div
          className="ag-theme-quartz"
          style={{ height: "600px", width: "100%" }}
        >
          <AgGridReact
            rowData={Array.isArray(branchList) ? branchList : []}
            columnDefs={columns}
            omLayout="autoHeight"
            pagination={true}
            paginationPageSize={paginationPageSize}
            paginationPageSizeSelector={paginationPageSizeSelector}
          />
        </div>
      </div>
      {/* Assign Branch to employees --------------------------------*/}
      <Modal show={show1} onHide={handleModalClose1} backdrop="static">
        <Modal.Header closeButton>
          <Modal.Title>Assign Employee to this Shift</Modal.Title>
        </Modal.Header>
        <Modal.Body style={{ display: "flex", flexDirection: "column" }}>
          <input
            className="search-employee"
            type="text"
            placeholder="Search employees..."
            value={searchQuery}
            onChange={(e) => searchEmployees(e.target.value)}
          />
          <table className="branch-tbl">
            <thead>
              <tr>
                <th>
                  <input
                    type="checkbox"
                    checked={isSelectAll}
                    onChange={SelectAll}
                    id="sel-all"
                    className="colored-checkbox"
                  />
                  &nbsp; &nbsp;
                  <label style={{ cursor: "pointer" }} htmlFor="sel-all">
                    Select All
                  </label>
                </th>
                <th>Employee Name</th>
              </tr>
            </thead>
            <tbody>
              {employeeList.length > 0 ? (
                employeeList.map((row) => (
                  <tr key={row.staffId}>
                    <td>
                      <input
                        type="checkbox"
                        checked={selectedUsers.includes(row.staffId)}
                        onChange={(e) => selectUser(e, row.staffId)}
                        id={"shift" + row.staffId}
                        className="colored-checkbox"
                      />
                    </td>
                    <td
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: "5px",
                      }}
                    >
                      <label
                        style={{ cursor: "pointer" }}
                        htmlFor={"shift" + row.staffId}
                      >
                        {row.full_name}
                      </label>
                      <span style={{ fontSize: "12px", color: "gray" }}>
                        {row.employee_id}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="2">No employees found</td>
                </tr>
              )}
            </tbody>
          </table>
        </Modal.Body>
        <Modal.Footer>
          <Button
            style={{
              backgroundColor: "#566573",
              color: "#fff",
              marginRight: "5px",
            }}
            onClick={handleModalClose1}
          >
            Cancel
          </Button>
          <Button
            style={{ backgroundColor: "#5dade2", color: "#fff" }}
            onClick={handleAssignShiftSubmit}
          >
            Submit
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Delete Branch from here also ------------------------ */}
      <Modal show={show} onHide={() => setShow(false)} backdrop="static">
        <Modal.Header closeButton>
          <Modal.Title>Delete Outlet</Modal.Title>
        </Modal.Header>
        <Modal.Body>Are you sure! to delete this record?</Modal.Body>
        <Modal.Footer>
          <Button
            style={{
              backgroundColor: "gray",
              color: "#fff",
              marginRight: "5px",
            }}
            onClick={() => setShow(false)}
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

      {/* Toasted message ------------------------------------- */}
      <ToastContainer
        position="top-right"
        autoClose={2000}
        className="toast-custom"
      />
    </div>
  );
};
2;

export default Index;
