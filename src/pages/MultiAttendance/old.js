
// import React from "react";
// import { useCallback, useEffect, useState } from "react";
// import { Link } from "react-router-dom";
// import { ToastContainer, toast } from "react-toastify";
// import Modal from "react-bootstrap/Modal";
// import { AgGridReact } from "ag-grid-react";
// // icons ----------------------------------------------------
// import ArrowBackIcon from "@mui/icons-material/ArrowBack";
// import AddIcon from "@mui/icons-material/Add";
// import { PiPencilSimpleLineBold } from "react-icons/pi";
// import { MdOutlineAssignmentTurnedIn } from "react-icons/md";
// import { RiDeleteBinLine } from "react-icons/ri";
// import Button from "react-bootstrap/Button";
// // Reusable Components --------------------------------------
// import ButtonCom from "../../components/button/button";
// // Redux ----------------------------------------------------
// import { useDispatch, useSelector } from "react-redux";
// import {
//   commonGetDataFourth,
//   commonSaveData,
//   initCommonState,
// } from "../../redux/slices/commonSlice";
// import {
//   getAttendModule,
//   initAttModule,
// } from "../../redux/slices/moreSettings";
// import {
//   deleteAttendanceModulePath,
//   getAttendanceModulePath,
//   getStaffAttendanceListPath,
//   assignEmployeeAttendancePath,
// } from "../../services/config";
// // Current COmponent -----------------------------------------
// const MultiAttendance = () => {
//   const user = JSON.parse(localStorage.getItem("user_data")) || {};

//   const dispatch = useDispatch();
//   const store = useSelector((state) => state.moreSettings);
//   const commonStore = useSelector((state) => state.common);

//   const [moduleList, setModuleList] = useState([]);
//   const [show, setShow] = useState(false);
//   const handleModalOpen = () => setShow(true);
//   const handleModalClose = () => setShow(false);
//   const [deleteId, setDeleteId] = useState(null);
//   const [attendance_id, setAttendance_id] = useState("");
//   const [employeeList, setEmployeeList] = useState([]);
//   const [filterEmployeeList, setFilterEmployeeList] = useState([]);
//   const [outletName, setOutletName] = useState("");
//   const [show1, setShow1] = useState(false);
//   const handleShow1 = () => setShow1(true);
//   const [selectedUsers, setSelectedUsers] = useState([]);
//   const [searchQuery, setSearchQuery] = useState("");

//   const getModule = useCallback(() => {
//     const path = `${getAttendanceModulePath}${user.user_id}`;
//     dispatch(getAttendModule(path));
//   }, []);

//   useEffect(() => {
//     getModule();
//   }, []);

//   //  Functions of delete record --------------------
//   const handleDelete = (id) => {
//     setDeleteId(id);
//     handleModalOpen();
//   };
//   const handleDeleteSubmit = () => {
//     let data = {
//       path: deleteAttendanceModulePath,
//       data: {
//         userId: user.user_id,
//         attendanceId: deleteId,
//       },
//     };
//     dispatch(commonSaveData(data));
//     handleModalClose();
//   };

//   const getEmployeeList = useCallback((id) => {
//     const path = getStaffAttendanceListPath(user.user_id, id);
//     dispatch(commonGetDataFourth(path));
//   }, []);

//   const handleAssignId = (data) => {
//     setAttendance_id(data.attendanceId);
//     setOutletName(data.moduleName);
//     getEmployeeList(data.attendanceId);
//   };

//   const handleModalClose1 = () => {
//     setShow1(false);
//     setSelectedUsers([]);
//   };

//   const selectUser = (event, userId) => {
//     const isChecked = event.target.checked;
//     setSelectedUsers((prevSelected) =>
//       isChecked
//         ? [...prevSelected, userId]
//         : prevSelected.filter((id) => id !== userId)
//     );
//   };

//   const toggleSelectAll = (event) => {
//     const isChecked = event.target.checked;
//     if (isChecked) {
//       const allUserIds = employeeList.map((row) => row.staffId);
//       setSelectedUsers(allUserIds);
//     } else {
//       setSelectedUsers([]);
//     }
//   };
//   const isSelectAll =
//     selectedUsers.length === employeeList.length && employeeList.length > 0;

//   const searchEmployees = (val) => {
//     setSearchQuery(val);
//     const filteredEmployees = filterEmployeeList.filter((v) =>
//       v.full_name.toLowerCase().includes(val.toLowerCase())
//     );
//     setEmployeeList(filteredEmployees);
//   };

//   const handleAssignShiftSubmit = (e) => {
//     e.preventDefault();
//     const data = {
//       path: assignEmployeeAttendancePath,
//       data: {
//         userId: user.user_id,
//         staffId: selectedUsers.toString(),
//         attendanceId: attendance_id,
//       },
//     };
//     dispatch(commonSaveData(data));
//   };

//   useEffect(() => {
//     if (store.mSetGetAttModSuccess) {
//       setModuleList(store.mSetGetAttModData);
//       dispatch(initAttModule());
//     }
//     if (commonStore.commonSuccess) {
//       toast.success(commonStore.commonMessage);
//       getModule();
//       handleModalClose1();
//     }
//     if (commonStore.commonError) {
//       toast.error(commonStore.commonMessage);
//     }

//     if (commonStore.commonGetFourthSuccess) {
//       setEmployeeList(commonStore.commonGetFourthData);
//       setFilterEmployeeList(commonStore.commonGetFourthData);

//       const initSelectedUser = commonStore.commonGetFourthData
//         .filter((v) => v.attendanceAssignedStatus === "1")
//         .map((staff) => staff.staffId);
//       setSelectedUsers(initSelectedUser);
//       dispatch(initCommonState());
//     }
//   }, [store, commonStore, dispatch]);

//   const heading = [
//     {
//       headerName: "Module Name",
//       field: "moduleName",
//       flex: 1,
//     },
//     {
//       headerName: "Action",
//       field: "id",
//       width: 200,
//       cellRenderer: (rowData) => {
//         return (
//           <>
//             <div className="Branches-table-button">
//               <MdOutlineAssignmentTurnedIn
//                 style={{
//                   cursor: "pointer",
//                   fontSize: 25,
//                   color: "#58d68d",
//                   marginRight: "10px",
//                 }}
//                 onClick={() => {
//                   handleShow1();
//                   handleAssignId(rowData.data);
//                 }}
//               />
//               <Link to={`/update-module/${rowData.data.attendanceId}`}>
//                 <PiPencilSimpleLineBold
//                   style={{ cursor: "pointer", fontSize: 30, color: "blue" }}
//                 />
//               </Link>

//               <RiDeleteBinLine className="delete-icon"
//                 style={{ cursor: "pointer", fontSize: 30, color: "red" }}
//                 onClick={() => handleDelete(rowData.data.attendanceId)}
//               />
//             </div>
//           </>
//         );
//       },
//     },
//   ];

//   const paginationPageSize = 10;
//   const paginationPageSizeSelector = [10, 20, 50, 100];

//   return (
//     <>
//       <div
//         style={{
//           position: "fixed",
//           top: "76px",
//           width: "calc(100%)",
//           height: "calc(100vh - 76px)",
//           backgroundColor: "transparent",
//           overflow: "auto",
//         }}
//       >
//         <div className="SettingBody-head pure-dark-bg-color">
//           <Link to={"/setting/"} className="color-white">
//             <ArrowBackIcon sx={{ scale: 1 }} />
//           </Link>
//           <p className="color-white">Attendance Module</p>
//         </div>

//         <div className="SettingBody-card mt-1">
//           <div className="Branches-btn" style={{ marginTop: "-10px" }}>
//             <Link to="/more-attendance-settings">
//               <ButtonCom
//                 type="button"
//                 class_name="p_btn universal-input-one"
//                 text={"Create Attendance Module"}
//                 url_or_onclick={null}
//                 icon={<AddIcon />}
//                 width={""}
//               />
//             </Link>
//           </div>
//           <div
//             className="ag-theme-quartz custom-grid"
//             style={{
//               height: "calc(100vh - 180px)",
//               width: "100%",
//               padding: "0 20px",
//               marginTop: "-10px",
//             }}
//           >
//             <AgGridReact
//               rowData={moduleList}
//               columnDefs={heading}
//               omLayout="autoHeight"
//               pagination={true}
//               paginationPageSize={paginationPageSize}
//               paginationPageSizeSelector={paginationPageSizeSelector}
//             />
//           </div>
//         </div>
//       </div>

//       <ToastContainer
//         position="top-right"
//         autoClose={2000}
//         className="toast-custom"
//       />

//       <Modal show={show1} onHide={handleModalClose1} backdrop="static">
//         <Modal.Header closeButton>
//           <Modal.Title
//             style={{
//               display: "flex",
//               flexDirection: "column",
//               // alignItems: "center",
//               gap: "10px",
//             }}
//           >
//             <h4>Assign Employees</h4>
//             <span> Attendance Name - {outletName}</span>
//           </Modal.Title>
//         </Modal.Header>
//         <Modal.Body style={{ display: "flex", flexDirection: "column" }}>
//           <input
//             className="search-employee"
//             type="text"
//             placeholder="Search employees..."
//             value={searchQuery}
//             onChange={(e) => searchEmployees(e.target.value)}
//           />
//           <table>
//             <thead>
//               <tr>
//                 <th>
//                   <input
//                     type="checkbox"
//                     checked={isSelectAll}
//                     onChange={toggleSelectAll}
//                     id="sel-all"
//                     className="colored-checkbox"
//                   />
//                   &nbsp; &nbsp;
//                   <label style={{ cursor: "pointer" }} htmlFor="sel-all">
//                     Select All
//                   </label>
//                 </th>
//                 <th>Employee Name</th>
//               </tr>
//             </thead>
//             <tbody>
//               {employeeList.length > 0 ? (
//                 employeeList.map((row) => (
//                   <tr key={row.staffId}>
//                     <td>
//                       <input
//                         type="checkbox"
//                         checked={selectedUsers.includes(row.staffId)}
//                         onChange={(e) => selectUser(e, row.staffId)}
//                         id={"staff" + row.staffId}
//                         className="colored-checkbox"
//                       />
//                     </td>

//                     <td
//                       style={{
//                         display: "flex",
//                         flexDirection: "column",
//                         gap: "5px",
//                       }}
//                     >
//                       <label
//                         style={{ cursor: "pointer" }}
//                         htmlFor={"staff" + row.staffId}
//                       >
//                         {row.full_name}
//                       </label>
//                       <span style={{ fontSize: "12px", color: "gray" }}>
//                         {row.employee_id}
//                       </span>
//                     </td>
//                   </tr>
//                 ))
//               ) : (
//                 <tr>
//                   <td colSpan="2">No employees found</td>
//                 </tr>
//               )}
//             </tbody>
//           </table>
//         </Modal.Body>
//         <Modal.Footer>
//           <Button
//             style={{
//               backgroundColor: "#566573",
//               color: "#fff",
//               width: "100px",
//               height: "30px",
//               border: "none",
//               marginRight: "5px",
//             }}
//             onClick={handleModalClose1}
//           >
//             Cancel
//           </Button>
//           <Button
//             style={{
//               color: "#fff",
//               width: "100px",
//               height: "30px",
//               border: "none",
//             }}
//             onClick={handleAssignShiftSubmit}
//             className="universal-btn"
//           >
//             Submit
//           </Button>
//         </Modal.Footer>
//       </Modal>

//       <Modal show={show} onHide={handleModalClose} backdrop="static">
//         <Modal.Header closeButton>
//           <Modal.Title>Delete Module</Modal.Title>
//         </Modal.Header>
//         <Modal.Body>Are you sure! to delete this record?</Modal.Body>
//         <Modal.Footer>
//           <Button variant="secondary" onClick={handleModalClose}>
//             Cancel
//           </Button>
//           <Button variant="danger" onClick={handleDeleteSubmit}>
//             Delete
//           </Button>
//         </Modal.Footer>
//       </Modal>
//     </>
//   );
// };

// export default React.memo(MultiAttendance);