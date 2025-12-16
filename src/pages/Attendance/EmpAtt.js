import React, { useEffect, useState } from "react";
import { IoIosArrowRoundBack } from "react-icons/io";
import { useNavigate, useLocation } from "react-router-dom";
import Avatar from "../../assets/Images/user-avatar.jpg";
import { Col, Form, Row } from "react-bootstrap";
import ButtonCom from "../../components/button/button";
import { getDaysInMonth } from "../../services/commonServices";

const EmployeeAttendance = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const goBack = () => {
    navigate(
      location.pathname === "/daily-attendance/employee-attendance"
        ? "/daily-attendance"
        : "/live-attendance"
    );
  };

  const [dates, setDates] = useState([]);
  const [weeks, setWeeks] = useState([]);

  useEffect(() => {
    const days = getDaysInMonth(2025, 1);
    setDates(days);

    const groupedWeeks = Array.from(
      { length: Math.ceil(days.length / 7) },
      (_, i) => days.slice(i * 7, (i + 1) * 7)
    );
    setWeeks(groupedWeeks);
  }, []);

  const checkContent = (day) => {
    const dayOrder = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const maxIndex = dayOrder.indexOf(day) + 1;

    const relevantDates =
      weeks[0]
        ?.filter((d) => dayOrder.indexOf(d.day) < maxIndex)
        .map((d) => d.date) || [];
    return relevantDates.includes(1) ? "start" : "end";
  };
  const months = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];

  return (
    <div className="body-container">
      <div className="page-top-bar">
        <h1 onClick={goBack} style={{ cursor: "pointer" }}>
          <IoIosArrowRoundBack className="icon" /> Employee Attendance
        </h1>
      </div>

      <div className="page-body">
        <div className="body-header">
          <div className="left-header">
            <img src={Avatar} alt="user-details" />
            <span>User Name</span>
          </div>
          <div className="right-header">
            <Form>
              <Row>
                <Col sm="6">
                  <Form.Group>
                    <Form.Select>
                      {months.map((month, index) => (
                        <option key={index} value={index + 1}>
                          {month}
                        </option>
                      ))}
                    </Form.Select>
                  </Form.Group>
                </Col>
                <Col sm="6">
                  <Form.Group>
                    <Form.Select>
                      {[2024, 2025].map((year) => (
                        <option key={year} value={year}>
                          {year}
                        </option>
                      ))}
                    </Form.Select>
                  </Form.Group>
                </Col>
              </Row>
            </Form>

            <ButtonCom
              type="button"
              class_name="p_btn"
              text="Download Report"
              url_or_onclick={() => {}}
              icon={null}
            />
            <ButtonCom
              type="button"
              class_name="p_btn"
              text="Mark All Absent as Present"
              url_or_onclick={() => {}}
              icon={null}
            />
          </div>
        </div>

        <div
          className="body-subheader mt-4 pb-4"
          style={{ borderBottom: "1px solid lightgray" }}
        >
          {[
            { label: "Present", value: 21 },
            { label: "Absent", value: 4 },
            { label: "Half Day", value: 1 },
            { label: "Paid Leave", value: 1.5 },
            { label: "Week Off", value: 3 },
          ].map((stat, index) => (
            <div
              key={index}
              className={`flex-column ${stat.label
                .toLowerCase()
                .replace(" ", "-")}`}
            >
              <span>{stat.label}</span>
              <span>{stat.value}</span>
            </div>
          ))}
        </div>

        <div className="body-content mt-4">
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
            <div key={day} className="day-container">
              <div
                className="day-names"
                style={{ position: "relative", top: "1px" }}
              >
                {day}
              </div>
              <div
                className="day-inner-container"
                style={{ justifyContent: checkContent(day) }}
              >
                {dates?.filter((d) => d.day === day)
                  .map((d, i) => (
                    <div key={i} className="date mt-1">
                      {d.date}
                    </div>
                  ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default EmployeeAttendance;
