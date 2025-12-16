import "./Branches.css";
import React, { useEffect, useState, useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchBranchData } from "../../../redux/slices/branchSlice";
import {
  commonSaveData,
  initCommonState,
} from "../../../redux/slices/commonSlice";
import { deleteBranchPath } from "../../../services/config";
import { geolocationStatus } from "../../../services/commonServices";
import { AgGridReact } from "ag-grid-react";
import { Modal } from "react-bootstrap";
import { PiPencilSimpleLineBold } from "react-icons/pi";
import { RiDeleteBinLine } from "react-icons/ri";
import { ToastContainer, toast } from "react-toastify";

import BranchMap from "./BranchMap";
import { Link } from "react-router-dom";
// icons
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import ButtonCom from "../../../components/button/button";
import AddIcon from "@mui/icons-material/Add";
// MUI --------------------
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import AppBar from "@mui/material/AppBar";
import Toolbar from "@mui/material/Toolbar";
import IconButton from "@mui/material/IconButton";
import Typography from "@mui/material/Typography";
import CloseIcon from "@mui/icons-material/Close";
import Slide from "@mui/material/Slide";
import Widgets from "../../../components/Widgets";
import WidgetsIcon from "../../../components/Widgets/icon";
import CustomPagination from "../../../components/CustomPagination";
import { HasPermission } from "../../../services/hasPermission";

const Transition = React.forwardRef(function Transition(props, ref) {
  return <Slide direction="up" ref={ref} {...props} />;
});

const paginationPageSize = 10;
const paginationPageSizeSelector = [10, 20, 50, 100];

const Branch = () => {
  const [mapStatus, setMapStatus] = useState("");
  const dispatch = useDispatch();
  const state = useSelector((state) => state.branch);
  const commonState = useSelector((state) => state.common);
  const user = JSON.parse(localStorage.getItem("user_data")) || {};
  // Variable -----------------------------------
  const [branches, setBranches] = useState([]);
  const [openDialog, setOpenDialog] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [editingData, setEditingData] = useState(null);
  const [gridApi, setGridApi] = useState(null);

  const onGridReady = (params) => {
    setGridApi(params.api);
  };
  // Functions -----------------------------------
  const getBranchList = useCallback(() => {
    dispatch(fetchBranchData());
  }, [dispatch]);

  const getMapStatus = async () => {
    let res = await geolocationStatus();
    setMapStatus(res);
  };

  useEffect(() => {
    getMapStatus();
    getBranchList();
  }, [getBranchList]);

  useEffect(() => {
    if (state.brnGetSuccess) {
      setBranches(state.brnGetData);
    }
  }, [state]);
  // Dialog functions for create new branch  ---------------------------------------------

  const [showMapStatus, setShowMapStatus] = useState(false);
  const [mapStatusMsg, setMapStatusMsg] = useState(false);

  const handleOpenDialog = () => {
    if (mapStatus == "granted") {
      setOpenDialog(true);
    } else if (mapStatus == "prompt") {
      setShowMapStatus(true);
      setMapStatusMsg(
        "Please give permission to access location, for use google map"
      );
    } else if (mapStatus == "denied") {
      setShowMapStatus(true);
      setMapStatusMsg("Please unblock location, for use google map");
    }
  };
  const closeLocationStatus = () => {
    setShowMapStatus(false);
    setMapStatusMsg("");
  };
  const handleCloseDialog = () => {
    setOpenDialog(false);
    setIsEdit(false);
  };
  // Crete Branch Functions -------------------
  //Edit Function -----------------------------
  const handleEdit = (data) => {
    setIsEdit(true);
    setEditingData(data);
    handleOpenDialog();
  };

  const actionsDone = (isSuccess, msg) => {
    setIsEdit(false);
    isSuccess ? toast.success(msg) : toast.error(msg);
    getBranchList();
    handleCloseDialog();
  };

  // functions for delete records
  const [show, setShow] = useState(false);
  const [brnId, setBrnId] = useState(null);

  const handleModalClose = () => setShow(false);
  const handleShow = () => setShow(true);

  const handleDelete = (data) => {
    setBrnId(data.branchId);
    handleShow();
  };

  const handleDeleteSubmit = () => {
    let d = {
      path: deleteBranchPath,
      data: {
        userId: user.user_id,
        branchId: brnId,
      },
    };
    dispatch(commonSaveData(d));
    handleModalClose();
  };

  useEffect(() => {
    if (commonState.commonSuccess || commonState.commonError) {
      commonState.commonSuccess
        ? toast.success(commonState.commonMessage)
        : toast.error(commonState.commonMessage);
      setBrnId(null);
      dispatch(initCommonState());
      getBranchList();
      handleModalClose();
    }
  }, [commonState.commonSuccess, commonState.commonError]);

  const columns = [
    { headerName: "Branch Name", field: "branch_name", flex: 1 },
    { headerName: "Radius", field: "radius" },
    {
      headerName: "Address",
      field: "branch_address",
      flex: 1,
      autoHeight: true,
    },
    {
      headerName: "Action",
      field: "id",
      width: 200,
      cellRenderer: (rowData) => (
        <div className="Branches-table-button">
          {HasPermission("Branchs", "edit") && (
            <PiPencilSimpleLineBold
              onClick={() => handleEdit(rowData.data)}
              style={{ cursor: "pointer", fontSize: 30 }}
              className="edit-icon"
            />
          )}
          {HasPermission("Branchs", "edit") && (
            <RiDeleteBinLine className="delete-icon"
              onClick={() => handleDelete(rowData.data)}
              style={{ cursor: "pointer", fontSize: 30, color: "red" }}
            />
          )}
          {!HasPermission("Branchs", "edit") &&
            !HasPermission("Branchs", "edit") &&
            "-"}
        </div>
      ),
    },
  ];

  return (
    <div
      className="branch-section"
      style={{
        position: "fixed",
        width: "calc(100%)",
        height: "100%",
        borderRadius: "7px",
        overflow: "auto",
        backgroundColor: "transparent",
      }}
    >
      <div className="branch-container">
        <Widgets
          icon={
            <WidgetsIcon
              icon={
                <Link to="/setting/" className="icon-color">
                  <ArrowBackIcon />
                </Link>
              }
              title="Company Branches"
            />
          }
          button={
            HasPermission("Branchs", "create") && (
              <ButtonCom
                type="button"
                class_name="universal-btn border-radius-8px"
                text={"Add New Branch"}
                url_or_onclick={handleOpenDialog}
                icon={<AddIcon />}
                width={""}
              />
            )
          }
          body={
            <>
              <div
                className="ag-theme-quartz custom-grid"
                style={{ height: "calc(100vh - 230px)", width: "100%" }}
              >
                <AgGridReact
                  rowData={Array.isArray(branches) ? branches : []}
                  columnDefs={columns}
                  pagination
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

      <Dialog
        fullScreen={false}
        fullWidth={true}
        maxWidth={"md"}
        open={openDialog}
        onClose={handleCloseDialog}
        // disableScrollLock={false}
        // TransitionComponent={Transition}
        // className="universal-bg-color"
        // PaperProps={{
        //   sx: {
        //     backgroundColor: "transparent",
        //   },
        // }}
      >
        {/* <AppBar sx={{ position: "relative", backgroundColor: "#010113" }}>
          <Toolbar>
            <IconButton
              edge="end"
              color="inherit"
              onClick={handleCloseDialog}
              aria-label="close"
            >
              <CloseIcon />
            </IconButton>
            <Typography sx={{ ml: 2, flex: 1 }} variant="h6" component="div">
              {isEdit ? "Update Branch" : "Add New Branch"}
            </Typography>
          </Toolbar>
        </AppBar> */}
        {/* Map is rendering here */}
        <BranchMap
          isEdit={isEdit}
          editingData={editingData}
          actionsDone={actionsDone}
          handleCloseDialog={handleCloseDialog}
        />
      </Dialog>

      <Modal show={show} onHide={handleModalClose} backdrop="static">
        <Modal.Header closeButton>
          <Modal.Title>Delete Branch</Modal.Title>
        </Modal.Header>
        <Modal.Body>Are you sure! to delete this record?</Modal.Body>
        <Modal.Footer>
          <Button
            variant="secondary"
            style={{
              backgroundColor: "gray",
              color: "#fff",
              marginRight: "10px",
            }}
            onClick={handleModalClose}
          >
            Cancel
          </Button>
          <Button
            variant="danger"
            style={{ backgroundColor: "red", color: "#fff" }}
            onClick={handleDeleteSubmit}
          >
            Delete
          </Button>
        </Modal.Footer>
      </Modal>

      <Modal
        show={showMapStatus}
        onHide={closeLocationStatus}
        backdrop="static"
      >
        <Modal.Header closeButton>
          <Modal.Title>Location Status</Modal.Title>
        </Modal.Header>
        <Modal.Body>{mapStatusMsg}</Modal.Body>
        <Modal.Footer>
          <Button
            style={{ backgroundColor: "gray", color: "#fff" }}
            onClick={closeLocationStatus}
          >
            OK
          </Button>
        </Modal.Footer>
      </Modal>

      <ToastContainer
        position="top-right"
        autoClose={2000}
        className="toast-custom"
      />
    </div>
  );
};

export default Branch;
