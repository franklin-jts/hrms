import "./AttendanceDetails.css";
import { useState, useEffect, useRef, useCallback } from "react";

// component ----------------------------
import Calendar from "../../../components/Calendar";
import CheckInOut from "./CheckInOut";

import { CiUser } from "react-icons/ci";

import Widgets from "../../../components/Widgets";
import WidgetsIcon from "../../../components/Widgets/icon";
import InfoCard from "../../../components/InfoCard";
import WidgetsButton from "../../../components/Widgets/button";
import { Col, Row } from "react-bootstrap";
import { FiPlus } from "react-icons/fi";
import { HasPermission } from "../../../services/hasPermission";
import { useNavigate } from "react-router-dom";

import { getAttendanceModulePath } from "../../../services/config";
import { getAttendModule, initAttModule } from "../../../redux/slices/moreSettings";
import { useDispatch, useSelector } from "react-redux";

const AttendanceDetails = ({ user, userDetails, commonState }) => {
  const navigate = useNavigate()
  const dispatch = useDispatch()

  const attendanceStore = useSelector((state) => state.moreSettings)

  const [moduleList, setModuleList] = useState([]);
  const [totalDays, setTotalDays] = useState("")
  const [presentDays, setPresentDays] = useState("")
  const [absentDays, setAbsentDays] = useState("")
  const [halfDays, setHalfDays] = useState("")
  const [averageWorkHrs, setAverageWorkHrs] = useState("")

  useEffect(() => {
    dispatch(getAttendModule(`${getAttendanceModulePath}${user.user_id}`));
  }, [])

  useEffect(() => {
    if (attendanceStore.mSetGetAttModSuccess) {
      setModuleList(attendanceStore.mSetGetAttModData);
      dispatch(initAttModule());
    }
  }, [attendanceStore])

  const handleState = (data) => {
    setTotalDays(data.length)
    const presentArr = data.filter((item) => item.statusCode == "1")
    setPresentDays(presentArr.length)

    const absentArr = data.filter((item) => item.statusCode == "2")
    setAbsentDays(absentArr.length)
  };

  const handleAttendaceSet = () => {
    localStorage.setItem("emp-redirect", window.location.pathname)
    navigate("/attendance-setting")
  }

  return (
    <div style={{ padding: "0 10px" }}>
      <Row>
        <Col sm="12 mb-3">
          <div className="info-card-wrapper">
            <InfoCard title={"Total Days"} value={`${totalDays} Days`} />
            <InfoCard title={"Present Days"} value={`${presentDays} Days`} />
            <InfoCard title={"Absent Days"} value={`${absentDays} Days`} />
            <InfoCard title={"Half Days"} value={"1 Days"} />
            <InfoCard title={"Average Work Hours"} value={"8h 30m"} />
          </div>
        </Col>

        <Col sm={12} className="mb-3">
          <Widgets
            icon={<WidgetsIcon icon={<CiUser />} title="Attendance Details" />}
            // button={
            //   <WidgetsButton
            //     type="button"
            //     text="Add Attendance"
            //     icon={<FiPlus className="btn-icon" />}
            //     onClick={handleAttendaceSet}
            //   />}
            body={
              <Row className="mt-3">
                <Calendar
                  userId={user.user_id}
                  staffId={userDetails[0].staffId}
                  handleState={handleState}
                />
              </Row>
            }
          />
        </Col>
      </Row>
    </div>
  );
};

export default AttendanceDetails;
