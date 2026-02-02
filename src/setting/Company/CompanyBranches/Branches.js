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
import Widgets from "../../../components/Widgets";
import WidgetsIcon from "../../../components/Widgets/icon";
import CustomPagination from "../../../components/CustomPagination";
import { HasPermission } from "../../../services/hasPermission";

const paginationPageSize = 10;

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
      // Auto-size columns after data is loaded
      if (gridApi) {
        setTimeout(() => {
          gridApi.sizeColumnsToFit();
        }, 100);
      }
    }
  }, [state, gridApi]);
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

  // Custom cell renderer for serial number
  const SerialNumberCellRenderer = (props) => {
    return (
      <div className="serial-number-cell" style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100%',
        width: '100%',
        fontWeight: '500'
      }}>
        {props.node.rowIndex + 1}
      </div>
    );
  };

  // Custom cell renderer for address column
  const AddressCellRenderer = (props) => {
    return (
      <div className="address-cell-wrapper">
        <div className="address-text">
          {props.value}
        </div>
      </div>
    );
  };

  const columns = [
    { 
      headerName: "S.No", 
      field: "serialNumber",
      width: 80,
      minWidth: 70,
      maxWidth: 100,
      cellRenderer: SerialNumberCellRenderer,
      cellStyle: { 
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontWeight: '500'
      },
      sortable: false,
      filter: false,
      resizable: false,
      pinned: 'left'
    },
    { 
      headerName: "Branch Name", 
      field: "branch_name", 
      flex: 1,
      minWidth: 150,
      cellStyle: { 
        display: 'flex',
        alignItems: 'center'
      }
    },
    { 
      headerName: "Radius", 
      field: "radius",
      width: 100,
      minWidth: 80,
      maxWidth: 120,
      cellStyle: { 
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      },
      cellRenderer: (params) => {
        return (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '100%',
            height: '100%'
          }}>
            {params.value}
          </div>
        );
      }
    },
    {
      headerName: "Address",
      field: "branch_address",
      flex: 3,
      minWidth: 300,
      autoHeight: true,
      wrapText: true,
      cellRenderer: AddressCellRenderer,
      cellStyle: { 
        whiteSpace: 'normal',
        wordBreak: 'break-word',
        lineHeight: '1.5',
        display: 'flex',
        alignItems: 'flex-start',
        paddingTop: '10px',
        paddingBottom: '10px'
      }
    },
    {
      headerName: "Action",
      field: "id",
      width: 140,
      minWidth: 130,
      maxWidth: 150,
      cellRenderer: (rowData) => (
        <div className="Branches-table-button">
          {HasPermission("Branchs", "edit") && (
            <PiPencilSimpleLineBold
              onClick={() => handleEdit(rowData.data)}
              style={{ cursor: "pointer", fontSize: 30, marginRight: "10px" }}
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
      cellStyle: { 
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      },
      sortable: false,
      filter: false,
      pinned: 'right'
    },
  ];

  // Default column definition
  const defaultColDef = {
    resizable: true,
    sortable: true,
    filter: true,
    wrapText: true,
    autoHeight: true,
    cellStyle: { 
      whiteSpace: 'normal',
      wordBreak: 'break-word',
      lineHeight: '1.5'
    }
  };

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
                style={{ 
                  height: "calc(100vh - 230px)", 
                  width: "100%"
                }}
              >
                <AgGridReact
                  rowData={Array.isArray(branches) ? branches : []}
                  columnDefs={columns}
                  defaultColDef={defaultColDef}
                  pagination
                  paginationPageSize={paginationPageSize}
                  onGridReady={onGridReady}
                  onFirstDataRendered={(params) => {
                    params.api.sizeColumnsToFit();
                  }}
                  getRowHeight={(params) => {
                    // Calculate row height based on address length
                    if (params.data && params.data.branch_address) {
                      const addressLength = params.data.branch_address.length;
                      if (addressLength > 100) {
                        return 80;
                      } else if (addressLength > 50) {
                        return 60;
                      }
                    }
                    return 48; // default height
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

      <Dialog
        fullScreen={false}
        fullWidth={true}
        maxWidth={"md"}
        open={openDialog}
        onClose={handleCloseDialog}
      >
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