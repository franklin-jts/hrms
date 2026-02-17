import "./Holiday.css";
import { useCallback, useEffect, useState, useMemo } from "react";
import { Link, useParams } from "react-router-dom";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import AddIcon from "@mui/icons-material/Add";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import Button from "@mui/material/Button";
import { Form, Row, Col } from "react-bootstrap";
import ButtonCom from "../../../components/button/button";
import { PiPencilSimpleLineBold } from "react-icons/pi";
import { RiDeleteBinLine } from "react-icons/ri";
import Modal from "react-bootstrap/Modal";
import { ToastContainer } from "react-toastify";
import { AgGridReact } from "ag-grid-react";
import { useDispatch, useSelector } from "react-redux";
import {
  commonSaveData,
  commonGetData,
  initCommonState,
} from "../../../redux/slices/commonSlice";
import {
  getMyHolidayListPath,
  createMyHolidayPath,
  deleteMyHolidayPath,
  updateMyHolidayPath,
} from "../../../services/config";
import Widgets from "../../../components/Widgets";
import WidgetsIcon from "../../../components/Widgets/icon";
import CustomPagination from "../../../components/CustomPagination";
import { HasPermission } from "../../../services/hasPermission";
import { useGlobalToast } from "../../../stopOldToastGlobally.js";

const Holiday = () => {
  const params = useParams();
  const moduleId = params.id;
  const dispatch = useDispatch();
  const commonState = useSelector((state) => state.common);
    const toast = useGlobalToast();

  const user = JSON.parse(localStorage.getItem("user_data")) || {};

  const [open, setOpen] = useState(false);
  const [validated, setValidated] = useState(false);
  const [holidayList, setHolidayList] = useState([]);
  const [filteredHolidayList, setFilteredHolidayList] = useState([]);
  const [holiday, setHoliday] = useState({
    userId: user.user_id,
    moduleId: moduleId,
    holiday_name: "",
    holiday_date: "",
  });
  const [show, setShow] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [delId, setDelId] = useState(null);

  const [gridApi, setGridApi] = useState(null);
  const onGridReady = (params) => {
    setGridApi(params.api);
  };

  const fetchHolidayList = useCallback(() => {
    const path = `${getMyHolidayListPath}${params.id}`;
    dispatch(commonGetData(path));
  }, []);

  useEffect(() => {
    fetchHolidayList();
  }, []);

  useEffect(() => {
    if (commonState.commonGetSuccess) {
      if (
        Array.isArray(commonState.commonGetData) &&
        commonState.commonGetData.length
      ) {
        setHolidayList(commonState.commonGetData);
        setFilteredHolidayList(commonState.commonGetData);
        console.log("k;djd ---", commonState.commonGetData);
      }
    }
  }, [commonState.commonGetSuccess, commonState.commonGetError]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setHoliday({
      ...holiday,
      [name]: value,
    });
  };

  const handleSubmit = (e) => {
    const form = e.currentTarget;
    e.preventDefault();
    e.stopPropagation();
    if (form.checkValidity() === false) {
      setValidated(true);
    } else {
      const data = {
        path: createMyHolidayPath,
        data: holiday,
      };
      dispatch(commonSaveData(data));
    }
  };

  const handleClickOpen = () => {
    setOpen(true);
  };

  const handleClose = () => {
    setHoliday({
      ...holiday,
      holiday_name: "",
      holiday_date: "",
    });
    setValidated(false);
    setOpen(false);
    setIsEdit(false);
  };

  const handleModalClose = () => setShow(false);
  const handleShow = () => setShow(true);

  const handleEdit = (row) => {
    setIsEdit(true);
    setHoliday({
      ...holiday,
      holidayId: row.data.holidayId,
      holiday_name: row.data.holidayName,
      holiday_date: row.data.holidayDate,
    });
    handleClickOpen();
  };

  const handleEditSubmit = (e) => {
    e.preventDefault();
    let d = {
      path: updateMyHolidayPath,
      data: holiday,
    };
    dispatch(commonSaveData(d));
  };

  const handleDelete = (row) => {
    setDelId(row.data.holidayId);
    handleShow();
  };

  const handleDeleteSubmit = () => {
    let d = {
      path: deleteMyHolidayPath,
      data: {
        holidayId: delId,
      },
    };
    dispatch(commonSaveData(d));
    handleModalClose();
  };

  useEffect(() => {
    if (commonState.commonSuccess) {
      toast.success(commonState.commonMessage);
      setOpen(false);
      setIsEdit(false);
      dispatch(initCommonState());
      setHoliday({
        ...holiday,
        holiday_name: "",
        holiday_date: "",
      });
      setTimeout(() => {
        fetchHolidayList();
      }, 100);
    }
    if (commonState.commonError) {
      toast.error(commonState.commonMessage);
      setOpen(false);
      fetchHolidayList();
      dispatch(initCommonState());
    }
  }, [commonState.commonSuccess, commonState.commonError]);

  // Updated column definitions with proper S.No and alignment
  const columnDefs = useMemo(
    () => [
      {
        headerName: "S.No",
        width: 80,
        field: "serial",
        valueGetter: (params) => params.node.rowIndex + 1,
        cellStyle: {
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          textAlign: "center",
          fontWeight: "500",
        },
        headerClass: "text-center",
        sortable: false,
        filter: false,
        suppressMovable: true,
        pinned: 'left',
      },
      {
        headerName: "Holiday Name",
        field: "holidayName",
        flex: 2,
        minWidth: 250,
        cellStyle: {
          display: "flex",
          alignItems: "center",
          paddingLeft: "20px",
          fontWeight: "500",
        },
        headerClass: "text-left",
      },
      {
        headerName: "Date",
        field: "holidayDate",
        width: 180,
        cellStyle: {
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        },
        headerClass: "text-center",
        cellRenderer: (params) => {
          if (!params.value) return '-';
          const date = new Date(params.value);
          return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
          });
        },
      },
      {
        headerName: "Day",
        field: "day",
        width: 120,
        cellStyle: {
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        },
        headerClass: "text-center",
        valueGetter: (params) => {
          if (!params.data.holidayDate) return '-';
          const date = new Date(params.data.holidayDate);
          return date.toLocaleDateString('en-US', { weekday: 'long' });
        },
      },
      {
        headerName: "Actions",
        width: 150,
        cellStyle: {
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: "15px",
        },
        headerClass: "text-center",
        sortable: false,
        filter: false,
        cellRenderer: (params) => {
          return (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "15px",
                width: "100%",
                height: "100%",
              }}
            >
              {HasPermission("Holiday", "edit") && (
                <PiPencilSimpleLineBold
                  style={{
                    cursor: "pointer",
                    fontSize: "20px",
                    color: "#666",
                    transition: "color 0.3s",
                  }}
                  className="edit-icon"
                  onClick={() => handleEdit(params)}
                  title="Edit Holiday"
                />
              )}
              {HasPermission("Holiday", "delete") && (
                <RiDeleteBinLine
                  style={{
                    cursor: "pointer",
                    fontSize: "20px",
                    color: "#ff4444",
                    transition: "color 0.3s",
                  }}
                  className="delete-icon"
                  onClick={() => handleDelete(params)}
                  title="Delete Holiday"
                />
              )}
            </div>
          );
        },
      },
    ],
    []
  );

  const paginationPageSize = 10;
  const paginationPageSizeSelector = [10, 20, 50, 100];

  const handleDateChange = ({ target: { value } }) => {
    const filteredHolidays = filteredHolidayList.filter((holiday) =>
      holiday.holidayDate.includes(value)
    );
    setHolidayList(filteredHolidays);
  };

  const preSubmit = () => {
    let elem = document.querySelector("#submitForm")
    if (elem) {
      elem.click()
    }
  }

  return (
    <div className="SettingBody">
      <Modal show={show} onHide={handleModalClose} backdrop="static">
        <Modal.Header closeButton>
          <Modal.Title className="color-white">Delete Holiday</Modal.Title>
        </Modal.Header>
        <Modal.Body>Are you sure! to delete this record?</Modal.Body>
        <Modal.Footer>
          <Button
            style={{
              backgroundColor: "gray",
              color: "#fff",
              marginRight: "5px",
              height: "30px",
              fontSize: "13px"
            }}
            onClick={handleModalClose}
          >
            Cancel
          </Button>
          <Button style={{
            backgroundColor: "red",
            color: "#fff",
            marginRight: "5px",
            height: "30px",
            fontSize: "13px"
          }} onClick={handleDeleteSubmit}>
            Delete
          </Button>
        </Modal.Footer>
      </Modal>
      <ToastContainer
        position="top-right"
        autoClose={2000}
        className="toast-custom"
      />

      <div className="SettingBody-card mt-3">
        <div
          className="Branches-body"
          style={{
            borderRadius: "7px",
            width: "100%",
            backgroundColor: "transparent",
          }}
        >
          <div
            className="Branches-table"
            style={{ width: "100%", marginTop: "-20px" }}
          >
            <Widgets
              icon={
                <WidgetsIcon
                  icon={
                    <Link to="/holiday-module" className="icon-color">
                      <ArrowBackIcon />
                    </Link>
                  }
                  title="Holiday"
                />
              }
              body={
                <>
                  <div className="Holiday-table-btn mb-2 mt-2 d-flex align-items-center justify-content-end">
                    <ButtonCom
                      type={"button"}
                      class_name={"p_btn universal-btn"}
                      text={"Add New Holidays"}
                      ext
                      url_or_onclick={handleClickOpen}
                      icon={<AddIcon />}
                      width={""}
                    />
                  </div>
                  <div
                    className="ag-theme-quartz custom-grid"
                    style={{ 
                      height: "calc(100vh - 285px)", 
                      width: "100%",
                      '--ag-header-height': '50px',
                      '--ag-row-height': '45px',
                    }}
                  >
                    <AgGridReact
                      rowData={Array.isArray(holidayList) ? holidayList : []}
                      columnDefs={columnDefs}
                      domLayout="autoHeight"
                      pagination={true}
                      paginationPageSize={paginationPageSize}
                      paginationPageSizeSelector={paginationPageSizeSelector}
                      onGridReady={onGridReady}
                      headerHeight={50}
                      rowHeight={45}
                      suppressCellFocus={true}
                      defaultColDef={{
                        resizable: true,
                        sortable: true,
                        filter: true,
                      }}
                      onFirstDataRendered={(params) => {
                        params.api.sizeColumnsToFit();
                      }}
                      className="ag-theme-quartz"
                    />
                  </div>

                  <div className="d-flex align-items-center justify-content-between custom-pagination px-3">
                    {gridApi && <CustomPagination gridApi={gridApi} />}
                  </div>
                </>
              }
            />
          </div>
        </div>
      </div>

      <Dialog
        fullWidth={true}
        maxWidth={"sm"}
        open={open}
        onClose={(event, reason) => {
          if (reason !== "backdropClick") {
            handleClose();
          }
        }}
        disableEscapeKeyDown
      >
        <DialogTitle className="dialog-title">
          <div className="dialog-title-icon">
            <span className="close-icon" onClick={handleClose}>
              X
            </span>
            <span className="title">
              {" "}
              {isEdit ? "Update Holiday" : "Add New Holiday"}
            </span>
          </div>
          <button className="universal-btn" onClick={preSubmit}>
            {isEdit ? "Update" : "Add"}
          </button>
        </DialogTitle>

        <Form
          noValidate
          validated={validated}
          onSubmit={isEdit ? handleEditSubmit : handleSubmit}
        >
          <DialogContent>
            <Row>
              <Col sm="12">
                <Form.Group className="mb-3">
                  <Form.Label className="color-white">Holiday Name</Form.Label>
                  <Form.Control
                    type="text"
                    name="holiday_name"
                    value={holiday.holiday_name}
                    placeholder="Enter Holiday Name"
                    onChange={handleChange}
                    className="universal-input"
                    required
                  />
                  <Form.Control.Feedback type={"invalid"}>
                    Please provide valid holiday name.
                  </Form.Control.Feedback>
                </Form.Group>
              </Col>
              <Col sm="12">
                <Form.Group className="mb-2">
                  <Form.Label className="color-white">Holiday Date</Form.Label>
                  <Form.Control
                    type="date"
                    name="holiday_date"
                    value={holiday.holiday_date}
                    onChange={handleChange}
                    required
                    className="universal-input"
                  />
                  <Form.Control.Feedback type={"invalid"}>
                    Please provide valid holiday date.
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
                lineHeight: "30px",
                height: "30px",
                width: "100px",
              }}
              className="universal-btn"
              id="submitForm"
            >
              Save
            </Button>
          </DialogActions>
        </Form>
      </Dialog>
    </div>
  );
};

export default Holiday;