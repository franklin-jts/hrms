import "./Holiday.css";
import { useCallback, useEffect, useState, useMemo } from "react";
import { Link, useParams } from "react-router-dom";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import AddIcon from "@mui/icons-material/Add";
import SearchIcon from "@mui/icons-material/Search";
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
import Holidays from "date-holidays"; // npm install date-holidays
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

// ─── date-holidays setup ──────────────────────────────────────────────────────
// Docs   : https://www.npmjs.com/package/date-holidays
// Install: npm install date-holidays
// Supports 100+ countries including India (IN), works fully offline
// Calculates holidays dynamically for any year — no hardcoding needed
// ─────────────────────────────────────────────────────────────────────────────

// Supported countries with their ISO codes
const SUPPORTED_COUNTRIES = [
  { code: "IN", name: "India" },
  { code: "US", name: "United States" },
  { code: "GB", name: "United Kingdom" },
  { code: "CA", name: "Canada" },
  { code: "AU", name: "Australia" },
  { code: "SG", name: "Singapore" },
  { code: "MY", name: "Malaysia" },
  { code: "PK", name: "Pakistan" },
  { code: "BD", name: "Bangladesh" },
  { code: "LK", name: "Sri Lanka" },
  { code: "NP", name: "Nepal" },
  { code: "PH", name: "Philippines" },
  { code: "ID", name: "Indonesia" },
  { code: "TH", name: "Thailand" },
  { code: "KR", name: "South Korea" },
  { code: "JP", name: "Japan" },
  { code: "CN", name: "China" },
  { code: "AE", name: "UAE" },
  { code: "SA", name: "Saudi Arabia" },
  { code: "EG", name: "Egypt" },
  { code: "NG", name: "Nigeria" },
  { code: "ZA", name: "South Africa" },
  { code: "BR", name: "Brazil" },
  { code: "MX", name: "Mexico" },
  { code: "FR", name: "France" },
  { code: "DE", name: "Germany" },
  { code: "IT", name: "Italy" },
  { code: "ES", name: "Spain" },
  { code: "NL", name: "Netherlands" },
  { code: "NZ", name: "New Zealand" },
];

/**
 * Fetch public holidays for a given year + country using date-holidays package.
 * Returns: [{ name, date }] sorted by date ascending
 */
const getHolidaysFromLib = (year, countryCode) => {
  try {
    const hd = new Holidays(countryCode);
    const raw = hd.getHolidays(parseInt(year));

    if (!raw || raw.length === 0) return [];

    return raw
      .filter((h) => h.type === "public") // only public / gazetted holidays
      .map((h) => ({
        name: h.name,
        // date-holidays returns date as "YYYY-MM-DD HH:mm:ss" — take only date part
        date: h.date.split(" ")[0],
        type: h.type,
      }))
      .sort((a, b) => a.date.localeCompare(b.date));
  } catch (err) {
    console.error("date-holidays error:", err);
    return [];
  }
};

// Year range: 5 years back → 5 years forward
const CURRENT_YEAR = new Date().getFullYear();
const YEAR_OPTIONS = Array.from({ length: 11 }, (_, i) => CURRENT_YEAR - 5 + i);

// ─────────────────────────────────────────────────────────────────────────────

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

  // Suggestion states
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const [searchYear, setSearchYear] = useState(CURRENT_YEAR);
  const [searchCountry, setSearchCountry] = useState("IN");
  const [searchQuery, setSearchQuery] = useState("");

  const [gridApi, setGridApi] = useState(null);
  const onGridReady = (p) => setGridApi(p.api);

  // ── Fetch saved holiday list ──────────────────────────────────────────────
  const fetchHolidayList = useCallback(() => {
    const path = `${getMyHolidayListPath}${params.id}`;
    dispatch(commonGetData(path));
  }, []);

  useEffect(() => { fetchHolidayList(); }, []);

  useEffect(() => {
    if (commonState.commonGetSuccess) {
      if (Array.isArray(commonState.commonGetData) && commonState.commonGetData.length) {
        setHolidayList(commonState.commonGetData);
        setFilteredHolidayList(commonState.commonGetData);
      }
    }
  }, [commonState.commonGetSuccess, commonState.commonGetError]);

  // ── Load holidays from date-holidays package (instant, offline) ───────────
  const handleSearchHolidays = () => {
    const list = getHolidaysFromLib(searchYear, searchCountry);

    if (list.length === 0) {
      toast.warning(`No public holiday data found for ${searchCountry} – ${searchYear}.`);
      setSuggestions([]);
      setShowSuggestions(true);
      return;
    }

    setSuggestions(list);
    setShowSuggestions(true);
    setSearchQuery("");
  };

  // Client-side filter within loaded suggestions
  const filteredSuggestions = useMemo(() => {
    if (!searchQuery.trim()) return suggestions;
    return suggestions.filter((s) =>
      s.name.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [suggestions, searchQuery]);

  // Populate form from a suggestion row
  const selectHoliday = (holidaySuggestion) => {
    setHoliday({
      ...holiday,
      holiday_name: holidaySuggestion.name,
      holiday_date: holidaySuggestion.date, // "YYYY-MM-DD" ✓
    });
    setShowSuggestions(false);
    setSuggestions([]);
    setSearchQuery("");
  };

  // ── Form handlers ─────────────────────────────────────────────────────────
  const handleChange = (e) => {
    const { name, value } = e.target;
    setHoliday({ ...holiday, [name]: value });
  };

  const handleSubmit = (e) => {
    const form = e.currentTarget;
    e.preventDefault();
    e.stopPropagation();
    if (form.checkValidity() === false) {
      setValidated(true);
    } else {
      dispatch(commonSaveData({ path: createMyHolidayPath, data: holiday }));
    }
  };

  const handleClickOpen = () => {
    setOpen(true);
    setShowSuggestions(false);
    setSuggestions([]);
    setSearchYear(CURRENT_YEAR);
    setSearchCountry("IN");
    setSearchQuery("");
  };

  const handleClose = () => {
    setHoliday({ ...holiday, holiday_name: "", holiday_date: "" });
    setValidated(false);
    setOpen(false);
    setIsEdit(false);
    setShowSuggestions(false);
    setSuggestions([]);
    setSearchQuery("");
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
    dispatch(commonSaveData({ path: updateMyHolidayPath, data: holiday }));
  };

  const handleDelete = (row) => { setDelId(row.data.holidayId); handleShow(); };

  const handleDeleteSubmit = () => {
    dispatch(commonSaveData({ path: deleteMyHolidayPath, data: { holidayId: delId } }));
    handleModalClose();
  };

  useEffect(() => {
    if (commonState.commonSuccess) {
      toast.success(commonState.commonMessage);
      setOpen(false);
      setIsEdit(false);
      dispatch(initCommonState());
      setHoliday({ ...holiday, holiday_name: "", holiday_date: "" });
      setShowSuggestions(false);
      setSuggestions([]);
      setTimeout(() => fetchHolidayList(), 100);
    }
    if (commonState.commonError) {
      toast.error(commonState.commonMessage);
      setOpen(false);
      fetchHolidayList();
      dispatch(initCommonState());
    }
  }, [commonState.commonSuccess, commonState.commonError]);

  // ── AG Grid column defs ───────────────────────────────────────────────────
  const columnDefs = useMemo(() => [
    {
      headerName: "S.No",
      width: 80,
      valueGetter: (p) => p.node.rowIndex + 1,
      cellStyle: { display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "500" },
      headerClass: "text-center",
      sortable: false, filter: false, suppressMovable: true, pinned: "left",
    },
    {
      headerName: "Holiday Name",
      field: "holidayName",
      flex: 2, minWidth: 250,
      cellStyle: { display: "flex", alignItems: "center", paddingLeft: "20px", fontWeight: "500" },
      headerClass: "text-left",
    },
    {
      headerName: "Date",
      field: "holidayDate",
      width: 200,
      cellStyle: { display: "flex", alignItems: "center", justifyContent: "center" },
      headerClass: "text-center",
      cellRenderer: (p) => {
        if (!p.value) return "-";
        return new Date(p.value).toLocaleDateString("en-IN", { year: "numeric", month: "long", day: "numeric" });
      },
    },
    {
      headerName: "Day",
      width: 130,
      cellStyle: { display: "flex", alignItems: "center", justifyContent: "center" },
      headerClass: "text-center",
      valueGetter: (p) => {
        if (!p.data.holidayDate) return "-";
        return new Date(p.data.holidayDate).toLocaleDateString("en-IN", { weekday: "long" });
      },
    },
    {
      headerName: "Actions",
      width: 150,
      cellStyle: { display: "flex", alignItems: "center", justifyContent: "center", gap: "15px" },
      headerClass: "text-center",
      sortable: false, filter: false,
      cellRenderer: (p) => (
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "15px", width: "100%", height: "100%" }}>
          {HasPermission("Holiday", "edit") && (
            <PiPencilSimpleLineBold
              style={{ cursor: "pointer", fontSize: "20px", color: "#666", transition: "color 0.3s" }}
              className="edit-icon"
              onClick={() => handleEdit(p)}
              title="Edit Holiday"
            />
          )}
          {HasPermission("Holiday", "delete") && (
            <RiDeleteBinLine
              style={{ cursor: "pointer", fontSize: "20px", color: "#ff4444", transition: "color 0.3s" }}
              className="delete-icon"
              onClick={() => handleDelete(p)}
              title="Delete Holiday"
            />
          )}
        </div>
      ),
    },
  ], []);

  const paginationPageSize = 10;
  const paginationPageSizeSelector = [10, 20, 50, 100];

  const preSubmit = () => {
    const elem = document.querySelector("#submitForm");
    if (elem) elem.click();
  };

  return (
    <div className="SettingBody">

      {/* ── Delete Confirmation Modal ── */}
      <Modal show={show} onHide={handleModalClose} backdrop="static">
        <Modal.Header closeButton>
          <Modal.Title className="color-white">Delete Holiday</Modal.Title>
        </Modal.Header>
        <Modal.Body>Are you sure! to delete this record?</Modal.Body>
        <Modal.Footer>
          <Button style={{ backgroundColor: "gray", color: "#fff", marginRight: "5px", height: "30px", fontSize: "13px" }} onClick={handleModalClose}>
            Cancel
          </Button>
          <Button style={{ backgroundColor: "red", color: "#fff", marginRight: "5px", height: "30px", fontSize: "13px" }} onClick={handleDeleteSubmit}>
            Delete
          </Button>
        </Modal.Footer>
      </Modal>

      <ToastContainer position="top-right" autoClose={2000} className="toast-custom" />

      {/* ── Main Table ── */}
      <div className="SettingBody-card mt-3">
        <div className="Branches-body" style={{ borderRadius: "7px", width: "100%", backgroundColor: "transparent" }}>
          <div className="Branches-table" style={{ width: "100%", marginTop: "-20px" }}>
            <Widgets
              icon={
                <WidgetsIcon
                  icon={<Link to="/holiday-module" className="icon-color"><ArrowBackIcon /></Link>}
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
                    style={{ height: "calc(100vh - 285px)", width: "100%", "--ag-header-height": "50px", "--ag-row-height": "45px" }}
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
                      defaultColDef={{ resizable: true, sortable: true, filter: true }}
                      onFirstDataRendered={(p) => p.api.sizeColumnsToFit()}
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

      {/* ── Add / Edit Holiday Dialog ── */}
      <Dialog
        fullWidth={true}
        maxWidth={"md"}
        open={open}
        onClose={(event, reason) => { if (reason !== "backdropClick") handleClose(); }}
        disableEscapeKeyDown
      >
        <DialogTitle className="dialog-title">
          <div className="dialog-title-icon">
            <span className="close-icon" onClick={handleClose}>X</span>
            <span className="title">{isEdit ? "Update Holiday" : "Add New Holiday"}</span>
          </div>
          <button className="universal-btn" onClick={preSubmit}>
            {isEdit ? "Update" : "Add"}
          </button>
        </DialogTitle>

        <Form noValidate validated={validated} onSubmit={isEdit ? handleEditSubmit : handleSubmit}>
          <DialogContent>
            <Row>
              {/* Holiday Name */}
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
                  <Form.Control.Feedback type="invalid">
                    Please provide valid holiday name.
                  </Form.Control.Feedback>
                </Form.Group>
              </Col>

              {/* Holiday Date */}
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
                  <Form.Control.Feedback type="invalid">
                    Please provide valid holiday date.
                  </Form.Control.Feedback>
                </Form.Group>
              </Col>
            </Row>

            {/* ── Public Holiday Picker (hidden in edit mode) ── */}
            {!isEdit && (
              <div style={{ marginTop: "20px", borderTop: "1px solid #2a2d3e", paddingTop: "20px" }}>

                {/* Section header */}
                <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "15px", flexWrap: "wrap" }}>
                  <SearchIcon style={{ color: "#8b5cf6" }} />
                  <span style={{ color: "#e2e8f0", fontWeight: "600" }}>Search Public Holidays</span>
                  <span style={{
                    fontSize: "10px", color: "#16a34a",
                    backgroundColor: "#052e16",
                    padding: "2px 8px", borderRadius: "20px", fontWeight: "600",
                  }}>
                    ✓ Offline · No API · Any Year
                  </span>
                </div>

                {/* Filters row: Year + Country + Button */}
                <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", marginBottom: "15px", alignItems: "center" }}>
                  {/* Year */}
                  <Form.Select
                    value={searchYear}
                    onChange={(e) => {
                      setSearchYear(Number(e.target.value));
                      setShowSuggestions(false);
                      setSuggestions([]);
                    }}
                    style={{ width: "130px", backgroundColor: "#1a1d2e", color: "#e2e8f0", border: "1px solid #2a2d3e" }}
                  >
                    {YEAR_OPTIONS.map((yr) => (
                      <option key={yr} value={yr}>{yr}</option>
                    ))}
                  </Form.Select>

                  {/* Country */}
                  <Form.Select
                    value={searchCountry}
                    onChange={(e) => {
                      setSearchCountry(e.target.value);
                      setShowSuggestions(false);
                      setSuggestions([]);
                    }}
                    style={{ width: "190px", backgroundColor: "#1a1d2e", color: "#e2e8f0", border: "1px solid #2a2d3e" }}
                  >
                    {SUPPORTED_COUNTRIES.map((c) => (
                      <option key={c.code} value={c.code}>{c.name}</option>
                    ))}
                  </Form.Select>

                  {/* Load button */}
                  <Button
                    onClick={handleSearchHolidays}
                    style={{
                      backgroundColor: "#6c47ff",
                      color: "#fff",
                      padding: "8px 20px",
                      border: "none",
                      borderRadius: "8px",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      gap: "5px",
                      textTransform: "none",
                    }}
                  >
                    <SearchIcon style={{ fontSize: "16px" }} /> Load Holidays
                  </Button>
                </div>

                {/* Filter box — shown only after list loads */}
                {showSuggestions && suggestions.length > 0 && (
                  <Form.Control
                    type="text"
                    placeholder="Filter holidays by name..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="universal-input"
                    style={{ marginBottom: "10px" }}
                  />
                )}

                {/* Holiday list */}
                {showSuggestions && (
                  <div style={{
                    maxHeight: "300px",
                    overflowY: "auto",
                    border: "1px solid #2a2d3e",
                    borderRadius: "8px",
                    backgroundColor: "#1a1d2e",
                  }}>
                    {filteredSuggestions.length > 0 ? (
                      filteredSuggestions.map((s, idx) => (
                        <div
                          key={idx}
                          onClick={() => selectHoliday(s)}
                          style={{
                            padding: "12px 16px",
                            borderBottom: "1px solid #2a2d3e",
                            cursor: "pointer",
                            transition: "background 0.2s",
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                          }}
                          onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "#2a2d3e")}
                          onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "transparent")}
                        >
                          <div>
                            <div style={{ fontWeight: "600", color: "#e2e8f0" }}>{s.name}</div>
                            <div style={{ fontSize: "12px", color: "#8b92a5", marginTop: "2px" }}>
                              {new Date(s.date + "T00:00:00").toLocaleDateString("en-IN", {
                                weekday: "long", year: "numeric", month: "long", day: "numeric",
                              })}
                            </div>
                          </div>
                          <Button
                            onClick={(e) => { e.stopPropagation(); selectHoliday(s); }}
                            style={{
                              backgroundColor: "#16a34a",
                              color: "#fff",
                              padding: "4px 12px",
                              fontSize: "12px",
                              border: "none",
                              borderRadius: "6px",
                              cursor: "pointer",
                              textTransform: "none",
                              minWidth: "60px",
                              flexShrink: 0,
                            }}
                          >
                            Select
                          </Button>
                        </div>
                      ))
                    ) : (
                      <div style={{ padding: "20px", textAlign: "center", color: "#8b92a5" }}>
                        {suggestions.length > 0
                          ? `No holidays match "${searchQuery}"`
                          : `No public holiday data found for ${searchCountry} – ${searchYear}`}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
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