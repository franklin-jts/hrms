import "./calendar.css";
import React, { useEffect, useState, useCallback } from "react";
import Calendar from "react-calendar";
import "react-calendar/dist/Calendar.css";
import { useDispatch, useSelector } from "react-redux";
import { Col } from "react-bootstrap";
import CheckInOut from "../../pages/EmployeeManagement/AttendanceDetails/CheckInOut";
import { employeeIndividualAttendancePath } from "../../services/config";
import { commonSaveData, initCommonState } from "../../redux/slices/commonSlice";

const AttendanceCalendar = ({ userId, staffId, handleState }) => {
  const dispatch = useDispatch();
  const { commonData, commonSuccess } = useSelector((state) => state.common);

  const [value, setValue] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [attendanceData, setAttendanceData] = useState([]);
  const [attendanceDetail, setAttendanceDetail] = useState(null);

  // 🔥 Format date helper
  const formatDate = (date) =>
    `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

  // 🔥 Fetch attendance data for a month
  const fetchAttendanceData = useCallback((date) => {
    const monthStartDate = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-01`;
    const data = {
      path: employeeIndividualAttendancePath,
      data: { selectedDate: monthStartDate, staffId, userId },
    };
    dispatch(commonSaveData(data));
  }, [dispatch, staffId, userId]);

  // 🔥 On load (current month data)
  useEffect(() => {
    fetchAttendanceData(new Date());
  }, [fetchAttendanceData]);

  // 🔥 Handle data when fetched
  useEffect(() => {
    if (commonSuccess && commonData?.allDates) {
      setAttendanceData(commonData.allDates);
      handleState(commonData.allDates);

      // Check if selectedDate detail present
      const selectedDateStr = formatDate(selectedDate);
      const detail = commonData.allDates.find(item => item.dates === selectedDateStr) || null;
      setAttendanceDetail(detail);

      dispatch(initCommonState());
    }
  }, [commonSuccess, commonData, selectedDate, handleState, dispatch]);

  // 🔥 Highlight tile
  // const tileClassName = ({ date, view }) => {
  //   if (view !== "month") return null;

  //   const dateStr = formatDate(date);
  //   const match = attendanceData.find(item => item.dates === dateStr);

  //   if (date.getMonth() === selectedDate.getMonth()) {
  //     return match ? `dot-${match.status} highlight-current-month` : "highlight-current-month";
  //   }
  //   return "highlight-other-month";
  // };

    const tileClassName = ({ date, view }) => {
    if (view === "month") {
      const isSameMonth =
        date.getMonth() + 1 === value.getMonth() + 1 &&
        date.getFullYear() === value.getFullYear();

      // local date string banana, UTC ki jagah
      const dateStr = `${date.getFullYear()}-${String(
        date.getMonth() + 1
      ).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

      const match = attendanceData.find((item) => item.dates === dateStr);

      if (isSameMonth) {
        return match
          ? `dot-${match?.status} highlight-current-month`
          : "highlight-current-month";
      } else {
        return "highlight-other-month";
      }
    }
    return null;
  };


  // 🔥 Handle date click
  const handleDateSelection = (date) => {
    setValue(date);
    setSelectedDate(date);
    const dateStr = formatDate(date);
    const detail = attendanceData.find(item => item.dates === dateStr) || null;
    setAttendanceDetail(detail);
  };

  // 🔥 When month changes
  const handleMonthChange = ({ activeStartDate }) => {
    setValue(activeStartDate);
    fetchAttendanceData(activeStartDate);
  };

  return (
    <>
      <Col sm="6">
        <div className="calendar-wrapper">
          <Calendar
            onChange={handleDateSelection}
            onActiveStartDateChange={handleMonthChange}
            value={value}
            tileClassName={tileClassName}
            calendarType="gregory"
          />
          <div className="legend">
            <div className="legend-in"><span className="dot present"></span> Present</div>
            <div className="legend-in"><span className="dot absent"></span> Absent</div>
            <div className="legend-in"><span className="dot halfday"></span> Half Day</div>
            <div className="legend-in"><span className="dot double"></span> Double Present</div>
            <div className="legend-in"><span className="dot holiday"></span> Holiday</div>
          </div>
        </div>
      </Col>

      <Col sm="6">
        <CheckInOut attendanceDetail={attendanceDetail} />
      </Col>
    </>
  );
};

export default AttendanceCalendar;