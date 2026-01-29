import "./Shifts.css";
import { useCallback, useEffect, useState, useMemo } from "react";
import { Link } from "react-router-dom";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import Button from "@mui/material/Button";
import { Form, InputGroup, Row, Col } from "react-bootstrap";
import ButtonCom from "../../../components/button/button";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import AddIcon from "@mui/icons-material/Add";
import { PiPencilSimpleLineBold } from "react-icons/pi";
import { MdOutlineAssignmentTurnedIn } from "react-icons/md";
import { PiUserCheck } from "react-icons/pi";
import { RiDeleteBinLine } from "react-icons/ri";
import { IoIosArrowUp, IoIosArrowDown } from "react-icons/io";
import Modal from "react-bootstrap/Modal";
import { ToastContainer, toast } from "react-toastify";
import { AgGridReact } from "ag-grid-react";
import Select from "react-select";
import FormControl from "@mui/material/FormControl";
import makeAnimated from "react-select/animated";

import Widgets from "../../../components/Widgets";
import WidgetsIcon from "../../../components/Widgets/icon";

import CustomPagination from "../../../components/CustomPagination";
import { HasPermission } from "../../../services/hasPermission";
import AssignEmployee from "../../../components/AssignEmployee";
// Redux =================================
import { useDispatch, useSelector } from "react-redux";
import {
  saveShift,
  fetchData,
  initState,
} from "../../../redux/slices/shiftsSlice";
import {
  commonSaveData,
  initCommonState,
  commonGetDataFourth,
} from "../../../redux/slices/commonSlice";
import {
  getStaffListPath,
  updateShiftPath,
  deleteShiftPath,
  assignEmployeeShiftPath,
} from "../../../services/config";
import {
  fetchBranchData,
  initBranchState,
} from "../../../redux/slices/branchSlice";
import {
  fetchDepartmentData,
  initDepartState,
} from "../../../redux/slices/departmentSlice.js";
// Shifts

const animatedComponents = makeAnimated();

// Main Component ===========================================
const Shifts = () => {
  const user = JSON.parse(localStorage.getItem("user_data")) || {};
  const dispatch = useDispatch();
  const state = useSelector((state) => state.shift);
  const commonState = useSelector((state) => state.common);
  const departmentStore = useSelector((state) => state.department);
  const branchStore = useSelector((state) => state.branch);
  const themeStore = useSelector((state) => state.theme)

  const [open, setOpen] = useState(false);
  const [validated, setValidated] = useState(false);
  const [shiftId, setShiftId] = useState("");
  const [show1, setShow1] = useState(false);
  const [employeeList, setEmployeeList] = useState([]);
  const [filterEmployeeList, setFilterEmployeeList] = useState([]);
  const [shiftList, setShiftList] = useState([]);
  const [shiftType, setShiftType] = useState("")
  const [shiftData, setShiftData] = useState({
    userId: user.user_id,
    shiftId: null,
    shiftName: "",
    shiftType: null,
  });
  const [fixedData, setFixedData] = useState([
    {
      sun: 1,
      mon: 1,
      tue: 1,
      wed: 1,
      thi: 1,
      fri: 1,
      sat: 1,
      shiftStartTime: "",
      shiftEndTime: "",
      breakDuration: "",
      gracePeriod: "",
      lateByHours: "",
      weekOff: "",
      fromAmPm: "AM",
      toAmPm: "AM",
      weekOffDays: [],
    },
  ]);

  const [flexibleData, setFlexibleData] = useState([
    {
      sun: 1,
      mon: 1,
      tue: 1,
      wed: 1,
      thi: 1,
      fri: 1,
      sat: 1,
      grossHours: "",
      breakDuration: "",
      lateByHours: "",
      weekOff: "",
      weekOffDays: [],
    },
  ]);
  const [isAlert, setIsAlert] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [show, setShow] = useState(false);
  const [delId, setDelId] = useState(null);
  const [selectIs, setSelectIs] = useState(true);
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [selectedUsersList, setSelectedUsersList] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const paginationPageSize = 10;
  const paginationPageSizeSelector = [10, 20, 50, 100];
  const isSelectAll =
    selectedUsers.length === employeeList.length && employeeList.length > 0;

  const [branchList, setBranchList] = useState([]);
  const [departmentList, setDepartmentList] = useState([]);
  const [dbState, setDbState] = useState({
    branchId: "",
    departmentId: "",
  });

  const [gridApi, setGridApi] = useState(null);

  const onGridReady = useCallback((params) => {
    setGridApi(params.api);
  }, []);

  const handleModalClose1 = () => {
    setShow1(false);
    setSelectedUsers([]);
    setSelectedUsersList([]);
    setSearchQuery("");
    setDbState((pre) => ({
      ...pre,
      branchId: "",
      departmentId: "",
    }))
  };

  const handleShow1 = () => setShow1(true);

  const getEmployeeList = useCallback((shiftId) => {
    const path = getStaffListPath(user.user_id, shiftId, dbState.branchId, dbState.departmentId);
    dispatch(commonGetDataFourth(path));
  }, []);

  useEffect(() => {
    const path = getStaffListPath(user.user_id, shiftId, dbState.branchId, dbState.departmentId);
    dispatch(commonGetDataFourth(path));
  }, [dbState.branchId, dbState.departmentId])

  useEffect(() => {
    if (commonState.commonGetFourthSuccess) {
      if (searchQuery != "") {
        searchEmployees(searchQuery, commonState.commonGetFourthData)
      } else {
        setEmployeeList(commonState.commonGetFourthData);
        setFilterEmployeeList(commonState.commonGetFourthData);
        const initiallySelected = commonState.commonGetFourthData
          .filter((row) => row.shiftAssignedStatus === "1")
          .map((row) => row.staffId);

        setSelectedUsers(initiallySelected);
        const initiallySelectedUsers = commonState.commonGetFourthData
          .filter((row) => row.shiftAssignedStatus === "1") // Check API ka "selected: true"
          .map((row) => row);
        setSelectedUsersList(initiallySelectedUsers);
      }

      dispatch(initCommonState());
    }
  }, [commonState]);

  const [outletName, setOutletName] = useState("");
  const handleAssignId = (data) => {
    setShiftId(data.shiftId);
    setOutletName(data.shiftName);
    getEmployeeList(data.shiftId);
    setTimeout(() => {
      handleShow1();
    }, 100);
  };

  const getShiftList = useCallback(() => {
    dispatch(fetchData(shiftData.userId));
    dispatch(fetchBranchData());
    dispatch(fetchDepartmentData(user.user_id));
  }, []);

  useEffect(() => {
    getShiftList();
  }, []);

  useEffect(() => {
    if (state.shiftGetSuccess) {
      setShiftList(state.shiftGetData);
    }
  }, [state.shiftGetSuccess]);

  const handleClickOpen = () => {
    setOpen(true);
  };

  const handleClose = () => {
    setIsAlert(false)
    setShiftType("")
    setShiftData({
      ...shiftData,
      shiftName: "",
      shiftType: null,
    });
    setFixedData([
      {
        sun: 1,
        mon: 1,
        tue: 1,
        wed: 1,
        thi: 1,
        fri: 1,
        sat: 1,
        shiftStartTime: "",
        shiftEndTime: "",
        breakDuration: "",
        gracePeriod: "",
        lateByHours: "",
        weekOff: "",
        fromAmPm: "AM",
        toAmPm: "AM",
        weekOffDays: [],
      },
    ]);
    setFlexibleData([
      {
        sun: 1,
        mon: 1,
        tue: 1,
        wed: 1,
        thi: 1,
        fri: 1,
        sat: 1,
        grossHours: "",
        breakDuration: "",
        lateByHours: "",
        weekOff: "",
        weekOffDays: [],
      },
    ]);
    setValidated(false);
    setOpen(false);
    setTimeout(() => {
      setIsEdit(false);
    }, 500);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setShiftData({
      ...shiftData,
      [name]: value,
    });
  };

  const validateTimeInput = (value) => {
    // Empty ya सिर्फ numbers/colon allow करें
    if (!/^(\d{0,2})(:?)(\d{0,2})?$/.test(value)) return false;

    const [hourStr, minuteStr] = value.split(":");

    // Hour validate
    const hour = parseInt(hourStr, 10);
    if (
      hourStr &&
      (isNaN(hour) ||
        hourStr.length > 2 ||
        hourStr == "00" ||
        hour < 0 ||
        hour > 12)
    )
      return false;

    // Minute validate (if present)
    if (minuteStr !== undefined) {
      const minute = parseInt(minuteStr, 10);
      if (minuteStr && (isNaN(minute) || minute < 0 || minute > 59))
        return false;
      if (hour === 12 && minute > 0) return false;
    }

    return true;
  };

  const handleFixedTimeChange = (e, index) => {
    const { name, value } = e.target;
    const newArr = [...fixedData];
    if (/^[0-9:]*$/.test(value)) {
      if (validateTimeInput(value)) {
        newArr[index][name] = value;
        setFixedData(newArr);
      }
    }
    setIsAlert(true)
  };

  const handleFixedChange = (e, index) => {
    const { name, value } = e.target;
    const newArr = [...fixedData];
    if (/^[0-9:]*$/.test(value)) {
      if (value.length > 3) {
      } else {
        newArr[index][name] = value;
        setFixedData(newArr);
      }
    }
  };

  const handleBreakDuration = (e, index) => {
    const { name, value } = e.target;
    const newArr = [...fixedData];
    if (value > 120) {
    } else {
      newArr[index][name] = value;
      setFixedData(newArr);
    }
    setIsAlert(true)
  };

  const handleFixedLateBy = (e, index) => {
    const { name, value } = e.target;
    const newArr = [...fixedData];
    if (value > 8) {
    } else {
      newArr[index][name] = value;
      setFixedData(newArr);
    }
    setIsAlert(true)
  };

  const handleFlexibleLateBy = (e, index) => {
    const { name, value } = e.target;
    const newArr = [...flexibleData];
    if (value > 8) {
    } else {
      newArr[index][name] = value;
      setFlexibleData(newArr);
    }

    setIsAlert(true)
  };

  const handleMandatoryHrs = (e, index) => {
    const { name, value } = e.target;
    const newArr = [...fixedData];
    if (value > 9) {
    } else {
      newArr[index][name] = value;
      setFixedData(newArr);
    }
    setIsAlert(true)
  };

  const handleCheckChange = (e, idx, type) => {
    const { checked } = e.target;
    if (type == "fixed") {
      const newArr = [...fixedData];
      newArr[idx].weekOff = checked ? 1 : 0;
      setFixedData(newArr);
      if (!checked) {
        newArr[idx].shiftStartTime = "";
        newArr[idx].shiftEndTime = "";
        newArr[idx].gracePeriod = "";
        newArr[idx].lateByHours = "";
        newArr[idx].weekOff = "";
        newArr[idx].fromAmPm = "AM";
        newArr[idx].toAmPm = "AM";
        newArr[idx].weekOffDays = [];
      }
    }
    if (type == "flexible") {
      const newArr = [...flexibleData];
      newArr[idx].weekOff = checked ? 1 : 0;
      setFlexibleData(newArr);
      if (!checked) {
        newArr[idx].grossHours = "";
        newArr[idx].lateByHours = "";
        newArr[idx].weekOff = "";
        newArr[idx].weekOffDays = [];
      }
    }

    setIsAlert(true)
  };

  const handleShiftType = (val) => {
    setValidated(false);
    setShiftData({
      ...shiftData,
      shiftType: val,
    });
    if (val == 1) {
      setFlexibleData([
        {
          sun: 1,
          mon: 1,
          tue: 1,
          wed: 1,
          thi: 1,
          fri: 1,
          sat: 1,
          grossHours: "",
          breakDuration: "",
          lateByHours: "",
          weekOff: "",
          weekOffDays: [],
        },
      ]);
    }
    if (val == 2) {
      setFixedData([
        {
          sun: 1,
          mon: 1,
          tue: 1,
          wed: 1,
          thi: 1,
          fri: 1,
          sat: 1,
          shiftStartTime: "",
          shiftEndTime: "",
          breakDuration: "",
          gracePeriod: "",
          lateByHours: "",
          weekOff: "",
          fromAmPm: "AM",
          toAmPm: "AM",
          weekOffDays: [],
        },
      ]);
    }
  };

  // Add increase/decrease handlers for Fixed shift
  const handleBreakDurationIncrease = (index) => {
    const newArr = [...fixedData];
    const currentValue = parseInt(newArr[index].breakDuration || 0);
    if (currentValue < 120) {
      newArr[index] = {
        ...newArr[index],
        breakDuration: (currentValue + 1).toString()
      };
      setFixedData(newArr);
      setIsAlert(true);
    }
  };

  const handleBreakDurationDecrease = (index) => {
    const newArr = [...fixedData];
    const currentValue = parseInt(newArr[index].breakDuration || 0);
    if (currentValue > 0) {
      newArr[index] = {
        ...newArr[index],
        breakDuration: (currentValue - 1).toString()
      };
      setFixedData(newArr);
      setIsAlert(true);
    }
  };

  const handleMandatoryHrsIncrease = (index) => {
    const newArr = [...fixedData];
    const currentValue = parseInt(newArr[index].gracePeriod || 0);
    if (currentValue < 9) {
      newArr[index] = {
        ...newArr[index],
        gracePeriod: (currentValue + 1).toString()
      };
      setFixedData(newArr);
      setIsAlert(true);
    }
  };

  const handleMandatoryHrsDecrease = (index) => {
    const newArr = [...fixedData];
    const currentValue = parseInt(newArr[index].gracePeriod || 0);
    if (currentValue > 0) {
      newArr[index] = {
        ...newArr[index],
        gracePeriod: (currentValue - 1).toString()
      };
      setFixedData(newArr);
      setIsAlert(true);
    }
  };

  const handleLateByIncrease = (index) => {
    const newArr = [...fixedData];
    const currentValue = parseInt(newArr[index].lateByHours || 0);
    if (currentValue < 8) {
      newArr[index] = {
        ...newArr[index],
        lateByHours: (currentValue + 1).toString()
      };
      setFixedData(newArr);
      setIsAlert(true);
    }
  };

  const handleLateByDecrease = (index) => {
    const newArr = [...fixedData];
    const currentValue = parseInt(newArr[index].lateByHours || 0);
    if (currentValue > 0) {
      newArr[index] = {
        ...newArr[index],
        lateByHours: (currentValue - 1).toString()
      };
      setFixedData(newArr);
      setIsAlert(true);
    }
  };

  // Add increase/decrease handlers for Flexible shift
  const handleFlexibleBreakDurationIncrease = (index) => {
    const newArr = [...flexibleData];
    const currentValue = parseInt(newArr[index].breakDuration || 0);
    if (currentValue < 120) {
      newArr[index] = {
        ...newArr[index],
        breakDuration: (currentValue + 1).toString()
      };
      setFlexibleData(newArr);
      setIsAlert(true);
    }
  };

  const handleFlexibleBreakDurationDecrease = (index) => {
    const newArr = [...flexibleData];
    const currentValue = parseInt(newArr[index].breakDuration || 0);
    if (currentValue > 0) {
      newArr[index] = {
        ...newArr[index],
        breakDuration: (currentValue - 1).toString()
      };
      setFlexibleData(newArr);
      setIsAlert(true);
    }
  };

  const handleFlexibleGrossHoursIncrease = (index) => {
    const newArr = [...flexibleData];
    const currentValue = parseInt(newArr[index].grossHours || 0);
    if (currentValue < 10) {
      newArr[index] = {
        ...newArr[index],
        grossHours: (currentValue + 1).toString()
      };
      setFlexibleData(newArr);
      setIsAlert(true);
    }
  };

  const handleFlexibleGrossHoursDecrease = (index) => {
    const newArr = [...flexibleData];
    const currentValue = parseInt(newArr[index].grossHours || 0);
    if (currentValue > 0) {
      newArr[index] = {
        ...newArr[index],
        grossHours: (currentValue - 1).toString()
      };
      setFlexibleData(newArr);
      setIsAlert(true);
    }
  };

  const handleFlexibleLateByIncrease = (index) => {
    const newArr = [...flexibleData];
    const currentValue = parseInt(newArr[index].lateByHours || 0);
    if (currentValue < 8) {
      newArr[index] = {
        ...newArr[index],
        lateByHours: (currentValue + 1).toString()
      };
      setFlexibleData(newArr);
      setIsAlert(true);
    }
  };

  const handleFlexibleLateByDecrease = (index) => {
    const newArr = [...flexibleData];
    const currentValue = parseInt(newArr[index].lateByHours || 0);
    if (currentValue > 0) {
      newArr[index] = {
        ...newArr[index],
        lateByHours: (currentValue - 1).toString()
      };
      setFlexibleData(newArr);
      setIsAlert(true);
    }
  };

  const selectDays = (name) => {
    const newArr = [...fixedData];
    newArr[0][name] = newArr[0][name] == 1 ? 0 : 1;
    setFixedData(newArr);
  };

  const changeAmPm = (val, type) => {
    const newArr = [...fixedData];
    if (type == "from") {
      newArr[val].fromAmPm = newArr[val].fromAmPm == "AM" ? "PM" : "AM";
    }
    if (type == "to") {
      newArr[val].toAmPm = newArr[val].toAmPm == "AM" ? "PM" : "AM";
    }
    setFixedData(newArr);
    setIsAlert(true)
  };

  const addFixedDataFields = (val) => {
    const newArr = [...fixedData];
    const index = newArr.findIndex(
      (item) => parseInt(item.id) === parseInt(val)
    );

    if (index !== -1) {
      newArr.splice(index, 1);
    } else {
      newArr.push({
        id: val,
        days: val,
        shiftStartTime: "",
        shiftEndTime: "",
        breakDuration: "",
        gracePeriod: "",
        lateByHours: "",
        weekOff: "",
        fromAmPm: "AM",
        toAmPm: "AM",
        weekOffDays: [],
      });
    }
    setFixedData(newArr);
  };

  const selectFlexibleDays = (name) => {
    const newArr = [...flexibleData];
    newArr[0][name] = newArr[0][name] == 1 ? 0 : 1;
    setFlexibleData(newArr);
  };

  const handleFlexibleChange = (e, index) => {
    const { name, value } = e.target;
    const newArr = [...flexibleData];

    if (/^[0-9:]*$/.test(value)) {
      newArr[index][name] = value;
      setFlexibleData(newArr);
    }
  };

  const handleBreakDurationFlexible = (e, index) => {
    const { name, value } = e.target;
    const newArr = [...flexibleData];
    if (value > 120) {
    } else {
      newArr[index][name] = value;
      setFlexibleData(newArr);
    }
    setIsAlert(true)
  };

  const handleMandatoryHrsFlexible = (e, index) => {
    const { name, value } = e.target;
    const newArr = [...flexibleData];
    if (value > 10) {
    } else {
      newArr[index][name] = value;
      setFlexibleData(newArr);
    }
    setIsAlert(true)
  };

  const addFlexibleDataFields = (val) => {
    const newArr = [...flexibleData];
    const index = newArr.findIndex(
      (item) => parseInt(item.id) === parseInt(val)
    );

    if (index !== -1) {
      newArr.splice(index, 1);
    } else {
      newArr.push({
        id: val,
        days: val,
        grossHours: "",
        breakDuration: "",
        lateByHours: "",
        weekOff: "",
        weekOffDays: [],
      });
    }
    setFlexibleData(newArr);
  };

  const handleWeekOffDaysChange = (e, index, type) => {
    setSelectIs(true);
    if (type == "fixed") {
      const newArr = [...fixedData];

      const existsByValue = e.some((obj) => obj.value === 5);
      if (existsByValue) {
        newArr[index].weekOffDays = e.filter((obj) => obj.value === 5);
      } else {
        newArr[index].weekOffDays = e;
      }
      setFixedData(newArr);
    }
    if (type == "flexible") {
      const newArr = [...flexibleData];

      const existsByValue = e.some((obj) => obj.value === 5);
      if (existsByValue) {
        newArr[index].weekOffDays = e.filter((obj) => obj.value === 5);
      } else {
        newArr[index].weekOffDays = e;
      }
      setFlexibleData(newArr);
    }
    setIsAlert(true)
  };

  const weekOffDays = [
    { label: "1st ", value: 1 },
    { label: "2nd ", value: 2 },
    { label: "3rd ", value: 3 },
    { label: "Last ", value: 4 },
    { label: "All ", value: 5 },
  ];

  const handleSubmit = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const form = e.currentTarget;
    if (form.checkValidity() === false) {
      setValidated(true);
      setSelectIs(false);
    } else {
      const fixedArr = [];
      const flexArr = [];
      setSelectIs(true);
      fixedData.map((row, idx) => {
        if (idx == 0) {
          const d = [];
          row.sun == 1 ? d.push(7) : null;
          row.mon == 1 ? d.push(1) : null;
          row.tue == 1 ? d.push(2) : null;
          row.wed == 1 ? d.push(3) : null;
          row.thi == 1 ? d.push(4) : null;
          row.fri == 1 ? d.push(5) : null;
          row.sat == 1 ? d.push(6) : null;

          let fixedObj = {
            days: d.toString(),
            shiftStartTime: row.shiftStartTime + " " + row.fromAmPm,
            shiftEndTime: row.shiftEndTime + " " + row.toAmPm,
            breakDuration: row.breakDuration,
            gracePeriod: row.gracePeriod,
            lateByHours: row.lateByHours,
            weekOff: row.weekOff,
          };
          fixedArr.push(fixedObj);
        } else {
          let fixedObj = {
            days: row.days.toString(),
            shiftStartTime:
              row.shiftStartTime == ""
                ? ""
                : row.shiftStartTime + " " + row.fromAmPm,
            shiftEndTime:
              row.shiftEndTime == "" ? "" : row.shiftEndTime + " " + row.toAmPm,
            breakDuration: row.breakDuration,
            gracePeriod: row.gracePeriod,
            lateByHours: row.lateByHours,
            weekOff: row.weekOff,
            weekOffDays: row.weekOffDays
              .map((val) => {
                return val.value;
              })
              .toString(),
          };
          fixedArr.push(fixedObj);
        }
      });

      flexibleData.map((row, idx) => {
        if (idx == 0) {
          const d = [];
          row.sun == 1 ? d.push(7) : null;
          row.mon == 1 ? d.push(1) : null;
          row.tue == 1 ? d.push(2) : null;
          row.wed == 1 ? d.push(3) : null;
          row.thi == 1 ? d.push(4) : null;
          row.fri == 1 ? d.push(5) : null;
          row.sat == 1 ? d.push(6) : null;

          let flexObj = {
            days: d.toString(),
            grossHours: row.grossHours + " Hours",
            breakDuration: row.breakDuration + "  Mins",
            lateByHours: row.lateByHours,
            weekOff: row.weekOff,
            weekOffDays: "",
          };
          flexArr.push(flexObj);
        } else {
          let flexObj = {
            days: row.days.toString(),
            grossHours: row.grossHours + " Hours",
            breakDuration: row.breakDuration + "  Mins",
            lateByHours: row.lateByHours,
            weekOff: row.weekOff,
            weekOffDays: row.weekOffDays
              .map((val) => {
                return val.value;
              })
              .toString(),
          };
          flexArr.push(flexObj);
        }
      });

      const fData = {
        shiftId: shiftData.shiftId,
        userId: shiftData.userId,
        shiftName: shiftData.shiftName,
        shiftType: shiftData.shiftType,
        shiftData: fixedArr,
      };

      const fleData = {
        shiftId: shiftData.shiftId,
        userId: shiftData.userId,
        shiftName: shiftData.shiftName,
        shiftType: shiftData.shiftType,
        shiftData: flexArr,
      };

      let data = shiftData.shiftType == 1 ? fData : fleData;
      if (isEdit) {
        let d = {
          path: updateShiftPath,
          data,
        };
        dispatch(commonSaveData(d));
      } else {
        dispatch(saveShift(data));
      }
    }
  };

  useEffect(() => {
    if (state.shiftSuccess) {
      handleClose();
      toast.success(state.shiftMessage);
      dispatch(initState());
      setShiftData({
        ...shiftData,
        shiftName: "",
        shiftType: null,
      });
      setFixedData([
        {
          sun: 1,
          mon: 1,
          tue: 1,
          wed: 1,
          thi: 1,
          fri: 1,
          sat: 1,
          shiftStartTime: "",
          shiftEndTime: "",
          breakDuration: "",
          gracePeriod: "",
          lateByHours: "",
          weekOff: "",
          fromAmPm: "AM",
          toAmPm: "AM",
          weekOffDays: [],
        },
      ]);
      setFlexibleData([
        {
          sun: 1,
          mon: 1,
          tue: 1,
          wed: 1,
          thi: 1,
          fri: 1,
          sat: 1,
          grossHours: "",
          breakDuration: "",
          lateByHours: "",
          weekOff: "",
          weekOffDays: [],
        },
      ]);
      getShiftList();
    }
    if (state.shiftError) {
      toast.error(state.shiftMessage);
      dispatch(initState());
      handleClose();
    }
  }, [state.shiftSuccess, state.shiftError]);

  const handleModalClose = () => setShow(false);
  const handleShow = () => setShow(true);

  const handleEdit = (row) => {
    setIsAlert(true)
    setIsEdit(true);

    setShiftType(row.shiftType)

    setShiftData({
      ...shiftData,
      shiftId: row.shiftId,
      shiftName: row.shiftName,
      shiftType: row.shiftType,
    });

    if (row.shiftType == 1) {
      const arr = [];
      row.details.map((v, idx) => {
        if (idx == 0) {
          const daysArr = v.days.split(",");
          let fl = {
            sun: daysArr.includes("7") ? 1 : 0,
            mon: daysArr.includes("1") ? 1 : 0,
            tue: daysArr.includes("2") ? 1 : 0,
            wed: daysArr.includes("3") ? 1 : 0,
            thi: daysArr.includes("4") ? 1 : 0,
            fri: daysArr.includes("5") ? 1 : 0,
            sat: daysArr.includes("6") ? 1 : 0,
            shiftStartTime:
              v.shiftStartTime != ""
                ? v.shiftStartTime.replace(/[^0-9:]/g, "")
                : "",
            fromAmPm:
              v.shiftStartTime != "" ? v.shiftStartTime.match(/AM|PM/)[0] : "",
            shiftEndTime:
              v.shiftEndTime != ""
                ? v.shiftEndTime.replace(/[^0-9:]/g, "")
                : "",
            toAmPm:
              v.shiftEndTime != "" ? v.shiftEndTime.match(/AM|PM/)[0] : "",
            breakDuration:
              v.breakDuration != ""
                ? v.breakDuration.replace(/[^0-9:]/g, "")
                : "",
            gracePeriod: v.gracePeriod != "" ? v.gracePeriod : "",
            lateByHours: v.lateByHours != "" ? v.lateByHours : "",
            weekOff: v.weekOff,
          };
          arr.push(fl);
        } else {
          const weekOffDays_ = [];
          if (v.weekOffDays != null) {
            v.weekOffDays.split(",").forEach((el) => {
              weekOffDays_.push({
                label:
                  el == 1
                    ? "1st"
                    : el == 2
                      ? "2nd"
                      : el == 3
                        ? "3rd"
                        : el == 4
                          ? "Las"
                          : "All",
                value: el,
              });
            });
          }

          let fl1 = {
            id: v.days,
            days: v.days,
            shiftStartTime:
              v.shiftStartTime != ""
                ? v.shiftStartTime.replace(/[^0-9:]/g, "")
                : "",
            fromAmPm:
              v.shiftStartTime != "" ? v.shiftStartTime.match(/AM|PM/)[0] : "",
            shiftEndTime:
              v.shiftEndTime != ""
                ? v.shiftEndTime.replace(/[^0-9:]/g, "")
                : "",
            toAmPm:
              v.shiftEndTime != "" ? v.shiftEndTime.match(/AM|PM/)[0] : "",
            breakDuration:
              v.breakDuration != ""
                ? v.breakDuration.replace(/[^0-9:]/g, "")
                : "",
            gracePeriod: v.gracePeriod != "" ? v.gracePeriod : "",
            lateByHours: v.lateByHours != "" ? v.lateByHours : "",
            weekOff: v.weekOff,
            weekOffDays: weekOffDays_,
          };
          arr.push(fl1);
        }
      });

      setFixedData(arr);
    } else {
      const arr = [];
      row.details.map((v, idx) => {
        if (idx == 0) {
          const daysArr = v.days.split(",");
          let fl = {
            sun: daysArr.includes("7") ? 1 : 0,
            mon: daysArr.includes("1") ? 1 : 0,
            tue: daysArr.includes("2") ? 1 : 0,
            wed: daysArr.includes("3") ? 1 : 0,
            thi: daysArr.includes("4") ? 1 : 0,
            fri: daysArr.includes("5") ? 1 : 0,
            sat: daysArr.includes("6") ? 1 : 0,
            grossHours:
              v.grossHours != "" ? v.grossHours.replace(/\D/g, "") : "",
            breakDuration:
              v.breakDuration != "" ? v.breakDuration.replace(/\D/g, "") : "",
            lateByHours:
              v.lateByHours != "" && v.lateByHours != undefined
                ? v.lateByHours.replace(/\D/g, "")
                : "",
            weekOff: v.weekOff,
          };
          arr.push(fl);
        } else {
          const weekOffDays_ = [];
          if (v.weekOffDays != null) {
            v.weekOffDays.split(",").forEach((el) => {
              weekOffDays_.push({
                label:
                  el == 1
                    ? "1st"
                    : el == 2
                      ? "2nd"
                      : el == 3
                        ? "3rd"
                        : el == 4
                          ? "Las"
                          : "All",
                value: el,
              });
            });
          }

          let fl1 = {
            id: v.days,
            days: v.days,
            grossHours:
              v.grossHours != "" ? v.grossHours.replace(/\D/g, "") : "",
            breakDuration:
              v.breakDuration != "" ? v.breakDuration.replace(/\D/g, "") : "",
            lateByHours:
              v.lateByHours != "" && v.lateByHours != undefined
                ? v.lateByHours.replace(/\D/g, "")
                : "",
            weekOff: v.weekOff,
            weekOffDays: weekOffDays_,
          };
          arr.push(fl1);
        }
      });

      setFlexibleData(arr);
    }

    handleClickOpen();
  };

  const handleDelete = (row) => {
    setDelId(row.shiftId);
    handleShow();
  };

  const handleDeleteSubmit = () => {
    let d = {
      path: deleteShiftPath,
      data: {
        userId: user?.user_id,
        shiftId: delId,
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

      setOpen(false);
      getShiftList();
      setSearchQuery("");
      setIsEdit(false);
      dispatch(initCommonState());
      handleModalClose();
      handleModalClose1();
      setIsAlert(false)
      setShiftType("")
    }

    if (departmentStore.depGetSuccess) {
      setDepartmentList(departmentStore.depGetData);
      dispatch(initDepartState());
      console.log(departmentStore.depGetData);
    }

    if (branchStore.brnGetSuccess) {
      setBranchList(branchStore.brnGetData);
      dispatch(initBranchState());
    }
  }, [commonState, branchStore, departmentStore]);

  const columns = useMemo(
    () => [
      {
        headerName: "Shift Name",
        field: "shiftName",
        flex: 1,
      },
      {
        headerName: "Shift Type",
        cellRenderer: (rowData) => {
          return rowData.data.shiftType == "1" ? "Fixed" : "Flexible";
        },
        flex: 1,
      },
      {
        headerName: "Shift Timing",
        autoHeight: true,
        cellRenderer: (rowData) => {
          return (
            <ul className="tbl-row-list">
              {rowData?.data?.details?.map((row, idx) => {
                return (
                  <>
                    <li key={idx}>
                      {row.shiftStartTime + " - " + row.shiftEndTime}
                    </li>
                  </>
                );
              })}
            </ul>
          );
        },
        flex: 1,
      },
      {
        headerName: "Gross Hours",
        autoHeight: true,
        cellRenderer: (rowData) => {
          return (
            <ul className="tbl-row-list">
              {rowData?.data?.details?.map((row, idx) => {
                return (
                  <>
                    <li key={idx}>
                      {row.grossHours == null || row.grossHours == ""
                        ? "-"
                        : row.grossHours}
                    </li>
                  </>
                );
              })}
            </ul>
          );
        },
        flex: 1,
      },
      {
        headerName: "Break Time (Mins)",
        autoHeight: true,
        cellRenderer: (rowData) => {
          return (
            <ul className="tbl-row-list">
              {rowData?.data?.details?.map((row, idx) => {
                return (
                  <>
                    <li key={idx}>
                      {row.breakDuration == null || row.breakDuration == ""
                        ? "-"
                        : row.breakDuration.includes("Mins")
                          ? row.breakDuration
                          : row.breakDuration + " Mins"}
                    </li>
                  </>
                );
              })}
            </ul>
          );
        },
        flex: 1,
      },
      {
        headerName: "Mandatory work (Hours)",
        autoHeight: true,
        cellRenderer: (rowData) => {
          return (
            <ul className="tbl-row-list">
              {rowData?.data?.details?.map((row, idx) => {
                return (
                  <>
                    <li key={idx}>
                      {row.gracePeriod == null || row.gracePeriod == ""
                        ? "-"
                        : row.gracePeriod.includes("Hours")
                          ? row.gracePeriod
                          : row.gracePeriod + " Hours"}
                    </li>
                  </>
                );
              })}
            </ul>
          );
        },
        flex: 1,
      },

      {
        headerName: "If Late By (Hours)",
        autoHeight: true,
        cellRenderer: (rowData) => {
          return (
            <ul className="tbl-row-list">
              {rowData?.data?.details?.map((row, idx) => {
                return (
                  <>
                    <li key={idx}>
                      {row.lateByHours == null || row.lateByHours == ""
                        ? "-"
                        : row.lateByHours.includes("Hours")
                          ? row.lateByHours
                          : row.lateByHours + " Hours"}
                    </li>
                  </>
                );
              })}
            </ul>
          );
        },
        flex: 1,
      },
      {
        headerName: "Actions",
        cellRenderer: (row) => {
          return (
            <div>
              {HasPermission("Shifts", "create") && (
                <PiUserCheck
                  style={{
                    cursor: "pointer",
                    fontSize: 25,
                    marginRight: "10px",
                  }}
                  className="assign-icon"
                  onClick={() => {
                    handleAssignId(row.data);
                  }}
                />
              )}

              {HasPermission("Shifts", "edit") && (
                <PiPencilSimpleLineBold
                  style={{
                    cursor: "pointer",
                    fontSize: 30,
                    marginRight: "10px",
                  }}
                  className="edit-icon"
                  onClick={() => {
                    handleEdit(row.data);
                  }}
                />
              )}

              {HasPermission("Shifts", "delete") && (
                <RiDeleteBinLine className="delete-icon"
                  style={{ cursor: "pointer", fontSize: 30, color: "red" }}
                  onClick={() => handleDelete(row.data)}
                />
              )}

              {!HasPermission("Shifts", "approve") &&
                !HasPermission("Shifts", "edit") &&
                !HasPermission("Shifts", "delete") &&
                "-"}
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

  const selectUser = (event, userId, user) => {
    const isChecked = event.target.checked;
    setSelectedUsers((prevSelected) => {
      const updatedList = isChecked
        ? [...prevSelected, userId]
        : prevSelected.filter((id) => id !== userId);
      return updatedList;
    });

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

  const handleAssignShiftSubmit = (e) => {
    e.preventDefault();
    const data = {
      path: assignEmployeeShiftPath,
      data: {
        userId: user.user_id,
        staffId: selectedUsers.toString(),
        shiftId: shiftId,
      },
    };
    dispatch(commonSaveData(data));
  };

  const [confirm, setConfirm] = useState(false);
  const [preAttType, setPreAttType] = useState(null);

  const handlePreType = (val) => {
    setPreAttType(val);
    if (isAlert) {
      setConfirm(true);
      if (val == "1") {
        setShiftData({
          ...shiftData,
          shiftType: "2",
        });
        setShiftType("2")
      } else {
        setShiftData({
          ...shiftData,
          shiftType: "1",
        });
        setShiftType("1")
      }
    } else {
      setShiftData({
        ...shiftData,
        shiftType: val,
      });
      setShiftType(val)
    }

  };

  const handleFlexChangeYesNo = () => {
    handleShiftType(2);
    setPreAttType(null);
    setConfirm(false);
    setIsAlert(false)
    setShiftType("2")
  };

  const handleFixedChangeYesNo = () => {
    handleShiftType(1);
    setPreAttType(null);
    setConfirm(false);
    setIsAlert(false)
    setShiftType("1")
  };

  const cancelChange = () => {
    setConfirm(false);
    setPreAttType(null);
  };

  const handleInputChange = ({ target: { name, value } }) => {
    setDbState((preState) => ({
      ...preState,
      [name]: value,
    }));
  };

  const customStyles = {
    menuPortal: (base) => ({
      ...base,
      zIndex: 1600,
      width: "340px", // Higher than MUI Dialog (1300)
      border: "none"
    }),

    control: (provided, state) => ({
      ...provided,
      border: "none", // Remove border
      boxShadow: "none", // Remove shadow on focus
      backgroundColor: "transparent",
    }),
    option: (provided, state) => ({
      ...provided,
      // backgroundColor: state.isFocused
      //   ? "gray" // Hover color
      //   : state.isSelected
      //     ? "#90caf9" // Selected color
      //     : "#1e1d2e", // Default
      // color: "#fff",

      backgroundColor: state.isFocused
        ? themeStore.theme === "light"
          ? "#e2e2e4ff" // light hover
          : "#2a2a2a" // dark hover
        : "transparent", // normal transparent
      color: themeStore.theme === "light" ? "#111" : "#fff",
      cursor: "pointer",
      border: "none",
    }),
    menu: (provided) => ({
      ...provided,
      backgroundColor: "#1e1d2e",
    }),
  };

  const [backPath, setBackPath] = useState("/setting/")

  useEffect(() => {
    if (localStorage.getItem("emp-redirect")) {
      setBackPath(localStorage.getItem("emp-redirect"))
    } else {
      setBackPath("/setting/")
    }
  }, [])

  // ============================================
  return (
    <div
      className="SettingBody"
      style={{
        position: "fixed",
        width: "calc(100%)",
        height: "calc(100vh - 50px)",
        marginTop: "-25px",
      }}
    >
      <AssignEmployee
        isOpen={show1}
        closeOpenDialog={handleModalClose1}
        submitData={handleAssignShiftSubmit}
        isSelectAll={isSelectAll}
        SelectAll={SelectAll}
        selectedUsersList={selectedUsersList}
        employeeList={employeeList}
        selectedUsers={selectedUsers}
        selectUser={selectUser}
        branchList={branchList}
        departmentList={departmentList}
        state={dbState}
        handleInputChange={handleInputChange}
        getData={""}
        searchQuery={searchQuery}
        searchEmployees={searchEmployees}
        outletName={outletName}
        dataList={filterEmployeeList}
      />

      <Modal show={show} onHide={handleModalClose} backdrop="static">
        <Modal.Header closeButton>
          <Modal.Title>Delete Shift</Modal.Title>
        </Modal.Header>
        <Modal.Body>Are you sure! to delete this record?</Modal.Body>
        <Modal.Footer>
          <Button
            style={{
              backgroundColor: "gray",
              color: "#fff",
              marginRight: "5px",
            }}
            onClick={handleModalClose}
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

      <ToastContainer
        position="top-right"
        autoClose={2000}
        className="toast-custom"
      />

      <div
        className="SettingBody-card mt-1"
        style={{ width: "100%", padding: "0 60px" }}
      >
        <div
          className="Branches-body"
          style={{ borderRadius: "7px", backgroundColor: "transparent" }}
        >
          <Widgets
            icon={
              <WidgetsIcon
                icon={
                  <Link to={backPath} className="icon-color">
                    <ArrowBackIcon />
                  </Link>
                }
                title="Company Shifts"
              />
            }
            button={
              HasPermission("Shifts", "create") && (
                <ButtonCom
                  type={"button"}
                  class_name={"border-radius-8px universal-btn"}
                  text={"Add Shift"}
                  url_or_onclick={handleClickOpen}
                  icon={<AddIcon style={{ position: "relative", top: "-2px" }} />}
                  width={""}
                />
              )
            }
            body={
              <>
                <div
                  className="ag-theme-quartz custom-grid"
                  style={{ height: "calc(100vh - 210px)", width: "100%" }}
                >
                  <AgGridReact
                    rowData={Array.isArray(shiftList) ? shiftList : []}
                    columnDefs={columns}
                    omLayout="autoHeight"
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

          <Dialog
            fullWidth={true}
            maxWidth={"xl"}
            open={open}
            onClose={handleClose}
          // className="universal-bg-color-one"
          >
            <DialogTitle
              style={{ fontSize: "18px", fontWeight: "bold" }}
              className="pure-dark-bg-colors color-white"
            >
              {isEdit ? "Update Shift" : "Add New Shift"}
            </DialogTitle>
            <div style={{ overflow: "auto" }} className="pure-dark-bg-colors">
              <Form noValidate validated={validated} onSubmit={handleSubmit}>
                <DialogContent style={{ height: "400px" }}>
                  <Row>
                    <Col sm="4">
                      <Form.Group className="mb-2">
                        <Form.Label className="color-white">
                          Shift Name <span style={{ color: "red" }}> *</span>
                        </Form.Label>
                        <Form.Control
                          type="text"
                          name="shiftName"
                          value={shiftData.shiftName}
                          placeholder="Enter Shift Name"
                          onChange={handleChange}
                          required
                          readOnly={isEdit ? true : false}
                          className="universal-input-one"
                        />
                        <Form.Control.Feedback type={"invalid"}>
                          Please provide valid shift name.
                        </Form.Control.Feedback>
                      </Form.Group>
                    </Col>
                  </Row>
                  <Row className="mt-3">




                    <Form.Label className="color-white">
                      Select Shift Type
                    </Form.Label>
                    <Col
                      sm={6}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "20px",
                      }}
                    >

                      <div className={"radio-div-containe"} onClick={() => handlePreType("1")}>
                        <div className={shiftType == "1" ? "radio-btn active" : "radio-btn"}>
                          <div className="center-circle"></div>
                        </div>
                        <span>Fixed shift timing</span>
                      </div>

                      <div className={"radio-div-containe"} onClick={() => handlePreType("2")}>
                        <div className={shiftType == "2" ? "radio-btn active" : "radio-btn"}>
                          <div className="center-circle"></div>
                        </div>
                        <span>Flexible work hours</span>
                      </div>


                      {/* <Form.Group>
                        <Form.Check
                          type="radio"
                          label="Fixed shift timing"
                          name="shiftType"
                          onChange={() => handlePreType("1")}
                          value="1"
                          checked={shiftType == "1" ? "checked" : null}
                          className="color-white"
                        />
                      </Form.Group>

                      <Form.Group>
                        <Form.Check
                          type="radio"
                          label="Flexible work hours"
                          name="shiftType"
                          onChange={() => handlePreType("2")}
                          value="2"
                          checked={shiftType == "2" ? "checked" : null}
                          className="color-white"
                        />
                      </Form.Group> */}
                    </Col>
                  </Row>
                  {/* Fixed Data ---------------------- */}
                  {shiftData.shiftType == "1" && (
                    <Row className="mt-3">
                      <Col sm="12">
                        {fixedData.map((row, idx) => {

                          return (
                            <div
                              className="shift-type-container mb-3"
                              key={idx}
                            >
                              <div className="days-container mt-3">
                                <label className="title color-white">
                                  Days
                                  {/* ({row.weekOff}) */}
                                </label>
                                <div className="button-container">
                                  <button
                                    className={
                                      idx == 0
                                        ? row.sun == 1
                                          ? "color-white active"
                                          : null
                                        : row.days == 7
                                          ? "color-white active"
                                          : null
                                    }
                                    type="button"
                                    onClick={
                                      idx == 0
                                        ? () => {
                                          selectDays("sun");
                                          addFixedDataFields(7);
                                        }
                                        : null
                                    }
                                  >
                                    S
                                  </button>
                                  <button
                                    className={
                                      idx == 0
                                        ? row.mon == 1
                                          ? "color-white active"
                                          : null
                                        : row.days == 1
                                          ? "color-white active"
                                          : null
                                    }
                                    type="button"
                                    onClick={
                                      idx == 0
                                        ? () => {
                                          selectDays("mon");
                                          addFixedDataFields(1);
                                        }
                                        : null
                                    }
                                  >
                                    M
                                  </button>
                                  <button
                                    className={
                                      idx == 0
                                        ? row.tue == 1
                                          ? "color-white active"
                                          : null
                                        : row.days == 2
                                          ? "active"
                                          : null
                                    }
                                    type="button"
                                    onClick={
                                      idx == 0
                                        ? () => {
                                          selectDays("tue");
                                          addFixedDataFields(2);
                                        }
                                        : null
                                    }
                                  >
                                    T
                                  </button>
                                  <button
                                    className={
                                      idx == 0
                                        ? row.wed == 1
                                          ? "color-white active"
                                          : null
                                        : row.days == 3
                                          ? "color-white active"
                                          : null
                                    }
                                    type="button"
                                    onClick={
                                      idx == 0
                                        ? () => {
                                          selectDays("wed");
                                          addFixedDataFields(3);
                                        }
                                        : null
                                    }
                                  >
                                    W
                                  </button>
                                  <button
                                    className={
                                      idx == 0
                                        ? row.thi == 1
                                          ? "color-white active"
                                          : null
                                        : row.days == 4
                                          ? "color-white active"
                                          : null
                                    }
                                    type="button"
                                    onClick={
                                      idx == 0
                                        ? () => {
                                          selectDays("thi");
                                          addFixedDataFields(4);
                                        }
                                        : null
                                    }
                                  >
                                    T
                                  </button>
                                  <button
                                    className={
                                      idx == 0
                                        ? row.fri == 1
                                          ? "color-white active"
                                          : null
                                        : row.days == 5
                                          ? "color-white active"
                                          : null
                                    }
                                    type="button"
                                    onClick={
                                      idx == 0
                                        ? () => {
                                          selectDays("fri");
                                          addFixedDataFields(5);
                                        }
                                        : null
                                    }
                                  >
                                    F
                                  </button>
                                  <button
                                    className={
                                      idx == 0
                                        ? row.sat == 1
                                          ? "color-white active"
                                          : null
                                        : row.days == 6
                                          ? "color-white active"
                                          : null
                                    }
                                    type="button"
                                    onClick={
                                      idx == 0
                                        ? () => {
                                          selectDays("sat");
                                          addFixedDataFields(6);
                                        }
                                        : null
                                    }
                                  >
                                    S
                                  </button>
                                </div>
                              </div>

                              {idx == 0 && (
                                <>
                                  <div className="d-flex flex-column justify-content-start gap-2">
                                    <div className="time-gross-container">
                                      <label className="title color-white">
                                        Shift Timings
                                      </label>
                                      <div className="input-container">
                                        <InputGroup className="time-input">
                                          <Form.Control
                                            name="shiftStartTime"
                                            value={row.shiftStartTime}
                                            onChange={(e) =>
                                              handleFixedTimeChange(e, idx)
                                            }
                                            className="universal-input-one"
                                            placeholder="10:00"
                                            required
                                          />
                                          <InputGroup.Text
                                            id="basic-addon1"
                                            onClick={() =>
                                              changeAmPm(idx, "from")
                                            }
                                            style={{
                                              cursor: "pointer",
                                              color: "#2980b9",
                                            }}
                                            className="universal-input-one"
                                          >
                                            {row.fromAmPm}
                                          </InputGroup.Text>
                                        </InputGroup>
                                        <label>-</label>
                                        <InputGroup className="time-input">
                                          <Form.Control
                                            name="shiftEndTime"
                                            value={row.shiftEndTime}
                                            onChange={(e) =>
                                              handleFixedTimeChange(e, idx)
                                            }
                                            className="universal-input-one"
                                            placeholder="07:00"
                                            required
                                          />
                                          <InputGroup.Text
                                            id="basic-addon2"
                                            onClick={() =>
                                              changeAmPm(idx, "to")
                                            }
                                            style={{
                                              cursor: "pointer",
                                              color: "#2980b9",
                                            }}
                                            className="universal-input-one"
                                          >
                                            {row.toAmPm}
                                          </InputGroup.Text>
                                        </InputGroup>
                                      </div>
                                    </div>
                                  </div>

<div className="break-duration-container">
  <label className="title color-white">
    Break Duration
  </label>
  <div className="input-container">
    <div style={{ display: "flex", alignItems: "center" }}>
      
      <div style={{
        display: "flex",
        flexDirection: "column",
        marginRight: "6px"
      }}>
        {/* + Button */}
        <button
          type="button"
          onClick={() => handleBreakDurationIncrease(idx)}
          disabled={parseInt(row.breakDuration || 0) >= 120}
          style={{
            background: "rgba(255, 255, 255, 0.1)",
            border: "1px solid rgba(255, 255, 255, 0.3)",
            color: "#fff",
            fontSize: "14px",
            fontWeight: "600",
            cursor: "pointer",
            padding: "0",
            width: "24px",
            height: "17px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            borderRadius: "4px 4px 0 0",
            transition: "all 0.2s ease"
          }}
          onMouseEnter={(e) => e.currentTarget.style.background = "rgba(102, 126, 234, 0.5)"}
          onMouseLeave={(e) => e.currentTarget.style.background = "rgba(255, 255, 255, 0.1)"}
        >
          <span style={{ lineHeight: "1", marginTop: "-1px" }}>+</span>
        </button>
        
        {/* - Button */}
        <button
          type="button"
          onClick={() => handleBreakDurationDecrease(idx)}
          disabled={parseInt(row.breakDuration || 0) <= 0}
          style={{
            background: "rgba(255, 255, 255, 0.1)",
            border: "1px solid rgba(255, 255, 255, 0.3)",
            color: "#fff",
            fontSize: "14px",
            fontWeight: "600",
            cursor: "pointer",
            padding: "0",
            width: "24px",
            height: "17px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            borderRadius: "0 0 4px 4px",
            transition: "all 0.2s ease"
          }}
          onMouseEnter={(e) => e.currentTarget.style.background = "rgba(102, 126, 234, 0.5)"}
          onMouseLeave={(e) => e.currentTarget.style.background = "rgba(255, 255, 255, 0.1)"}
        >
          <span style={{ lineHeight: "1", marginTop: "-1px" }}>−</span>
        </button>
      </div>

      <InputGroup className="time-input" style={{ width: "auto" }}>
        <Form.Control
          name="breakDuration"
          value={row.breakDuration}
          onChange={(e) => handleBreakDuration(e, idx)}
          className="universal-input-one"
          placeholder="60"
          required
          style={{ 
            width: "50px", 
            textAlign: "center",
            padding: "4px 6px",
            fontSize: "14px"
          }}
        />
        <InputGroup.Text
          id="basic-addon2"
          style={{ 
            cursor: "pointer",
            padding: "4px 8px",
            fontSize: "14px"
          }}
          className="universal-input-one"
        >
          mins
        </InputGroup.Text>
      </InputGroup>
      
    </div>
  </div>
</div>

<div className="break-duration-container">
  <label className="title color-white">
    Mandatory work (Hours)
  </label>
  <div className="input-container">
    <div style={{ display: "flex", alignItems: "center" }}>
      
      <div style={{
        display: "flex",
        flexDirection: "column",
        marginRight: "6px"
      }}>
        {/* + Button */}
        <button
          type="button"
          onClick={() => handleMandatoryHrsIncrease(idx)}
          disabled={parseInt(row.gracePeriod || 0) >= 9}
          style={{
            background: "rgba(255, 255, 255, 0.1)",
            border: "1px solid rgba(255, 255, 255, 0.3)",
            color: "#fff",
            fontSize: "14px",
            fontWeight: "600",
            cursor: "pointer",
            padding: "0",
            width: "24px",
            height: "17px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            borderRadius: "4px 4px 0 0",
            transition: "all 0.2s ease"
          }}
          onMouseEnter={(e) => e.currentTarget.style.background = "rgba(102, 126, 234, 0.5)"}
          onMouseLeave={(e) => e.currentTarget.style.background = "rgba(255, 255, 255, 0.1)"}
        >
          <span style={{ lineHeight: "1", marginTop: "-1px" }}>+</span>
        </button>
        
        {/* - Button */}
        <button
          type="button"
          onClick={() => handleMandatoryHrsDecrease(idx)}
          disabled={parseInt(row.gracePeriod || 0) <= 0}
          style={{
            background: "rgba(255, 255, 255, 0.1)",
            border: "1px solid rgba(255, 255, 255, 0.3)",
            color: "#fff",
            fontSize: "14px",
            fontWeight: "600",
            cursor: "pointer",
            padding: "0",
            width: "24px",
            height: "17px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            borderRadius: "0 0 4px 4px",
            transition: "all 0.2s ease"
          }}
          onMouseEnter={(e) => e.currentTarget.style.background = "rgba(102, 126, 234, 0.5)"}
          onMouseLeave={(e) => e.currentTarget.style.background = "rgba(255, 255, 255, 0.1)"}
        >
          <span style={{ lineHeight: "1", marginTop: "-1px" }}>−</span>
        </button>
      </div>

      <InputGroup className="time-input" style={{ width: "auto" }}>
        <Form.Control
          name="gracePeriod"
          value={row.gracePeriod}
          onChange={(e) => handleMandatoryHrs(e, idx)}
          className="universal-input-one"
          placeholder="8"
          required
          style={{ 
            width: "50px", 
            textAlign: "center",
            padding: "4px 6px",
            fontSize: "14px"
          }}
        />
        <InputGroup.Text
          id="basic-addon2"
          style={{ 
            cursor: "pointer",
            padding: "4px 8px",
            fontSize: "14px"
          }}
          className="universal-input-one"
        >
          hours
        </InputGroup.Text>
      </InputGroup>
      
    </div>
  </div>
</div>


 {/* If Late By (Hours) */}
<div className="break-duration-container">
  <label className="title color-white" style={{ fontSize: "12px", marginBottom: "2px" }}>
    If Late By (Hours)
  </label>
  <div className="input-container">
    <div style={{ display: "flex", alignItems: "center" }}>
      
      {/* Increment/Decrement Buttons */}
      <div style={{
        display: "flex",
        flexDirection: "column",
        marginRight: "4px"
      }}>
        {/* + Button */}
        <button
          type="button"
          onClick={() => handleLateByIncrease(idx)}
          disabled={parseInt(row.lateByHours || 0) >= 8}
          style={{
            background: "rgba(255, 255, 255, 0.1)",
            border: "1px solid rgba(255, 255, 255, 0.3)",
            color: "#fff",
            fontSize: "10px",
            fontWeight: "600",
            cursor: "pointer",
            padding: "0",
            width: "20px",
            height: "14px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            borderRadius: "3px 3px 0 0",
            transition: "all 0.2s ease"
          }}
          onMouseEnter={(e) => e.currentTarget.style.background = "rgba(102, 126, 234, 0.5)"}
          onMouseLeave={(e) => e.currentTarget.style.background = "rgba(255, 255, 255, 0.1)"}
        >
          <span style={{ lineHeight: "1" }}>+</span>
        </button>
        
        {/* - Button */}
        <button
          type="button"
          onClick={() => handleLateByDecrease(idx)}
          disabled={parseInt(row.lateByHours || 0) <= 0}
          style={{
            background: "rgba(255, 255, 255, 0.1)",
            border: "1px solid rgba(255, 255, 255, 0.3)",
            color: "#fff",
            fontSize: "10px",
            fontWeight: "600",
            cursor: "pointer",
            padding: "0",
            width: "20px",
            height: "14px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            borderRadius: "0 0 3px 3px",
            transition: "all 0.2s ease"
          }}
          onMouseEnter={(e) => e.currentTarget.style.background = "rgba(102, 126, 234, 0.5)"}
          onMouseLeave={(e) => e.currentTarget.style.background = "rgba(255, 255, 255, 0.1)"}
        >
          <span style={{ lineHeight: "1" }}>−</span>
        </button>
      </div>

      {/* Input with unit */}
      <InputGroup className="time-input" style={{ width: "auto" }}>
        <Form.Control
          name="lateByHours"
          value={row.lateByHours}
          onChange={(e) => handleFixedLateBy(e, idx)}
          className="universal-input-one"
          placeholder="1"
          required
          style={{ 
            width: "40px", 
            height: "28px",
            textAlign: "center",
            padding: "2px 4px",
            fontSize: "11px"
          }}
        />
        <InputGroup.Text
          id="basic-addon2"
          style={{ 
            cursor: "pointer",
            padding: "2px 6px",
            fontSize: "11px",
            height: "28px"
          }}
          className="universal-input-one"
        >
          hours
        </InputGroup.Text>
      </InputGroup>
      
    </div>
  </div>
</div>
                                </>
                              )}

                              {idx != 0 && (
                                <div
                                  className="week-off-container"
                                  style={{ position: "relative", top: "-3px" }}
                                >
                                  <label className="title color-white">
                                    Week Off
                                  </label>
                                  <Form.Check
                                    name="weekOff"
                                    value={row.weekOff}
                                    checked={
                                      row.weekOff == "1" ? "checked" : null
                                    }
                                    onChange={(e) =>
                                      handleCheckChange(e, idx, "fixed")
                                    }
                                    className="week-off"
                                  />
                                </div>
                              )}

                              {idx != 0 && row.weekOff == 1 && (
                                <div
                                  style={{
                                    position: "relative",
                                    top:
                                      row.weekOffDays?.some(
                                        (obj) => obj.value != 5
                                      ) > 0
                                        ? "45px"
                                        : "0px",
                                  }}
                                  className="d-flex flex-column justify-content-start gap-2"
                                >
                                  <div className="break-duration-container">
                                    <label className="title color-white">
                                      Week Off Days
                                    </label>
                                    <div className="input-container">
                                      <FormControl
                                        style={{
                                          width: "210px",
                                          border:
                                            row.weekOffDays.length == 0 &&
                                              !selectIs
                                              ? "1px solid red"
                                              : "",
                                          borderRadius:
                                            row.weekOffDays.length == 0 &&
                                              !selectIs
                                              ? "7px"
                                              : "",
                                        }}
                                        className="universal-input-one"
                                      >
                                        <Select
                                          closeMenuOnSelect={false}
                                          components={animatedComponents}
                                          value={row.weekOffDays}
                                          name={"weekOffDays"}
                                          isMulti
                                          placeholder="Select week off days"
                                          options={weekOffDays}
                                          menuPlacement="auto"
                                          onChange={(e) =>
                                            handleWeekOffDaysChange(
                                              e,
                                              idx,
                                              "fixed"
                                            )
                                          }
                                          required
                                          // className="universal-input-one"
                                          styles={customStyles}
                                        />
                                      </FormControl>
                                      <span className="color-white">
                                        {row.days == 1 && "Monday"}
                                        {row.days == 2 && "Tuesday"}
                                        {row.days == 3 && "Wednesday"}
                                        {row.days == 4 && "Thursday"}
                                        {row.days == 5 && "Friday"}
                                        {row.days == 6 && "Saturday"}
                                        {row.days == 7 && "Sunday"}
                                      </span>
                                    </div>
                                  </div>

                                  {row.weekOffDays?.some(
                                    (obj) => obj.value != 5
                                  ) > 0 && (
                                      <div className="break-duration-container mb-4">
                                        <label className="title color-white">
                                          If Late By (Hours)
                                        </label>
                                        <div className="input-container">
                                          <div style={{ display: "flex", alignItems: "center" }}>
                                            <div style={{
                                              display: "flex",
                                              flexDirection: "column",
                                              marginRight: "8px"
                                            }}>
                                              <IoIosArrowUp
                                                onClick={() => handleLateByIncrease(idx)}
                                                style={{
                                                  color: "#faf8ff",
                                                  fontSize: "20px",
                                                  cursor: "pointer",
                                                  marginBottom: "-5px"
                                                }}
                                              />
                                              <IoIosArrowDown
                                                onClick={() => handleLateByDecrease(idx)}
                                                style={{
                                                  color: "#ffffff",
                                                  fontSize: "20px",
                                                  cursor: "pointer",
                                                  marginTop: "-5px"
                                                }}
                                              />
                                            </div>
                                            <InputGroup className="time-input">
                                              <Form.Control
                                                name="lateByHours"
                                                value={row.lateByHours}
                                                onChange={(e) =>
                                                  handleFixedLateBy(e, idx)
                                                }
                                                placeholder="e.g:1"
                                                required
                                                className="universal-input-one"
                                                style={{ width: "100px" }}
                                              />
                                              <InputGroup.Text
                                                id="basic-addon2"
                                                style={{ cursor: "pointer" }}
                                                className="universal-input-one"
                                              >
                                                hours
                                              </InputGroup.Text>
                                            </InputGroup>
                                          </div>
                                        </div>
                                      </div>
                                    )}
                                </div>
                              )}

                              {idx != 0 &&
                                (row.weekOff === 0 || row.weekOff === "") && (
                                  <>
                                    <div className="time-gross-container">
                                      <label className="title color-white">
                                        Shift Timings
                                        {/* {row.weekOff} */}
                                      </label>
                                      <div className="input-container">
                                        <InputGroup className="time-input">
                                          <Form.Control
                                            name="shiftStartTime"
                                            value={row.shiftStartTime}
                                            onChange={(e) =>
                                              handleFixedTimeChange(e, idx)
                                            }
                                            placeholder="10:00"
                                            required
                                            className="universal-input-one"
                                          />
                                          <InputGroup.Text
                                            id="basic-addon1"
                                            onClick={() =>
                                              changeAmPm(idx, "from")
                                            }
                                            style={{
                                              cursor: "pointer",
                                              color: "#2980b9",
                                            }}
                                            className="universal-input-one"
                                          >
                                            {row.fromAmPm}
                                          </InputGroup.Text>
                                        </InputGroup>
                                        <label>-</label>
                                        <InputGroup className="time-input">
                                          <Form.Control
                                            name="shiftEndTime"
                                            value={row.shiftEndTime}
                                            onChange={(e) =>
                                              handleFixedTimeChange(e, idx)
                                            }
                                            placeholder="07:00"
                                            required
                                            className="universal-input-one"
                                          />
                                          <InputGroup.Text
                                            id="basic-addon2"
                                            onClick={() =>
                                              changeAmPm(idx, "to")
                                            }
                                            style={{
                                              cursor: "pointer",
                                              color: "#2980b9",
                                            }}
                                            className="universal-input-one"
                                          >
                                            {row.toAmPm}
                                          </InputGroup.Text>
                                        </InputGroup>
                                      </div>
                                    </div>

                                    <div className="break-duration-container">
                                      <label className="title color-white">
                                        Break Duration
                                      </label>
                                      <div className="input-container">
                                        <div style={{ display: "flex", alignItems: "center" }}>
                                          <div style={{
                                            display: "flex",
                                            flexDirection: "column",
                                            marginRight: "8px"
                                          }}>
                                            <IoIosArrowUp
                                              onClick={() => handleBreakDurationIncrease(idx)}
                                              style={{
                                                color: "#faf8ff",
                                                fontSize: "20px",
                                                cursor: "pointer",
                                                marginBottom: "-5px"
                                              }}
                                            />
                                            <IoIosArrowDown
                                              onClick={() => handleBreakDurationDecrease(idx)}
                                              style={{
                                                color: "#ffffff",
                                                fontSize: "20px",
                                                cursor: "pointer",
                                                marginTop: "-5px"
                                              }}
                                            />
                                          </div>
                                          <InputGroup className="time-input">
                                            <Form.Control
                                              name="breakDuration"
                                              value={row.breakDuration}
                                              onChange={(e) =>
                                                handleBreakDuration(e, idx)
                                              }
                                              placeholder="120"
                                              required
                                              className="universal-input-one"
                                              style={{ width: "100px" }}
                                            />
                                            <InputGroup.Text
                                              id="basic-addon2"
                                              style={{ cursor: "pointer" }}
                                              className="universal-input-one"
                                            >
                                              mins
                                            </InputGroup.Text>
                                          </InputGroup>
                                        </div>
                                      </div>
                                    </div>

                                    <div className="break-duration-container">
                                      <label className="title color-white">
                                        Mandatory work (Hours)
                                      </label>
                                      <div className="input-container">
                                        <div style={{ display: "flex", alignItems: "center" }}>
                                          <div style={{
                                            display: "flex",
                                            flexDirection: "column",
                                            marginRight: "8px"
                                          }}>
                                            <IoIosArrowUp
                                              onClick={() => handleMandatoryHrsIncrease(idx)}
                                              style={{
                                                color: "#faf8ff",
                                                fontSize: "20px",
                                                cursor: "pointer",
                                                marginBottom: "-5px"
                                              }}
                                            />
                                            <IoIosArrowDown
                                              onClick={() => handleMandatoryHrsDecrease(idx)}
                                              style={{
                                                color: "#ffffff",
                                                fontSize: "20px",
                                                cursor: "pointer",
                                                marginTop: "-5px"
                                              }}
                                            />
                                          </div>
                                          <InputGroup className="time-input">
                                            <Form.Control
                                              name="gracePeriod"
                                              value={row.gracePeriod}
                                              onChange={(e) =>
                                                handleMandatoryHrs(e, idx)
                                              }
                                              placeholder="e.g:1"
                                              required
                                              className="universal-input-one"
                                              style={{ width: "100px" }}
                                            />
                                            <InputGroup.Text
                                              id="basic-addon2"
                                              style={{ cursor: "pointer" }}
                                              className="universal-input-one"
                                            >
                                              hours
                                            </InputGroup.Text>
                                          </InputGroup>
                                        </div>
                                      </div>
                                    </div>
                                    {/* Late by hours */}
                                    <div className="break-duration-container">
                                      <label className="title color-white">
                                        If Late By (Hours)
                                      </label>
                                      <div className="input-container">
                                        <div style={{ display: "flex", alignItems: "center" }}>
                                          <div style={{
                                            display: "flex",
                                            flexDirection: "column",
                                            marginRight: "8px"
                                          }}>
                                            <IoIosArrowUp
                                              onClick={() => handleLateByIncrease(idx)}
                                              style={{
                                                color: "#faf8ff",
                                                fontSize: "20px",
                                                cursor: "pointer",
                                                marginBottom: "-5px"
                                              }}
                                            />
                                            <IoIosArrowDown
                                              onClick={() => handleLateByDecrease(idx)}
                                              style={{
                                                color: "#ffffff",
                                                fontSize: "20px",
                                                cursor: "pointer",
                                                marginTop: "-5px"
                                              }}
                                            />
                                          </div>
                                          <InputGroup className="time-input">
                                            <Form.Control
                                              name="lateByHours"
                                              value={row.lateByHours}
                                              onChange={(e) =>
                                                handleFixedLateBy(e, idx)
                                              }
                                              placeholder="e.g:1"
                                              required
                                              className="universal-input-one"
                                              style={{ width: "100px" }}
                                            />
                                            <InputGroup.Text
                                              id="basic-addon2"
                                              style={{ cursor: "pointer" }}
                                              className="universal-input-one"
                                            >
                                              hours
                                            </InputGroup.Text>
                                          </InputGroup>
                                        </div>
                                      </div>
                                    </div>
                                  </>
                                )}

                              {idx != 0 &&
                                row.weekOffDays?.some((obj) => obj.value != 5) >
                                0 && (
                                  <>
                                    <div className="time-gross-container">
                                      <label className="title color-white">
                                        Shift Timings
                                      </label>
                                      <div className="input-container">
                                        <InputGroup className="time-input">
                                          <Form.Control
                                            name="shiftStartTime"
                                            value={row.shiftStartTime}
                                            onChange={(e) =>
                                              handleFixedTimeChange(e, idx)
                                            }
                                            placeholder="10:00"
                                            required
                                            className="universal-input-one"
                                          />
                                          <InputGroup.Text
                                            id="basic-addon1"
                                            onClick={() =>
                                              changeAmPm(idx, "from")
                                            }
                                            style={{
                                              cursor: "pointer",
                                              color: "#2980b9",
                                            }}
                                            className="universal-input-one"
                                          >
                                            {row.fromAmPm}
                                          </InputGroup.Text>
                                        </InputGroup>
                                        <label>-</label>
                                        <InputGroup className="time-input">
                                          <Form.Control
                                            name="shiftEndTime"
                                            value={row.shiftEndTime}
                                            onChange={(e) =>
                                              handleFixedTimeChange(e, idx)
                                            }
                                            placeholder="07:00"
                                            required
                                            className="universal-input-one"
                                          />
                                          <InputGroup.Text
                                            id="basic-addon2"
                                            onClick={() =>
                                              changeAmPm(idx, "to")
                                            }
                                            style={{
                                              cursor: "pointer",
                                              color: "#2980b9",
                                            }}
                                            className="universal-input-one"
                                          >
                                            {row.toAmPm}
                                          </InputGroup.Text>
                                        </InputGroup>
                                      </div>
                                    </div>

                                    <div className="break-duration-container">
                                      <label className="title color-white">
                                        Break Duration
                                      </label>
                                      <div className="input-container">
                                        <div style={{ display: "flex", alignItems: "center" }}>
                                          <div style={{
                                            display: "flex",
                                            flexDirection: "column",
                                            marginRight: "8px"
                                          }}>
                                            <IoIosArrowUp
                                              onClick={() => handleBreakDurationIncrease(idx)}
                                              style={{
                                                color: "#faf8ff",
                                                fontSize: "20px",
                                                cursor: "pointer",
                                                marginBottom: "-5px"
                                              }}
                                            />
                                            <IoIosArrowDown
                                              onClick={() => handleBreakDurationDecrease(idx)}
                                              style={{
                                                color: "#ffffff",
                                                fontSize: "20px",
                                                cursor: "pointer",
                                                marginTop: "-5px"
                                              }}
                                            />
                                          </div>
                                          <InputGroup className="time-input">
                                            <Form.Control
                                              name="breakDuration"
                                              value={row.breakDuration}
                                              onChange={(e) =>
                                                handleBreakDuration(e, idx)
                                              }
                                              placeholder="120"
                                              required
                                              className="universal-input-one"
                                              style={{ width: "100px" }}
                                            />
                                            <InputGroup.Text
                                              id="basic-addon2"
                                              style={{ cursor: "pointer" }}
                                              className="universal-input-one"
                                            >
                                              mins
                                            </InputGroup.Text>
                                          </InputGroup>
                                        </div>
                                      </div>
                                    </div>

                                    <div className="break-duration-container">
                                      <label className="title color-white">
                                        Mandatory work (Hours)
                                      </label>
                                      <div className="input-container">
                                        <div style={{ display: "flex", alignItems: "center" }}>
                                          <div style={{
                                            display: "flex",
                                            flexDirection: "column",
                                            marginRight: "8px"
                                          }}>
                                            <IoIosArrowUp
                                              onClick={() => handleMandatoryHrsIncrease(idx)}
                                              style={{
                                                color: "#faf8ff",
                                                fontSize: "20px",
                                                cursor: "pointer",
                                                marginBottom: "-5px"
                                              }}
                                            />
                                            <IoIosArrowDown
                                              onClick={() => handleMandatoryHrsDecrease(idx)}
                                              style={{
                                                color: "#ffffff",
                                                fontSize: "20px",
                                                cursor: "pointer",
                                                marginTop: "-5px"
                                              }}
                                            />
                                          </div>
                                          <InputGroup className="time-input">
                                            <Form.Control
                                              name="gracePeriod"
                                              value={row.gracePeriod}
                                              onChange={(e) =>
                                                handleMandatoryHrs(e, idx)
                                              }
                                              placeholder="e.g:1"
                                              required
                                              className="universal-input-one"
                                              style={{ width: "100px" }}
                                            />
                                            <InputGroup.Text
                                              id="basic-addon2"
                                              style={{ cursor: "pointer" }}
                                              className="universal-input-one"
                                            >
                                              hours
                                            </InputGroup.Text>
                                          </InputGroup>
                                        </div>
                                      </div>
                                    </div>
                                    {/* Late by hours */}
                                    {row.weekOff !== 1 && (
                                      <div className="break-duration-container">
                                        <label className="title color-white">
                                          If Late By (Hours)
                                        </label>
                                        <div className="input-container">
                                          <div style={{ display: "flex", alignItems: "center" }}>
                                            <div style={{
                                              display: "flex",
                                              flexDirection: "column",
                                              marginRight: "8px"
                                            }}>
                                              <IoIosArrowUp
                                                onClick={() => handleLateByIncrease(idx)}
                                                style={{
                                                  color: "#faf8ff",
                                                  fontSize: "20px",
                                                  cursor: "pointer",
                                                  marginBottom: "-5px"
                                                }}
                                              />
                                              <IoIosArrowDown
                                                onClick={() => handleLateByDecrease(idx)}
                                                style={{
                                                  color: "#ffffff",
                                                  fontSize: "20px",
                                                  cursor: "pointer",
                                                  marginTop: "-5px"
                                                }}
                                              />
                                            </div>
                                            <InputGroup className="time-input">
                                              <Form.Control
                                                name="lateByHours"
                                                value={row.lateByHours}
                                                onChange={(e) =>
                                                  handleFixedLateBy(e, idx)
                                                }
                                                placeholder="e.g:1"
                                                required
                                                className="universal-input-one"
                                                style={{ width: "100px" }}
                                              />
                                              <InputGroup.Text
                                                id="basic-addon2"
                                                style={{ cursor: "pointer" }}
                                                className="universal-input-one"
                                              >
                                                hours
                                              </InputGroup.Text>
                                            </InputGroup>
                                          </div>
                                        </div>
                                      </div>
                                    )}
                                  </>
                                )}
                            </div>
                          );
                        })}
                      </Col>
                    </Row>
                  )}
                  {/* Flexible Data ---------------------- */}
                  {shiftData.shiftType == "2" && (
                    <Row className="mt-3">
                      <Col sm="12">
                        {flexibleData.map((row, idx) => {
                          return (
                            <div
                              className="shift-type-container mb-3"
                              key={idx}
                            >
                              <div className="days-container mt-3">
                                <label className="title color-white">
                                  Days
                                </label>
                                <div className="button-container">
                                  <button
                                    className={
                                      idx == 0
                                        ? row.sun == 1
                                          ? "color-white active"
                                          : null
                                        : row.days == 7
                                          ? "color-white active"
                                          : null
                                    }
                                    type="button"
                                    onClick={() => {
                                      selectFlexibleDays("sun");
                                      addFlexibleDataFields(7);
                                    }}
                                  >
                                    S
                                  </button>
                                  <button
                                    className={
                                      idx == 0
                                        ? row.mon == 1
                                          ? "color-white active"
                                          : null
                                        : row.days == 1
                                          ? "color-white active"
                                          : null
                                    }
                                    type="button"
                                    onClick={() => {
                                      selectFlexibleDays("mon");
                                      addFlexibleDataFields(1);
                                    }}
                                  >
                                    M
                                  </button>
                                  <button
                                    className={
                                      idx == 0
                                        ? row.tue == 1
                                          ? "color-white active"
                                          : null
                                        : row.days == 2
                                          ? "color-white active"
                                          : null
                                    }
                                    type="button"
                                    onClick={() => {
                                      selectFlexibleDays("tue");
                                      addFlexibleDataFields(2);
                                    }}
                                  >
                                    T
                                  </button>
                                  <button
                                    className={
                                      idx == 0
                                        ? row.wed == 1
                                          ? "color-white active"
                                          : null
                                        : row.days == 3
                                          ? "color-white active"
                                          : null
                                    }
                                    type="button"
                                    onClick={() => {
                                      selectFlexibleDays("wed");
                                      addFlexibleDataFields(3);
                                    }}
                                  >
                                    W
                                  </button>
                                  <button
                                    className={
                                      idx == 0
                                        ? row.thi == 1
                                          ? "color-white active"
                                          : null
                                        : row.days == 4
                                          ? "color-white active"
                                          : null
                                    }
                                    type="button"
                                    onClick={() => {
                                      selectFlexibleDays("thi");
                                      addFlexibleDataFields(4);
                                    }}
                                  >
                                    T
                                  </button>
                                  <button
                                    className={
                                      idx == 0
                                        ? row.fri == 1
                                          ? "color-white active"
                                          : null
                                        : row.days == 5
                                          ? "color-white active"
                                          : null
                                    }
                                    type="button"
                                    onClick={() => {
                                      selectFlexibleDays("fri");
                                      addFlexibleDataFields(5);
                                    }}
                                  >
                                    F
                                  </button>
                                  <button
                                    className={
                                      idx == 0
                                        ? row.sat == 1
                                          ? "color-white active"
                                          : null
                                        : row.days == 6
                                          ? "color-white active"
                                          : null
                                    }
                                    type="button"
                                    onClick={() => {
                                      selectFlexibleDays("sat");
                                      addFlexibleDataFields(6);
                                    }}
                                  >
                                    S
                                  </button>
                                </div>
                              </div>

                              {idx == 0 && (
                                <>
                                  <div className="time-gross-container">
                                    <label className="title color-white">
                                      Gross Hours
                                    </label>
                                    <div className="input-container">
                                      <div style={{ display: "flex", alignItems: "center" }}>
                                        <div style={{
                                          display: "flex",
                                          flexDirection: "column",
                                          marginRight: "8px"
                                        }}>
                                          <IoIosArrowUp
                                            onClick={() => handleFlexibleGrossHoursIncrease(idx)}
                                            style={{
                                              color: "#faf8ff",
                                              fontSize: "20px",
                                              cursor: "pointer",
                                              marginBottom: "-5px"
                                            }}
                                          />
                                          <IoIosArrowDown
                                            onClick={() => handleFlexibleGrossHoursDecrease(idx)}
                                            style={{
                                              color: "#ffffff",
                                              fontSize: "20px",
                                              cursor: "pointer",
                                              marginTop: "-5px"
                                            }}
                                          />
                                        </div>
                                        <InputGroup className="time-input">
                                          <Form.Control
                                            name="grossHours"
                                            value={row.grossHours}
                                            onChange={(e) =>
                                              handleMandatoryHrsFlexible(e, idx)
                                            }
                                            placeholder="9"
                                            required
                                            className="universal-input-one"
                                            style={{ width: "100px" }}
                                          />
                                          <InputGroup.Text
                                            id="basic-addon2"
                                            style={{ cursor: "pointer" }}
                                            className="universal-input-one"
                                          >
                                            Hours
                                          </InputGroup.Text>
                                        </InputGroup>
                                      </div>
                                    </div>
                                  </div>

                                  <div className="break-duration-container">
                                    <label className="title color-white">
                                      Break Duration
                                    </label>
                                    <div className="input-container">
                                      <div style={{ display: "flex", alignItems: "center" }}>
                                        <div style={{
                                          display: "flex",
                                          flexDirection: "column",
                                          marginRight: "8px"
                                        }}>
                                          <IoIosArrowUp
                                            onClick={() => handleFlexibleBreakDurationIncrease(idx)}
                                            style={{
                                              color: "#faf8ff",
                                              fontSize: "20px",
                                              cursor: "pointer",
                                              marginBottom: "-5px"
                                            }}
                                          />
                                          <IoIosArrowDown
                                            onClick={() => handleFlexibleBreakDurationDecrease(idx)}
                                            style={{
                                              color: "#ffffff",
                                              fontSize: "20px",
                                              cursor: "pointer",
                                              marginTop: "-5px"
                                            }}
                                          />
                                        </div>
                                        <InputGroup className="time-input">
                                          <Form.Control
                                            name="breakDuration"
                                            value={row.breakDuration}
                                            onChange={(e) =>
                                              handleBreakDurationFlexible(e, idx)
                                            }
                                            placeholder="120"
                                            required
                                            className="universal-input-one"
                                            style={{ width: "100px" }}
                                          />
                                          <InputGroup.Text
                                            id="basic-addon2"
                                            style={{ cursor: "pointer" }}
                                            className="universal-input-one"
                                          >
                                            mins
                                          </InputGroup.Text>
                                        </InputGroup>
                                      </div>
                                    </div>
                                  </div>

                                  <div className="break-duration-container">
                                    <label className="title color-white">
                                      If Late By (Hours)
                                    </label>
                                    <div className="input-container">
                                      <div style={{ display: "flex", alignItems: "center" }}>
                                        <div style={{
                                          display: "flex",
                                          flexDirection: "column",
                                          marginRight: "8px"
                                        }}>
                                          <IoIosArrowUp
                                            onClick={() => handleFlexibleLateByIncrease(idx)}
                                            style={{
                                              color: "#faf8ff",
                                              fontSize: "20px",
                                              cursor: "pointer",
                                              marginBottom: "-5px"
                                            }}
                                          />
                                          <IoIosArrowDown
                                            onClick={() => handleFlexibleLateByDecrease(idx)}
                                            style={{
                                              color: "#ffffff",
                                              fontSize: "20px",
                                              cursor: "pointer",
                                              marginTop: "-5px"
                                            }}
                                          />
                                        </div>
                                        <InputGroup className="time-input">
                                          <Form.Control
                                            name="lateByHours"
                                            value={row.lateByHours}
                                            onChange={(e) =>
                                              handleFlexibleLateBy(e, idx)
                                            }
                                            placeholder="e.g:1"
                                            required
                                            className="universal-input-one"
                                            style={{ width: "100px" }}
                                          />
                                          <InputGroup.Text
                                            id="basic-addon2"
                                            style={{ cursor: "pointer" }}
                                            className="universal-input-one"
                                          >
                                            hours
                                          </InputGroup.Text>
                                        </InputGroup>
                                      </div>
                                    </div>
                                  </div>
                                </>
                              )}

                              {idx != 0 && (
                                <div className="week-off-container">
                                  <label className="title color-white">
                                    Week Off
                                  </label>
                                  <Form.Check
                                    name="weekOff"
                                    value={row.weekOff}
                                    checked={
                                      row.weekOff == "1" ? "checked" : null
                                    }
                                    onChange={(e) =>
                                      handleCheckChange(e, idx, "flexible")
                                    }
                                  />
                                </div>
                              )}

                              {idx != 0 && row.weekOff == "1" && (
                                <div className="break-duration-container">
                                  <label className="title color-white">
                                    Week Off Days{" "}
                                  </label>
                                  <div className="input-container">
                                    <FormControl
                                      style={{
                                        width: "210px",
                                        border:
                                          row.weekOffDays.length == 0 &&
                                            !selectIs
                                            ? "1px solid red"
                                            : "",
                                        borderRadius:
                                          row.weekOffDays.length == 0 &&
                                            !selectIs
                                            ? "7px"
                                            : "",
                                      }}
                                      className="universal-input-one"
                                    >
                                      <Select
                                        closeMenuOnSelect={false}
                                        components={animatedComponents}
                                        value={row.weekOffDays}
                                        name={"weekOffDays"}
                                        isMulti
                                        placeholder="Select week off days"
                                        options={weekOffDays}
                                        onChange={(e) =>
                                          handleWeekOffDaysChange(
                                            e,
                                            idx,
                                            "flexible"
                                          )
                                        }
                                        styles={customStyles}
                                      />
                                    </FormControl>
                                    <span className="color-white">
                                      {row.days == 1 && "Monday"}
                                      {row.days == 2 && "Tuesday"}
                                      {row.days == 3 && "Wednesday"}
                                      {row.days == 4 && "Thursday"}
                                      {row.days == 5 && "Friday"}
                                      {row.days == 6 && "Saturday"}
                                      {row.days == 7 && "Sunday"}
                                    </span>
                                  </div>
                                </div>
                              )}

                              {idx != 0 &&
                                (row.weekOff == 0 ||
                                  row.weekOff == "" ||
                                  row.weekOff == "0") && (
                                  <>
                                    <div className="time-gross-container">
                                      <label className="title color-white">
                                        Gross Hours
                                      </label>
                                      <div className="input-container">
                                        <div style={{ display: "flex", alignItems: "center" }}>
                                          <div style={{
                                            display: "flex",
                                            flexDirection: "column",
                                            marginRight: "8px"
                                          }}>
                                            <IoIosArrowUp
                                              onClick={() => handleFlexibleGrossHoursIncrease(idx)}
                                              style={{
                                                color: "#faf8ff",
                                                fontSize: "20px",
                                                cursor: "pointer",
                                                marginBottom: "-5px"
                                              }}
                                            />
                                            <IoIosArrowDown
                                              onClick={() => handleFlexibleGrossHoursDecrease(idx)}
                                              style={{
                                                color: "#ffffff",
                                                fontSize: "20px",
                                                cursor: "pointer",
                                                marginTop: "-5px"
                                              }}
                                            />
                                          </div>
                                          <InputGroup className="time-input">
                                            <Form.Control
                                              name="grossHours"
                                              value={row.grossHours}
                                              onChange={(e) =>
                                                handleMandatoryHrsFlexible(e, idx)
                                              }
                                              placeholder="9"
                                              required
                                              className="universal-input-one"
                                              style={{ width: "100px" }}
                                            />
                                            <InputGroup.Text
                                              id="basic-addon2"
                                              style={{ cursor: "pointer" }}
                                              className="universal-input-one"
                                            >
                                              Hours
                                            </InputGroup.Text>
                                          </InputGroup>
                                        </div>
                                      </div>
                                    </div>

                                    <div className="break-duration-container">
                                      <label className="title color-white">
                                        Break Duration
                                      </label>
                                      <div className="input-container">
                                        <div style={{ display: "flex", alignItems: "center" }}>
                                          <div style={{
                                            display: "flex",
                                            flexDirection: "column",
                                            marginRight: "8px"
                                          }}>
                                            <IoIosArrowUp
                                              onClick={() => handleFlexibleBreakDurationIncrease(idx)}
                                              style={{
                                                color: "#faf8ff",
                                                fontSize: "20px",
                                                cursor: "pointer",
                                                marginBottom: "-5px"
                                              }}
                                            />
                                            <IoIosArrowDown
                                              onClick={() => handleFlexibleBreakDurationDecrease(idx)}
                                              style={{
                                                color: "#ffffff",
                                                fontSize: "20px",
                                                cursor: "pointer",
                                                marginTop: "-5px"
                                              }}
                                            />
                                          </div>
                                          <InputGroup className="time-input">
                                            <Form.Control
                                              name="breakDuration"
                                              value={row.breakDuration}
                                              onChange={(e) =>
                                                handleBreakDurationFlexible(
                                                  e,
                                                  idx
                                                )
                                              }
                                              placeholder="120"
                                              required
                                              className="universal-input-one"
                                              style={{ width: "100px" }}
                                            />
                                            <InputGroup.Text
                                              id="basic-addon2"
                                              style={{ cursor: "pointer" }}
                                              className="universal-input-one"
                                            >
                                              mins
                                            </InputGroup.Text>
                                          </InputGroup>
                                        </div>
                                      </div>
                                    </div>

                                    <div className="break-duration-container">
                                      <label className="title color-white">
                                        If Late By (Hours)
                                      </label>
                                      <div className="input-container">
                                        <div style={{ display: "flex", alignItems: "center" }}>
                                          <div style={{
                                            display: "flex",
                                            flexDirection: "column",
                                            marginRight: "8px"
                                          }}>
                                            <IoIosArrowUp
                                              onClick={() => handleFlexibleLateByIncrease(idx)}
                                              style={{
                                                color: "#faf8ff",
                                                fontSize: "20px",
                                                cursor: "pointer",
                                                marginBottom: "-5px"
                                              }}
                                            />
                                            <IoIosArrowDown
                                              onClick={() => handleFlexibleLateByDecrease(idx)}
                                              style={{
                                                color: "#ffffff",
                                                fontSize: "20px",
                                                cursor: "pointer",
                                                marginTop: "-5px"
                                              }}
                                            />
                                          </div>
                                          <InputGroup className="time-input">
                                            <Form.Control
                                              name="lateByHours"
                                              value={row.lateByHours}
                                              onChange={(e) =>
                                                handleFlexibleLateBy(e, idx)
                                              }
                                              placeholder="e.g:1"
                                              required
                                              className="universal-input-one"
                                              style={{ width: "100px" }}
                                            />
                                            <InputGroup.Text
                                              id="basic-addon2"
                                              style={{ cursor: "pointer" }}
                                              className="universal-input-one"
                                            >
                                              hours
                                            </InputGroup.Text>
                                          </InputGroup>
                                        </div>
                                      </div>
                                    </div>
                                  </>
                                )}

                              {idx != 0 &&
                                row.weekOffDays.some((obj) => obj.value) &&
                                row.weekOffDays.some((obj) => obj.value != 5) >
                                0 && (
                                  <>
                                    <div className="time-gross-container">
                                      <label className="title color-white">
                                        Gross Hours
                                      </label>
                                      <div className="input-container">
                                        <div style={{ display: "flex", alignItems: "center" }}>
                                          <div style={{
                                            display: "flex",
                                            flexDirection: "column",
                                            marginRight: "8px"
                                          }}>
                                            <IoIosArrowUp
                                              onClick={() => handleFlexibleGrossHoursIncrease(idx)}
                                              style={{
                                                color: "#faf8ff",
                                                fontSize: "20px",
                                                cursor: "pointer",
                                                marginBottom: "-5px"
                                              }}
                                            />
                                            <IoIosArrowDown
                                              onClick={() => handleFlexibleGrossHoursDecrease(idx)}
                                              style={{
                                                color: "#ffffff",
                                                fontSize: "20px",
                                                cursor: "pointer",
                                                marginTop: "-5px"
                                              }}
                                            />
                                          </div>
                                          <InputGroup className="time-input">
                                            <Form.Control
                                              name="grossHours"
                                              value={row.grossHours}
                                              onChange={(e) =>
                                                handleMandatoryHrsFlexible(e, idx)
                                              }
                                              placeholder="9"
                                              required
                                              className="universal-input-one"
                                              style={{ width: "100px" }}
                                            />
                                            <InputGroup.Text
                                              id="basic-addon2"
                                              style={{ cursor: "pointer" }}
                                              className="universal-input-one"
                                            >
                                              Hours
                                            </InputGroup.Text>
                                          </InputGroup>
                                        </div>
                                      </div>
                                    </div>
                                    <div className="break-duration-container">
                                      <label className="title color-white">
                                        Break Duration
                                      </label>
                                      <div className="input-container">
                                        <div style={{ display: "flex", alignItems: "center" }}>
                                          <div style={{
                                            display: "flex",
                                            flexDirection: "column",
                                            marginRight: "8px"
                                          }}>
                                            <IoIosArrowUp
                                              onClick={() => handleFlexibleBreakDurationIncrease(idx)}
                                              style={{
                                                color: "#faf8ff",
                                                fontSize: "20px",
                                                cursor: "pointer",
                                                marginBottom: "-5px"
                                              }}
                                            />
                                            <IoIosArrowDown
                                              onClick={() => handleFlexibleBreakDurationDecrease(idx)}
                                              style={{
                                                color: "#ffffff",
                                                fontSize: "20px",
                                                cursor: "pointer",
                                                marginTop: "-5px"
                                              }}
                                            />
                                          </div>
                                          <InputGroup className="time-input">
                                            <Form.Control
                                              name="breakDuration"
                                              value={row.breakDuration}
                                              onChange={(e) =>
                                                handleBreakDurationFlexible(
                                                  e,
                                                  idx
                                                )
                                              }
                                              placeholder="120"
                                              required
                                              className="universal-input-one"
                                              style={{ width: "100px" }}
                                            />
                                            <InputGroup.Text
                                              id="basic-addon2"
                                              style={{ cursor: "pointer" }}
                                              className="universal-input-one"
                                            >
                                              mins
                                            </InputGroup.Text>
                                          </InputGroup>
                                        </div>
                                      </div>
                                    </div>
                                    <div className="break-duration-container">
                                      <label className="title color-white">
                                        If Late By (Hours)
                                      </label>
                                      <div className="input-container">
                                        <div style={{ display: "flex", alignItems: "center" }}>
                                          <div style={{
                                            display: "flex",
                                            flexDirection: "column",
                                            marginRight: "8px"
                                          }}>
                                            <IoIosArrowUp
                                              onClick={() => handleFlexibleLateByIncrease(idx)}
                                              style={{
                                                color: "#faf8ff",
                                                fontSize: "20px",
                                                cursor: "pointer",
                                                marginBottom: "-5px"
                                              }}
                                            />
                                            <IoIosArrowDown
                                              onClick={() => handleFlexibleLateByDecrease(idx)}
                                              style={{
                                                color: "#ffffff",
                                                fontSize: "20px",
                                                cursor: "pointer",
                                                marginTop: "-5px"
                                              }}
                                            />
                                          </div>
                                          <InputGroup className="time-input">
                                            <Form.Control
                                              name="lateByHours"
                                              value={row.lateByHours}
                                              onChange={(e) =>
                                                handleFlexibleLateBy(e, idx)
                                              }
                                              placeholder="e.g:1"
                                              required
                                              className="universal-input-one"
                                              style={{ width: "100px" }}
                                            />
                                            <InputGroup.Text
                                              id="basic-addon2"
                                              style={{ cursor: "pointer" }}
                                              className="universal-input-one"
                                            >
                                              hours
                                            </InputGroup.Text>
                                          </InputGroup>
                                        </div>
                                      </div>
                                    </div>
                                  </>
                                )}
                            </div>
                          );
                        })}
                      </Col>
                    </Row>
                  )}
                </DialogContent>
                <DialogActions>
                  <Button
                    onClick={handleClose}
                    style={{
                      fontWeight: "300",
                      fontSize: "14px",
                      height: "30px",
                      width: "100px",
                    }}
                    className="secondary-btn border-radius-8px"
                  >
                    Cancel
                  </Button>
                  <Button
                    variant="contained"
                    color="info"
                    type="submit"
                    style={{
                      fontWeight: "300",
                      height: "30px",
                      width: "100px",
                    }}
                    className="universal-btn border-radius-8px"
                  >
                    {isEdit ? "Update" : "Save"}
                  </Button>
                </DialogActions>
              </Form>
            </div>
          </Dialog>
        </div>
      </div>

      <Dialog
        fullWidth={true}
        open={confirm}
        onClose={cancelChange}
        style={{ width: "30%", margin: "0 auto" }}
      >
        <DialogContent
          style={{
            fontSize: "16px",
            fontWeight: "400",
          }}
          className="color-white"
        >
          You will loss your previous data if you change attendance type.
        </DialogContent>
        <DialogActions style={{ borderTop: "1px solid lightgray" }}>
          <Button
            variant="contained"
            color="gray"
            onClick={cancelChange}
            style={{
              fontWeight: "300",
              fontSize: "14px",
              height: "38px",
              width: "100px",
              backgroundColor: "gray",
              color: "white",
            }}
          >
            Cancel
          </Button>

          <Button
            variant="contained"
            color="info"
            onClick={
              preAttType == "2" ? handleFlexChangeYesNo : handleFixedChangeYesNo
            }
            style={{
              fontWeight: "300",
              fontSize: "14px",
              height: "38px",
              width: "100px",
              color: "white",
            }}
            className="universal-btn"
          >
            ok
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
};


export default Shifts;