import "./Holiday.css";
import { useCallback, useEffect, useState, useMemo } from "react";
import { Link, useParams } from "react-router-dom";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import Button from "@mui/material/Button";
import { Form, Row, Col } from "react-bootstrap";
import ButtonCom from "../../../components/button/button";
import AddIcon from "@mui/icons-material/Add";
import Modal from "react-bootstrap/Modal";
import { ToastContainer } from "react-toastify";
import { AgGridReact } from "ag-grid-react";
import { useDispatch, useSelector } from "react-redux";
import Holidays from "date-holidays";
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
import { useGlobalToast } from "../../../stopOldToastGlobally.js";

const CURRENT_YEAR = new Date().getFullYear();
const YEAR_OPTIONS = Array.from({ length: 6 }, (_, i) => CURRENT_YEAR - 1 + i);

const MONTH_OPTIONS = [
  { value: "", label: "All Months" },
  { value: "01", label: "January" },
  { value: "02", label: "February" },
  { value: "03", label: "March" },
  { value: "04", label: "April" },
  { value: "05", label: "May" },
  { value: "06", label: "June" },
  { value: "07", label: "July" },
  { value: "08", label: "August" },
  { value: "09", label: "September" },
  { value: "10", label: "October" },
  { value: "11", label: "November" },
  { value: "12", label: "December" },
];

// ─── Load India public holidays only ─────────────────────────────────────────
const loadGovtHolidays = (year) => {
  try {
    const hd = new Holidays("IN");
    const raw = hd.getHolidays(parseInt(year));
    if (!raw || raw.length === 0) return [];
    return raw
      .filter((h) => h.type === "public")
      .map((h) => ({
        holidayName: h.name,
        holidayDate: h.date.split(" ")[0],
        isGovt: true,
        isSaved: false,
      }))
      .sort((a, b) => a.holidayDate.localeCompare(b.holidayDate));
  } catch {
    return [];
  }
};

// ─── Toggle Switch Component ─────────────────────────────────────────────────
const ToggleSwitch = ({ isEnabled, isDisabled, label, color, onChange, showStatus = true }) => (
  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "3px" }}>
    <div
      onClick={() => !isDisabled && onChange(!isEnabled)}
      style={{
        width: "40px", height: "22px", borderRadius: "11px",
        backgroundColor: isEnabled ? color : isDisabled ? "#1a1d2e" : "#2a2d3e",
        position: "relative",
        cursor: isDisabled ? "not-allowed" : "pointer",
        transition: "background-color 0.25s",
        opacity: isDisabled ? 0.4 : 1,
      }}
    >
      <div
        style={{
          position: "absolute", top: "3px",
          left: isEnabled ? "21px" : "3px",
          width: "16px", height: "16px", borderRadius: "50%",
          backgroundColor: "#fff",
          transition: "left 0.25s",
          boxShadow: "0 1px 4px rgba(0,0,0,0.3)",
        }}
      />
    </div>
    {showStatus && (
      <span
        style={{
          fontSize: "9px", fontWeight: "700", letterSpacing: "0.06em", textTransform: "uppercase",
          color: isDisabled ? "#3a3d4e" : isEnabled ? color : "#6b7280",
        }}
      >
        {label}
      </span>
    )}
  </div>
);

// ─── Main Component ───────────────────────────────────────────────────────────
const Holiday = () => {
  const params = useParams();
  const moduleId = params.id;
  const dispatch = useDispatch();
  const commonState = useSelector((s) => s.common);
  const toast = useGlobalToast();
  const user = JSON.parse(localStorage.getItem("user_data")) || {};

  const [savedList, setSavedList] = useState([]);
  const [mergedList, setMergedList] = useState([]);
  const [selectedYear, setSelectedYear] = useState(CURRENT_YEAR);
  const [selectedMonth, setSelectedMonth] = useState("");

  const [open, setOpen] = useState(false);
  const [validated, setValidated] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [showDel, setShowDel] = useState(false);
  const [delId, setDelId] = useState(null);
  const [gridApi, setGridApi] = useState(null);
  const [pendingToggleAction, setPendingToggleAction] = useState(null);

  const [isModalSaving, setIsModalSaving] = useState(false);

  // 🔧 REMOVED userId from emptyHoliday
  const emptyHoliday = {
    moduleId,
    holiday_name: "",
    holiday_date: "",
    rh_status: "0",
    leave_status: "0",
  };
  const [holiday, setHoliday] = useState(emptyHoliday);

  // Fetch saved list
  const fetchHolidayList = useCallback(() => {
    dispatch(commonGetData(`${getMyHolidayListPath}${params.id}`));
  }, [dispatch, params.id]);

  useEffect(() => {
    fetchHolidayList();
  }, [fetchHolidayList]);

  useEffect(() => {
    if (commonState.commonGetSuccess) {
      const data = Array.isArray(commonState.commonGetData) ? commonState.commonGetData : [];
      setSavedList(data);
    }
  }, [commonState.commonGetSuccess]);

  // Merge + Month Filter
  useEffect(() => {
    const govtHolidays = loadGovtHolidays(selectedYear);

    const savedByDate = {};
    savedList.forEach((s) => {
      const dateKey = s.holidayDate || s.holiday_date;
      if (dateKey) {
        savedByDate[dateKey] = {
          ...s,
          holidayName: s.holidayName || s.holiday_name,
          holidayDate: dateKey,
          rhStatus: s.rh_status || s.rhStatus || "0",
          leaveStatus: s.leave_status || s.leaveStatus || "0",
          isGovt: true,
          isSaved: true,
          holidayId: s.holidayId || s.holiday_id,
        };
      }
    });

    const govtDates = new Set(govtHolidays.map((g) => g.holidayDate));
    let govtMerged = govtHolidays.map((g) => savedByDate[g.holidayDate] || g);

    if (selectedMonth) {
      govtMerged = govtMerged.filter((item) => {
        if (!item.holidayDate) return false;
        return item.holidayDate.substring(5, 7) === selectedMonth;
      });
    }

    const customSaved = savedList
      .filter((s) => {
        const date = s.holidayDate || s.holiday_date;
        return date && !govtDates.has(date);
      })
      .map((s) => ({
        ...s,
        holidayName: s.holidayName || s.holiday_name,
        holidayDate: s.holidayDate || s.holiday_date,
        rhStatus: s.rh_status || s.rhStatus || "0",
        leaveStatus: s.leave_status || s.leaveStatus || "0",
        isGovt: false,
        isSaved: true,
        holidayId: s.holidayId || s.holiday_id,
      }));

    let filteredCustom = customSaved;
    if (selectedMonth) {
      filteredCustom = customSaved.filter((item) => {
        if (!item.holidayDate) return false;
        return item.holidayDate.substring(5, 7) === selectedMonth;
      });
    }

    const merged = [...govtMerged, ...filteredCustom].sort((a, b) =>
      (a.holidayDate || "").localeCompare(b.holidayDate || "")
    );

    setMergedList(merged);
  }, [savedList, selectedYear, selectedMonth]);

  // 🔧 UPDATED: Removed userId from create request
  const handleSaveGovtHolidayWithStatus = useCallback((row, rhStatus, leaveStatus) => {
    const toggleData = {
      moduleId,
      holiday_name: row.holidayName,
      holiday_date: row.holidayDate,
      rh_status: rhStatus,
      leave_status: leaveStatus,
    };
    
    dispatch(commonSaveData({
      path: createMyHolidayPath,
      data: toggleData,
    }));
    
    setPendingToggleAction({
      holidayDate: row.holidayDate,
      rhStatus: rhStatus,
      leaveStatus: leaveStatus
    });
  }, [dispatch, moduleId]);

  // 🔧 UPDATED: Removed userId from update request
  const handleRHToggle = useCallback((row, newVal) => {
    const newRhStatus = newVal ? "1" : "0";
    const newLeaveStatus = "0";
    
    const updatedSavedList = savedList.map(item => {
      const itemDate = item.holidayDate || item.holiday_date;
      if (itemDate === row.holidayDate && (item.holidayId === row.holidayId)) {
        return {
          ...item,
          rh_status: newRhStatus,
          leave_status: newLeaveStatus
        };
      }
      return item;
    });
    setSavedList(updatedSavedList);
    
    dispatch(commonSaveData({
      path: updateMyHolidayPath,
      data: {
        moduleId,
        holidayId: row.holidayId,
        holiday_name: row.holidayName,
        holiday_date: row.holidayDate,
        rh_status: newRhStatus,
        leave_status: newLeaveStatus,
      },
    }));
  }, [dispatch, moduleId, savedList]);

  // 🔧 UPDATED: Removed userId from update request
  const handleLeaveToggle = useCallback((row, newVal) => {
    const newLeaveStatus = newVal ? "1" : "0";
    const newRhStatus = "0";
    
    const updatedSavedList = savedList.map(item => {
      const itemDate = item.holidayDate || item.holiday_date;
      if (itemDate === row.holidayDate && (item.holidayId === row.holidayId)) {
        return {
          ...item,
          rh_status: newRhStatus,
          leave_status: newLeaveStatus
        };
      }
      return item;
    });
    setSavedList(updatedSavedList);
    
    dispatch(commonSaveData({
      path: updateMyHolidayPath,
      data: {
        moduleId,
        holidayId: row.holidayId,
        holiday_name: row.holidayName,
        holiday_date: row.holidayDate,
        rh_status: newRhStatus,
        leave_status: newLeaveStatus,
      },
    }));
  }, [dispatch, moduleId, savedList]);

  // ── SUCCESS / ERROR ───────────────────────────────────────────────────────
  useEffect(() => {
    if (commonState.commonSuccess) {
      toast.success(commonState.commonMessage);
      dispatch(initCommonState());
      
      if (isModalSaving) {
        setOpen(false);
        setHoliday(emptyHoliday);
        setValidated(false);
        setIsEdit(false);
        setIsModalSaving(false);
      }
      
      setTimeout(fetchHolidayList, 100);
    }
    if (commonState.commonError) {
      toast.error(commonState.commonMessage);
      dispatch(initCommonState());
      setIsModalSaving(false);
      
      fetchHolidayList();
    }
  }, [commonState.commonSuccess, commonState.commonError, toast, dispatch, fetchHolidayList, isModalSaving, emptyHoliday]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setHoliday((p) => ({ ...p, [name]: value }));
  };

  // ── Add submit ────────────────────────────────────────────────────────────
  const handleSubmit = (e) => {
    const form = e.currentTarget;
    e.preventDefault();
    e.stopPropagation();
    if (form.checkValidity() === false) {
      setValidated(true);
      return;
    }
    setIsModalSaving(true);
    dispatch(commonSaveData({ path: createMyHolidayPath, data: holiday }));
  };

  // ── Edit submit ───────────────────────────────────────────────────────────
  const handleEditSubmit = (e) => {
    e.preventDefault();
    setIsModalSaving(true);
    dispatch(commonSaveData({ path: updateMyHolidayPath, data: holiday }));
  };

  const handleClickOpen = () => {
    setHoliday(emptyHoliday);
    setValidated(false);
    setIsEdit(false);
    setOpen(true);
  };

  const handleClose = () => {
    setHoliday(emptyHoliday);
    setValidated(false);
    setOpen(false);
    setIsEdit(false);
    setIsModalSaving(false);
  };

  // 🔧 UPDATED: Removed userId from edit
  const handleEdit = (row) => {
    setIsEdit(true);
    setHoliday({
      moduleId,
      holidayId: row.data.holidayId,
      holiday_name: row.data.holidayName,
      holiday_date: row.data.holidayDate,
      rh_status: row.data.rhStatus ?? "0",
      leave_status: row.data.leaveStatus ?? "0",
    });
    setOpen(true);
  };

  const handleDelete = (row) => {
    setDelId(row.data.holidayId);
    setShowDel(true);
  };

  // 🔧 UPDATED: Removed userId from delete request
  const handleDeleteSubmit = () => {
    dispatch(commonSaveData({ path: deleteMyHolidayPath, data: { holidayId: delId } }));
    setShowDel(false);
  };

  const preSubmit = () => document.querySelector("#submitForm")?.click();

  const columnDefs = useMemo(() => [
    {
      headerName: "S.No",
      width: 70,
      valueGetter: (p) => p.node.rowIndex + 1,
      cellStyle: { display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "600" },
      headerClass: "text-center",
      sortable: false,
      filter: false,
      suppressMovable: true,
      pinned: "left",
    },
    {
      headerName: "Month",
      width: 180,
      cellStyle: { display: "flex", alignItems: "center", justifyContent: "center" },
      headerClass: "text-center",
      valueGetter: (p) => {
        if (!p.data.holidayDate) return "-";
        return new Date(p.data.holidayDate + "T00:00:00").toLocaleDateString("en-IN", { month: "long", year: "numeric" });
      },
    },
    {
      headerName: "Date",
      field: "holidayDate",
      width: 120,
      cellStyle: { display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "600" },
      headerClass: "text-center",
      cellRenderer: (p) => {
        if (!p.value) return "-";
        return new Date(p.value + "T00:00:00").toLocaleDateString("en-IN", { day: "2-digit", month: "2-digit", year: "numeric" });
      },
    },
    {
      headerName: "Day",
      width: 130,
      cellStyle: { display: "flex", alignItems: "center", justifyContent: "center" },
      headerClass: "text-center",
      valueGetter: (p) => {
        if (!p.data.holidayDate) return "-";
        return new Date(p.data.holidayDate + "T00:00:00").toLocaleDateString("en-IN", { weekday: "long" });
      },
    },
    {
      headerName: "Holiday Name",
      field: "holidayName",
      flex: 2,
      minWidth: 250,
      cellStyle: { display: "flex", alignItems: "center", paddingLeft: "16px", fontWeight: "600" },
      headerClass: "text-left",
      cellRenderer: (p) => <span>{p.value}</span>,
    },
    {
      headerName: "Restricted Holiday",
      width: 160,
      cellStyle: { display: "flex", alignItems: "center", justifyContent: "center" },
      headerClass: "text-center",
      sortable: false,
      filter: false,
      cellRenderer: (p) => {
        const rhOn = p.data.rhStatus === "1" || p.data.rhStatus === 1;
        const leaveOn = p.data.leaveStatus === "1" || p.data.leaveStatus === 1;
        const isDisabled = !rhOn && leaveOn;
        
        return (
          <div style={{ textAlign: "center" }}>
            <ToggleSwitch
              isEnabled={rhOn}
              isDisabled={isDisabled}
              label={rhOn ? "Enabled" : "Disabled"}
              color="#f59e0b"
              onChange={(newVal) => {
                if (!p.data.isSaved) {
                  handleSaveGovtHolidayWithStatus(p.data, newVal ? "1" : "0", "0");
                } else {
                  handleRHToggle(p.data, newVal);
                }
              }}
              showStatus={true}
            />
          </div>
        );
      },
    },
    {
      headerName: "Leave",
      width: 140,
      cellStyle: { display: "flex", alignItems: "center", justifyContent: "center" },
      headerClass: "text-center",
      sortable: false,
      filter: false,
      cellRenderer: (p) => {
        const rhOn = p.data.rhStatus === "1" || p.data.rhStatus === 1;
        const leaveOn = p.data.leaveStatus === "1" || p.data.leaveStatus === 1;
        const isDisabled = !leaveOn && rhOn;
        
        return (
          <div style={{ textAlign: "center" }}>
            <ToggleSwitch
              isEnabled={leaveOn}
              isDisabled={isDisabled}
              label={leaveOn ? "Applicable" : "Not Applicable"}
              color="#2ecc71"
              onChange={(newVal) => {
                if (!p.data.isSaved) {
                  handleSaveGovtHolidayWithStatus(p.data, "0", newVal ? "1" : "0");
                } else {
                  handleLeaveToggle(p.data, newVal);
                }
              }}
              showStatus={true}
            />
          </div>
        );
      },
    },
  ], [handleSaveGovtHolidayWithStatus, handleRHToggle, handleLeaveToggle]);

  const paginationPageSize = 20;
  const paginationPageSizeSelector = [20, 50, 100];

  const savedCount = mergedList.filter((r) => r.isSaved).length;

  return (
    <div className="SettingBody">
      {/* Delete Modal */}
      <Modal show={showDel} onHide={() => setShowDel(false)} backdrop="static">
        <Modal.Header closeButton>
          <Modal.Title className="color-white">Delete Holiday</Modal.Title>
        </Modal.Header>
        <Modal.Body>Are you sure you want to delete this holiday?</Modal.Body>
        <Modal.Footer>
          <Button style={{ backgroundColor: "gray", color: "#fff", height: "30px", fontSize: "13px", marginRight: "6px" }} onClick={() => setShowDel(false)}>
            Cancel
          </Button>
          <Button style={{ backgroundColor: "red", color: "#fff", height: "30px", fontSize: "13px" }} onClick={handleDeleteSubmit}>
            Delete
          </Button>
        </Modal.Footer>
      </Modal>

      <ToastContainer position="top-right" autoClose={2000} className="toast-custom" />

      {/* Main Table */}
      <div className="SettingBody-card mt-3">
        <div className="Branches-body" style={{ borderRadius: "7px", width: "100%", backgroundColor: "transparent" }}>
          <div className="Branches-table" style={{ width: "100%", marginTop: "-20px" }}>
            <Widgets
              icon={
                <WidgetsIcon
                  icon={<Link to="/holiday-module" className="icon-color"><ArrowBackIcon /></Link>}
                  title="Holiday List"
                />
              }
              body={
                <>
                  {/* Top Controls */}
                  <div style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    flexWrap: "wrap",
                    gap: "12px",
                    padding: "8px 4px 12px",
                    borderBottom: "1px solid #2a2d3e",
                    marginBottom: "12px",
                  }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
                      <Form.Select
                        value={selectedYear}
                        onChange={(e) => setSelectedYear(Number(e.target.value))}
                        style={{ width: "110px", backgroundColor: "#1a1d2e", color: "#e2e8f0", border: "1px solid #2a2d3e", borderRadius: "8px" }}
                      >
                        {YEAR_OPTIONS.map((yr) => <option key={yr} value={yr}>{yr}</option>)}
                      </Form.Select>

                      <Form.Select
                        value={selectedMonth}
                        onChange={(e) => setSelectedMonth(e.target.value)}
                        style={{ width: "140px", backgroundColor: "#1a1d2e", color: "#e2e8f0", border: "1px solid #2a2d3e", borderRadius: "8px" }}
                      >
                        {MONTH_OPTIONS.map((m) => (
                          <option key={m.value} value={m.value}>{m.label}</option>
                        ))}
                      </Form.Select>

                      <span style={{ fontSize: "11px", color: "#2ecc71", background: "rgba(46,204,113,0.08)", border: "1px solid rgba(46,204,113,0.25)", borderRadius: "20px", padding: "3px 10px", fontWeight: "600" }}>
                        {savedCount} Selected
                      </span>
                    </div>

                    <ButtonCom
                      type="button"
                      class_name="p_btn universal-btn"
                      text="Add Custom Holiday"
                      ext
                      url_or_onclick={handleClickOpen}
                      icon={<AddIcon />}
                    />
                  </div>

                  {/* AG Grid */}
                  <div className="ag-theme-quartz custom-grid" style={{ width: "100%", "--ag-header-height": "50px", "--ag-row-height": "52px" }}>
                    <AgGridReact
                      rowData={mergedList}
                      columnDefs={columnDefs}
                      domLayout="autoHeight"
                      pagination={true}
                      paginationPageSize={paginationPageSize}
                      paginationPageSizeSelector={paginationPageSizeSelector}
                      onGridReady={(p) => setGridApi(p.api)}
                      headerHeight={50}
                      rowHeight={52}
                      suppressCellFocus={true}
                      defaultColDef={{ resizable: true, sortable: true, filter: true }}
                      onFirstDataRendered={(p) => p.api.sizeColumnsToFit()}
                      getRowStyle={(p) => {
                        if (!p.data?.isSaved) {
                          return { background: "rgba(108,71,255,0.04)", borderLeft: "3px solid rgba(108,71,255,0.3)" };
                        }
                        return null;
                      }}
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

      {/* Add/Edit Modal */}
      <Dialog fullWidth maxWidth="sm" open={open} onClose={handleClose} disableEscapeKeyDown>
        <DialogTitle className="dialog-title">
          <div className="dialog-title-icon">
            <span className="close-icon" onClick={handleClose}>X</span>
            <span className="title">{isEdit ? "Edit Holiday" : "Add Custom Holiday"}</span>
          </div>
          <button className="universal-btn" onClick={preSubmit}>
            {isEdit ? "Update" : "Add"}
          </button>
        </DialogTitle>

        <Form noValidate validated={validated} onSubmit={isEdit ? handleEditSubmit : handleSubmit}>
          <DialogContent>
            <Row>
              <Col sm="12">
                <Form.Group className="mb-3">
                  <Form.Label className="color-white">Holiday Name <span style={{ color: "#ff4444" }}>*</span></Form.Label>
                  <Form.Control
                    type="text"
                    name="holiday_name"
                    value={holiday.holiday_name}
                    placeholder="e.g. Company Foundation Day"
                    onChange={handleChange}
                    className="universal-input"
                    required
                  />
                </Form.Group>
              </Col>
              <Col sm="12">
                <Form.Group className="mb-3">
                  <Form.Label className="color-white">Holiday Date <span style={{ color: "#ff4444" }}>*</span></Form.Label>
                  <Form.Control
                    type="date"
                    name="holiday_date"
                    value={holiday.holiday_date}
                    onChange={handleChange}
                    required
                    className="universal-input"
                  />
                </Form.Group>
              </Col>
            </Row>
          </DialogContent>
          <DialogActions>
            <Button type="submit" id="submitForm" style={{ display: "none" }}>Save</Button>
          </DialogActions>
        </Form>
      </Dialog>
    </div>
  );
};

export default Holiday;