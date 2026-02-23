import "./attendanceStyle.css";
import { useCallback, useEffect, useState } from "react";
import { Col, Row } from "react-bootstrap";
import { Link, useNavigate } from "react-router-dom";
import DatePicker from "react-datepicker";
import ButtonCom from "../../components/button/button";
import { ToastContainer, toast } from "react-toastify";
import { HiArrowLongLeft } from "react-icons/hi2";
import { RxCross2 } from "react-icons/rx";
import Widgets from "../../components/Widgets";

import dayjs from "dayjs";
import {
  getCapitalizeWord,
  getCurrentDate,
  getDateWithMonthName,
  getFormattedMonthlyAttendance,
  splitMonthIntoWeeks,
  getRemainingDatesInMonth,
  isCurrentMonth,
  formatDateWithLongMonth,
  getGreterDate
} from "../../services/commonServices";
import {
  fetchBranchData,
  initBranchState,
} from "../../redux/slices/branchSlice";
import {
  fetchDepartmentData,
  initDepartState,
} from "../../redux/slices/departmentSlice";
import {
  fetchData as fetchShiftData,
  initShiftState,
} from "../../redux/slices/shiftsSlice";
import {
  fetchDailyAttData,
  initDailyAttState,
} from "../../redux/slices/dailyAttendanceSlice";
import {
  commonSaveData,
  initCommonState,
} from "../../redux/slices/commonSlice";
import { useDispatch, useSelector } from "react-redux";
import {
  dailyAttendancePath,
  editAttendancePath,
  employeeIndividualAttendancePath,
  editAbsentAsPresentAttendancePath,
} from "../../services/config";

const MonthlyAttendance = () => {
  const hash = window.location.hash;
  const queryString = hash.split("?")[1];

  const params = new URLSearchParams(queryString);
  const staffId = params.get("staffId");
  const staffName = params.get("staffName");
  const date = params.get("date") + "-01";

  const navigate = useNavigate();
  const dispatch = useDispatch();
  const tomorrow = dayjs().add(1, "day");
  const user = JSON.parse(localStorage.getItem("user_data")) || null;

  const branchState = useSelector((state) => state.branch);
  const departmentState = useSelector((state) => state.department);
  const shiftState = useSelector((state) => state.shift);
  const dailyAttendanceState = useSelector((state) => state.dailyAttendance);
  const commonStore = useSelector((state) => state.common);

  const [currentDate, setCurrentDate] = useState(date);
  const [branchId, setBranchId] = useState("");
  const [departmentId, setDepartmentId] = useState("");
  const [shiftId, setShiftId] = useState("");
  const [dailySummary, setDailySummary] = useState({});
  const [dailyAttendance, setDailyAttendance] = useState([]);
  const [filteredAttendance, setFilteredAttendance] = useState([]);
  const [branchList, setBranchList] = useState([]);
  const [departmentList, setDepartmentList] = useState([]);
  const [shiftList, setShiftList] = useState([]);
  const [isShow, setIsShow] = useState(false); // 🔑 manual control
  const [isOpen, setIsOpen] = useState(false); // 🔑 manual control
  const [showAttendanceType, setShowAttendanceType] = useState(false); // 🔑 manual control
  const [filterByValue, setFilterByValue] = useState("");
  const [editAttValue, setEditAttValue] = useState("");
  const [attendanceType, setAttendanceType] = useState({});
  // const [maxMonth, setMaxMonth] = useState(null);

  const [present, setPresent] = useState(0);
  const [absent, setAbsent] = useState(0);
  const [halfDay, setHalfDay] = useState(0);
  const [paidLeave, setPaidLeave] = useState(0);
  const [staffImage, setStaffImage] = useState(null);
  const [weekOffCount, setWeekOffCount] = useState(0);
  const [dateArray, setDateArray] = useState([]);

  const [dates, setDates] = useState([]);
  const [weeks, setWeeks] = useState([]);

  const [dateList, setDateList] = useState([]);
  const [selectedValues, setSelectedValues] = useState([]);

  const maxMonth = new Date();
  const getAttendance = useCallback(
    (date, branchId, departmentId, shiftId) => {
      dispatch(
        fetchDailyAttData({
          path: dailyAttendancePath,
          data: {
            userId: user.user_id,
            selectedDate: date,
            branchId: branchId,
            departmentId: departmentId,
            shiftId: shiftId,
          },
        })
      );
    },
    [currentDate, branchId, departmentId, shiftId, user.user_id, dispatch]
  );

  const getAttendanceList = useCallback((staffId, selectedDate) => {
    const data = {
      path: employeeIndividualAttendancePath,
      data: {
        userId: user.user_id,
        staffId: staffId,
        selectedDate: selectedDate,
      },
    };
    dispatch(commonSaveData(data));
  }, []);

  useEffect(() => {
    const d = new Date();
    const year = d.getFullYear();
    const m = d.getMonth() + 1;
    const month = m < 10 ? `0${m}` : m;
    // const date = `${year}-${month}-01`;
    getAttendanceList(staffId, date);
  }, []);

  useEffect(() => {
    dispatch(fetchBranchData(user.user_id));
    dispatch(fetchDepartmentData(user.user_id));
    dispatch(fetchShiftData(user.user_id));
  }, [dispatch, user.user_id]);

  const handleUncheck = () => {
    document.querySelectorAll(".unchecked-checkbox").forEach(cb => {
      cb.checked = false;
    });
  };

  useEffect(() => {
    if (branchState.brnGetSuccess) {
      setBranchList(branchState.brnGetData);
      dispatch(initBranchState());
    }

    if (departmentState.depGetSuccess) {
      setDepartmentList(departmentState.depGetData);
      dispatch(initDepartState());
    }

    if (shiftState.shiftGetSuccess) {
      setShiftList(shiftState.shiftGetData);
      dispatch(initShiftState());
    }

    if (commonStore.commonSuccess) {
      if (selectedValues.length > 0) {
        getAttendanceList(staffId, currentDate);
        setShowAttendanceType(false);
        setSelectedValues([]);

        handleUncheck()
        toast.success(commonStore.commonMessage);
      } else {
        const dates = commonStore.commonData?.allDates;
        if (dates.length) {
          if (isCurrentMonth(currentDate)) {
            const newDAtes = getRemainingDatesInMonth(dates);

            setDateArray(newDAtes);
            setDates(getFormattedMonthlyAttendance(newDAtes));
            const groupedWeeks = splitMonthIntoWeeks(
              getFormattedMonthlyAttendance(newDAtes)
            );
            setWeeks(groupedWeeks);
          } else {
            const newDateArray = [dates[dates.length - 1]]

            const oldDates = dates
            const newDates = getRemainingDatesInMonth(newDateArray)
            const newArray = [...oldDates, ...newDates]

            const uniqueData = [];
            const seen = new Set();

            for (const item of newArray) {
              if (!seen.has(item.dates)) {
                seen.add(item.dates);
                uniqueData.push(item);
              }
            }

            if (newDateArray !== undefined) {

              setDateArray(uniqueData);
              setDates(getFormattedMonthlyAttendance(uniqueData));
              const groupedWeeks = splitMonthIntoWeeks(
                getFormattedMonthlyAttendance(uniqueData)
              );
              setWeeks(groupedWeeks);
            }
          }
        }

      }

      dispatch(initCommonState());
    }
    if (commonStore.commonError) {
      toast.error(commonStore.commonMessage);
      setSelectedValues([]);
      setDateArray([])
      setDates([])
    }
  }, [
    branchState,
    departmentState,
    shiftState,
    dailyAttendanceState,
    commonStore,
    dispatch,
  ]);

  useEffect(() => {
    if (branchId || shiftId || currentDate) {
      getAttendance(currentDate);
    }
  }, []);

  const handleDateChange = (value) => {
    setIsOpen(false);
    setSelectedValues([]);
    if (value) {
      const d = new Date(value);
      const year = d.getFullYear();
      const m = d.getMonth() + 1;
      const month = m < 10 ? `0${m}` : m;
      const dd = d.getDate();
      const ddd = dd < 10 ? `0${dd}` : dd;
      const date = `${year}-${month}-${ddd}`;
      setCurrentDate(date);
      getAttendanceList(staffId, date);
    } else {
      toast.error("Invalid date selected");
    }
  };

  const addDates = (e, id) => {
    const { value, checked } = e.target;
    if (checked) {

      const date_1 = formatDateWithLongMonth(getCurrentDate())
      const date_2 = formatDateWithLongMonth(value)

      if (getGreterDate(date_1, date_2) == "date2") {
        toast.error("Future date can not be select")
        let elem = document.getElementById(id)
        if (elem) {
          elem.checked = false
        }
      } else {
        setSelectedValues((prev) => [...prev, value]);
      }
    } else {
      setSelectedValues((prev) => prev.filter((val) => val !== value));
    }
  };

  const editAttendance = (type) => {
    setEditAttValue(type);
  };

  const setAttendance = () => {
    setShowAttendanceType(true);
  };

  const saveAttendance = () => {
    const newArray = selectedValues.map((item) => {
      const date = new Date(item);
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, "0"); // Months are 0-indexed
      const day = String(date.getDate()).padStart(2, "0");
      const formattedDate = `${year}-${month}-${day}`;
      return { selectedDate: formattedDate };
    });

    const data = {
      path: editAbsentAsPresentAttendancePath,
      data: {
        userId: user.user_id,
        staffId: staffId,
        attendanceType: editAttValue, //1-Present, 2-Absent, 3-HalfDay,4-Weekoff,5-Holiday
        absentDates: newArray,
      },
    };
    dispatch(commonSaveData(data));
  };



  return (
    <div className="mt-1">
      <ToastContainer
        position="top-right"
        autoClose={2000}
        className="toast-custom"
      />
      <div
        style={{
          position: "fixed",
          height: "calc(100vh - 142px)",
          width: "100%",
          backgroundColor: "transparent",
          zIndex: "2",
          paddingBottom: 0,
          overflow: "hidden",

        }}
      >
        <div className="page-body" style={{
          padding: "0 10px",
        }}>
          <Row>
            <Col sm="10">
              <Widgets
                icon={
                  <div className="d-flex align-items-center justify-content-start gap-2">
                    <Link to="/attendance#monthly" className="color-gray">
                      <HiArrowLongLeft style={{ fontSize: "30px" }} />
                    </Link>

                    <DatePicker
                      id="datePicker"
                      showMonthYearPicker
                      selected={currentDate}
                      onChange={handleDateChange}
                      dateFormat="MMMM, yyyy"
                      style={{ outline: "none", fontSize: "20px" }}
                      maxDate={maxMonth}
                      onClickOutside={() => setIsOpen(false)}
                      onInputClick={() => setIsOpen(true)}
                      open={isOpen}
                      className="universal-input"
                    />
                  </div>
                }
                body={
                  <>
                    <div
                      className="attendance-right-box"
                      style={{
                        justifyContent: "space-between",
                        borderBottom: "none",
                      }}
                    >
                      {dates?.length > 0 ? (
                        <div
                          style={{
                            position: "relative",
                            // overflowX: "scroll",
                            width: "100%",
                            height: "calc(100vh - 230px)",
                            borderBottom: "none",
                          }}
                        >
                          <div
                            className="body-content mt-2"
                            style={{
                              position: "relative",
                              display: "flex",
                              flexDirection: "column",
                              width: "100%",
                              paddingBottom: "0px"
                            }}
                          >
                            <div
                              style={{ display: "flex", flexDirection: "row" }}
                            >
                              {[
                                "Sun",
                                "Mon",
                                "Tue",
                                "Wed",
                                "Thu",
                                "Fri",
                                "Sat",
                              ].map((day) => (
                                <div key={day} className="day-container">
                                  <div
                                    className="day-names color-gray"
                                    style={{ position: "relative", top: "1px" }}
                                  >
                                    {day}
                                  </div>
                                </div>
                              ))}
                            </div>

                            <div
                              style={{
                                maxHeight: "calc(100vh - 260px)",
                                overflowY: "auto",
                                overflow: "scroll",
                              }}
                            >
                              <table className="monthly-attendance"
                                style={{ width: "103%", overflow: "auto", paddingBottom: "0px" }}
                              >
                                {weeks?.map((row, idx) => {
                                  const daysData = row.reduce((acc, item) => {
                                    acc[item.day] = item;
                                    return acc;
                                  }, {});
                                  return (
                                    <tr key={idx}>
                                      <td style={{ position: "relative", left: "20px" }}>
                                        {daysData["Sun"] && (
                                          <div
                                            className={`monthly_date color-gray mt-1  ${daysData["Sun"].statusCode == 1
                                              ? "Present"
                                              : daysData["Sun"].statusCode ==
                                                2
                                                ? "Absent"
                                                : daysData["Sun"].statusCode ==
                                                  3
                                                  ? "halfDay"
                                                  : daysData["Sun"].statusCode ==
                                                    4
                                                    ? "weekOff"
                                                    : daysData["Sun"].statusCode ==
                                                      5
                                                      ? "Holiday"
                                                      : daysData["Sun"].statusCode ==
                                                        6
                                                        ? "paidLeave"
                                                        : daysData["Sun"].statusCode ==
                                                          7
                                                          ? "weekOff"
                                                          : daysData["Sun"].statusCode ==
                                                            8
                                                            ? "halfDay"
                                                            : daysData["Sun"].statusCode ==
                                                              9
                                                              ? "Present"
                                                              : null
                                              }`}
                                          >
                                            {/* //StatusCode == 1-Present, 2-Absent, 3-HalfDay, 4-Weekoff, 5-Holiday,6-PaidLeave,7-UnPaidLeave,8-HalfdayLeave 9-DoublePresent */}
                                            <input
                                              type="checkbox"
                                              value={
                                                daysData["Sun"]
                                                  .fullDateWithMonth
                                              }
                                              id={`sun${idx}`}
                                              onChange={(e) => addDates(e, `sun${idx}`)}
                                              className="unchecked-checkbox"
                                              // checked={
                                              //   selectedValues.includes(
                                              //     daysData["Sun"].fullDateWithMonth
                                              //   ) || (daysData["Sun"].statusCode != "0" && daysData["Sun"].statusCode != "")
                                              // }
                                              disabled={
                                                daysData["Sun"].statusCode ==
                                                "0"
                                              }
                                            />
                                            {daysData["Sun"].date}

                                            {daysData["Sun"].status && (
                                              <div class="tooltip-box">
                                                {daysData["Sun"].status}{" "}
                                              </div>
                                            )}
                                          </div>
                                        )}
                                      </td>

                                      <td style={{ position: "relative", left: "20px" }}>
                                        {daysData["Mon"] && (
                                          <div
                                            className={`monthly_date color-gray mt-1  ${daysData["Mon"].statusCode == 1
                                              ? "Present"
                                              : daysData["Mon"].statusCode ==
                                                2
                                                ? "Absent"
                                                : daysData["Mon"].statusCode ==
                                                  3
                                                  ? "halfDay"
                                                  : daysData["Mon"].statusCode ==
                                                    4
                                                    ? "weekOff"
                                                    : daysData["Mon"].statusCode ==
                                                      5
                                                      ? "Holiday"
                                                      : daysData["Mon"].statusCode ==
                                                        6
                                                        ? "paidLeave"
                                                        : daysData["Mon"].statusCode ==
                                                          7
                                                          ? "weekOff"
                                                          : daysData["Mon"].statusCode ==
                                                            8
                                                            ? "halfDay"
                                                            : daysData["Mon"].statusCode ==
                                                              9
                                                              ? "Present"
                                                              : null
                                              }`}
                                          >
                                            <input
                                              type="checkbox"
                                              value={
                                                daysData["Mon"]
                                                  .fullDateWithMonth
                                              }
                                              id={`mon${idx}`}
                                              onChange={(e) => addDates(e, `mon${idx}`)}
                                              className="unchecked-checkbox"
                                              // checked={
                                              //   selectedValues.includes(
                                              //     daysData["Mon"].fullDateWithMonth
                                              //   ) || (daysData["Mon"].statusCode != "0" && daysData["Mon"].statusCode != "")
                                              // }
                                              disabled={
                                                daysData["Mon"].statusCode ==
                                                "0"
                                              }
                                            />
                                            {daysData["Mon"].date}
                                            {daysData["Mon"].status && (
                                              <div class="tooltip-box">
                                                {daysData["Mon"].status}{" "}
                                              </div>
                                            )}
                                          </div>
                                        )}
                                      </td>

                                      <td style={{ position: "relative", left: "20px" }}>
                                        {daysData["Tue"] && (
                                          <div
                                            className={`monthly_date color-gray mt-1  ${daysData["Tue"].statusCode == 1
                                              ? "Present"
                                              : daysData["Tue"].statusCode ==
                                                2
                                                ? "Absent"
                                                : daysData["Tue"].statusCode ==
                                                  3
                                                  ? "halfDay"
                                                  : daysData["Tue"].statusCode ==
                                                    4
                                                    ? "weekOff"
                                                    : daysData["Tue"].statusCode ==
                                                      5
                                                      ? "Holiday"
                                                      : daysData["Tue"].statusCode ==
                                                        6
                                                        ? "paidLeave"
                                                        : daysData["Tue"].statusCode ==
                                                          7
                                                          ? "weekOff"
                                                          : daysData["Tue"].statusCode ==
                                                            8
                                                            ? "halfDay"
                                                            : daysData["Tue"].statusCode ==
                                                              9
                                                              ? "Present"
                                                              : null
                                              }`}
                                          >
                                            <input
                                              type="checkbox"
                                              value={
                                                daysData["Tue"]
                                                  .fullDateWithMonth
                                              }
                                              id={`tue${idx}`}
                                              onChange={(e) => addDates(e, `tue${idx}`)}
                                              className="unchecked-checkbox"
                                              // checked={
                                              //   selectedValues.includes(
                                              //     daysData["Tue"].fullDateWithMonth
                                              //   ) || (daysData["Tue"].statusCode != "0" && daysData["Tue"].statusCode != "")
                                              // }
                                              disabled={
                                                daysData["Tue"].statusCode ==
                                                "0"
                                              }
                                            />
                                            {daysData["Tue"].date}
                                            {daysData["Tue"].status && (
                                              <div class="tooltip-box">
                                                {daysData["Tue"].status}{" "}
                                              </div>
                                            )}
                                          </div>
                                        )}
                                      </td>

                                      <td style={{ position: "relative", left: "20px" }}>
                                        {daysData["Wed"] && (
                                          <div
                                            className={`monthly_date color-gray mt-1  ${daysData["Wed"].statusCode == 1
                                              ? "Present"
                                              : daysData["Wed"].statusCode ==
                                                2
                                                ? "Absent"
                                                : daysData["Wed"].statusCode ==
                                                  3
                                                  ? "halfDay"
                                                  : daysData["Wed"].statusCode ==
                                                    4
                                                    ? "weekOff"
                                                    : daysData["Wed"].statusCode ==
                                                      5
                                                      ? "Holiday"
                                                      : daysData["Wed"].statusCode ==
                                                        6
                                                        ? "paidLeave"
                                                        : daysData["Wed"].statusCode ==
                                                          7
                                                          ? "weekOff"
                                                          : daysData["Wed"].statusCode ==
                                                            8
                                                            ? "halfDay"
                                                            : daysData["Wed"].statusCode ==
                                                              9
                                                              ? "Present"
                                                              : null
                                              }`}
                                          >
                                            <input
                                              type="checkbox"
                                              value={
                                                daysData["Wed"]
                                                  .fullDateWithMonth
                                              }
                                              id={`wed${idx}`}
                                              onChange={(e) => addDates(e, `wed${idx}`)}
                                              className="unchecked-checkbox"
                                              // checked={
                                              //   selectedValues.includes(
                                              //     daysData["Wed"].fullDateWithMonth
                                              //   ) || (daysData["Wed"].statusCode != "0" && daysData["Wed"].statusCode != "")
                                              // }
                                              disabled={
                                                daysData["Wed"].statusCode ==
                                                "0"
                                              }
                                            />
                                            {daysData["Wed"].date}
                                            {daysData["Wed"].status && (
                                              <div class="tooltip-box">
                                                {daysData["Wed"].status}{" "}
                                              </div>
                                            )}
                                          </div>
                                        )}
                                      </td>

                                      <td style={{ position: "relative", left: "10px" }}>
                                        {daysData["Thu"] && (
                                          <div
                                            className={`monthly_date color-gray mt-1  ${daysData["Thu"].statusCode == 1
                                              ? "Present"
                                              : daysData["Thu"].statusCode ==
                                                2
                                                ? "Absent"
                                                : daysData["Thu"].statusCode ==
                                                  3
                                                  ? "halfDay"
                                                  : daysData["Thu"].statusCode ==
                                                    4
                                                    ? "weekOff"
                                                    : daysData["Thu"].statusCode ==
                                                      5
                                                      ? "Holiday"
                                                      : daysData["Thu"].statusCode ==
                                                        6
                                                        ? "paidLeave"
                                                        : daysData["Thu"].statusCode ==
                                                          7
                                                          ? "weekOff"
                                                          : daysData["Thu"].statusCode ==
                                                            8
                                                            ? "halfDay"
                                                            : daysData["Thu"].statusCode ==
                                                              9
                                                              ? "Present"
                                                              : null
                                              }`}
                                          >
                                            <input
                                              type="checkbox"
                                              value={
                                                daysData["Thu"]
                                                  .fullDateWithMonth
                                              }
                                              id={`thu${idx}`}
                                              onChange={(e) => addDates(e, `thu${idx}`)}
                                              className="unchecked-checkbox"
                                              // checked={
                                              //   selectedValues.includes(
                                              //     daysData["Thu"].fullDateWithMonth
                                              //   ) || (daysData["Thu"].statusCode != "0" && daysData["Thu"].statusCode != "")
                                              // }
                                              disabled={
                                                daysData["Thu"].statusCode ==
                                                "0"
                                              }
                                            />
                                            {daysData["Thu"].date}
                                            {daysData["Thu"].status && (
                                              <div class="tooltip-box">
                                                {daysData["Thu"].status}{" "}
                                              </div>
                                            )}
                                          </div>
                                        )}
                                      </td>

                                      <td>
                                        {daysData["Fri"] && (
                                          <div
                                            className={`monthly_date color-gray mt-1  ${daysData["Fri"].statusCode == 1
                                              ? "Present"
                                              : daysData["Fri"].statusCode ==
                                                2
                                                ? "Absent"
                                                : daysData["Fri"].statusCode ==
                                                  3
                                                  ? "halfDay"
                                                  : daysData["Fri"].statusCode ==
                                                    4
                                                    ? "weekOff"
                                                    : daysData["Fri"].statusCode ==
                                                      5
                                                      ? "Holiday"
                                                      : daysData["Fri"].statusCode ==
                                                        6
                                                        ? "paidLeave"
                                                        : daysData["Fri"].statusCode ==
                                                          7
                                                          ? "weekOff"
                                                          : daysData["Fri"].statusCode ==
                                                            8
                                                            ? "halfDay"
                                                            : daysData["Fri"].statusCode ==
                                                              9
                                                              ? "Present"
                                                              : null
                                              }`}
                                          >
                                            <input
                                              type="checkbox"
                                              value={
                                                daysData["Fri"]
                                                  .fullDateWithMonth
                                              }
                                              id={`fri${idx}`}
                                              onChange={(e) => addDates(e, `fri${idx}`)}
                                              className="unchecked-checkbox"
                                              // checked={
                                              //   selectedValues.includes(
                                              //     daysData["Fri"].fullDateWithMonth
                                              //   ) || (daysData["Fri"].statusCode != "0" && daysData["Fri"].statusCode != "")
                                              // }
                                              disabled={
                                                daysData["Fri"].statusCode ==
                                                "0"
                                              }
                                            />
                                            {daysData["Fri"].date}
                                            {daysData["Fri"].status && (
                                              <div class="tooltip-box">
                                                {daysData["Fri"].status}{" "}
                                              </div>
                                            )}
                                          </div>
                                        )}
                                      </td>

                                      <td>
                                        {daysData["Sat"] && (
                                          <div
                                            className={`monthly_date color-gray mt-1  ${daysData["Sat"].statusCode == 1
                                              ? "Present"
                                              : daysData["Sat"].statusCode ==
                                                2
                                                ? "Absent"
                                                : daysData["Sat"].statusCode ==
                                                  3
                                                  ? "halfDay"
                                                  : daysData["Sat"].statusCode ==
                                                    4
                                                    ? "weekOff"
                                                    : daysData["Sat"].statusCode ==
                                                      5
                                                      ? "Holiday"
                                                      : daysData["Sat"].statusCode ==
                                                        6
                                                        ? "paidLeave"
                                                        : daysData["Sat"].statusCode ==
                                                          7
                                                          ? "weekOff"
                                                          : daysData["Sat"].statusCode ==
                                                            8
                                                            ? "halfDay"
                                                            : daysData["Sat"].statusCode ==
                                                              9
                                                              ? "Present"
                                                              : null
                                              }`}
                                          >
                                            <input
                                              type="checkbox"
                                              value={
                                                daysData["Sat"]
                                                  .fullDateWithMonth
                                              }
                                              id={`sat${idx}`}
                                              onChange={(e) => addDates(e, `sat${idx}`)}
                                              className="unchecked-checkbox"
                                              // checked={
                                              //   selectedValues.includes(
                                              //     daysData["Sat"].fullDateWithMonth
                                              //   ) || (daysData["Sat"].statusCode != "0" && daysData["Sat"].statusCode != "")
                                              // }
                                              disabled={
                                                daysData["Sat"].statusCode ==
                                                "0"
                                              }
                                            />
                                            {daysData["Sat"].date}
                                            {daysData["Sat"].status && (
                                              <div class="tooltip-box">
                                                {daysData["Sat"].status}{" "}
                                              </div>
                                            )}
                                          </div>
                                        )}
                                      </td>
                                    </tr>
                                  );
                                })}
                              </table>

                            </div>
                          </div>
                        </div>
                      ) : (
                        <h3
                          style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            marginTop: "50px",
                            marginBottom: "50px",
                          }}
                          className="color-white"
                        >
                          No data found with given date
                        </h3>
                      )}
                    </div>
                  </>
                }
              />
            </Col>

            <Col
              sm="2"
              className="selected-dates"
              style={{
                position: "fixed",
                right: 0,
                top: "60px",
                borderLeft: "1px solid lightgray",
                height: "calc(100vh - 140px)",
                overflow: "auto",
                zIndex: "1"
              }}
            >
              {selectedValues.length > 0 ? (
                <>
                  <h4
                    className="mb-3 color-white"
                    style={{
                      // borderBottom: "1px solid lightgray",
                      padding: "10px 0",
                      // borderLeft: "1px solid lightgray",
                    }}
                  >
                    Selected Date
                  </h4>
                  <ul className="ul">
                    {selectedValues
                      .sort((a, b) => new Date(a) - new Date(b))
                      .map((date, index) => (
                        <li key={index} className="color-gray">
                          {date}
                        </li> // ✅ JSX element
                      ))}
                  </ul>

                  <div
                    style={{
                      position: "fixed",
                      bottom: "0px",
                      right: "0",
                      width: "230px",
                      height: "50px",
                      padding: "5px",
                      borderTop: "1px solid lightgray",
                      zIndex: "1",
                    }}
                  >
                    <ButtonCom
                      type={"button"}
                      class_name={"universal-btn border-radius-8px"}
                      text="Set Attendance"
                      url_or_onclick={setAttendance}
                      icon={null}
                      width="100%"
                    />
                  </div>
                </>
              ) : (
                <div className="mt-3">
                  <h4 className="color-white">Select Dates</h4>
                  <span className="color-white">To assign roster</span>
                </div>
              )}
            </Col>


          </Row>
        </div>

        <div
          style={{
            position: "fixed",
            zIndex: "999999",
            top: 0,
            paddingBottom: 0,

          }}
          className={
            showAttendanceType ? "date-hamberger active" : "date-hamberger"
          }
        >
          <div
            className="date-hamberger-header"
            style={{
              display: "flex",
              alignItem: "center",
              justifyContent: "space-between",
              fontSize: "14px",
            }}
          >
            <div className="color-white">
              <RxCross2
                className="icon color-white border-gray"
                style={{ fontSize: "15px", marginTop: "2px", color: "#fff" }}
                onClick={() => setShowAttendanceType(false)}
              />
              &nbsp;&nbsp; Edit Attendance
              {/* <span style={{ marginLeft: "10px" }}>{staffName}</span> */}
            </div>
            <span>{getCapitalizeWord(attendanceType.staffName)}</span>
          </div>
          <div className="date-hamberger-body">
            <h5 className="mt-2">
              {currentDate && getDateWithMonthName(currentDate)}
            </h5>

            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                justifyContent: "flex-start",
                gap: "10px",
                marginTop: "20px",
              }}
            >
              <button
                onClick={() => editAttendance("1")}
                style={{
                  backgroundColor: editAttValue === "1" ? "#2ecc71" : "#0c0a17",
                  border: `1px solid #2ecc71`,
                  color: `${editAttValue === "1" ? "#fff" : "#2ecc71"}`,
                  borderRadius: "5px",
                  padding: "5px",
                  cursor: "pointer",
                  width: "93px",
                  textAlign: "center",
                }}
              >
                Present
              </button>
              <button
                onClick={() => editAttendance("2")}
                style={{
                  backgroundColor: editAttValue === "2" ? "#e74c3c" : "#0c0a17",
                  border: `1px solid #e74c3c`,
                  color: `${editAttValue === "2" ? "#fff" : "#e74c3c"}`,
                  borderRadius: "5px",
                  padding: "5px",
                  cursor: "pointer",
                  width: "93px",
                  textAlign: "center",
                }}
              >
                Absent
              </button>
              <button
                onClick={() => editAttendance("3")}
                style={{
                  backgroundColor: editAttValue === "3" ? "#f4d03f" : "#0c0a17",
                  border: `1px solid #f4d03f`,
                  color: `${editAttValue === "3" ? "#fff" : "#f4d03f"}`,
                  borderRadius: "5px",
                  padding: "5px",
                  cursor: "pointer",
                  width: "93px",
                  textAlign: "center",
                }}
              >
                HalfDay
              </button>
              <button
                onClick={() => editAttendance("4")}
                style={{
                  backgroundColor: editAttValue === "4" ? "#99a3a4" : "#0c0a17",
                  border: `1px solid #99a3a4`,
                  color: `${editAttValue === "4" ? "#fff" : "#99a3a4"}`,
                  borderRadius: "5px",
                  padding: "5px",
                  cursor: "pointer",
                  width: "93px",
                  textAlign: "center",
                }}
              >
                Weekoff
              </button>
              <button
                onClick={() => editAttendance("5")}
                style={{
                  backgroundColor: editAttValue === "5" ? "#019eff" : "#0c0a17",
                  border: `1px solid #019eff`,
                  color: `${editAttValue === "5" ? "#fff" : "#019eff"}`,
                  borderRadius: "5px",
                  padding: "5px",
                  cursor: "pointer",
                  width: "93px",
                  textAlign: "center",
                }}
              >
                Holiday
              </button>
            </div>
          </div>

          <div style={{ position: "absolute", bottom: "10px" }}>
            <ButtonCom
              type={"button"}
              class_name={"universal-btn border-radius-8px"}
              text="Update Status"
              url_or_onclick={() => saveAttendance()}
              icon={null}
              width="300px"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default MonthlyAttendance;
