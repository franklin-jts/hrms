import { useTheme } from "../../themeContext";
import "./SettingBody.css";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import Avatar from "@mui/material/Avatar";
import { TbSettingsPlus } from "react-icons/tb";
import SummarizeOutlinedIcon from "@mui/icons-material/SummarizeOutlined";
import PeopleAltOutlinedIcon from "@mui/icons-material/PeopleAltOutlined";
import Switch from "@mui/material/Switch";
import AvTimerOutlinedIcon from "@mui/icons-material/AvTimerOutlined";
import CoffeeOutlinedIcon from "@mui/icons-material/CoffeeOutlined";
import CalendarMonthOutlinedIcon from "@mui/icons-material/CalendarMonthOutlined";
import FileCopyOutlinedIcon from "@mui/icons-material/FileCopyOutlined";
import NotificationsOutlinedIcon from "@mui/icons-material/NotificationsOutlined";
import { PiBuildingOfficeFill } from "react-icons/pi";
import { MdOutlineCastForEducation } from "react-icons/md";
import { TbReceiptRupee } from "react-icons/tb";
import { FaUserSecret } from "react-icons/fa";
import { LuLogOut } from "react-icons/lu";
import { BiSolidUserPin } from "react-icons/bi";
import { VscFeedback } from "react-icons/vsc";
import { HiOutlineLocationMarker } from "react-icons/hi";
import { RiUserShared2Line } from "react-icons/ri";
import { MdLightMode } from 'react-icons/md';
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogContentText from "@mui/material/DialogContentText";
import DialogTitle from "@mui/material/DialogTitle";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { commonGetData } from "../../redux/slices/commonSlice";
import { useEffect, useCallback, useState } from "react";
import { Col, Row } from "react-bootstrap";
import { dropdownFunc } from "../../services/commonServices";
import { getCalendarMonthListPath } from "../../services/config";
import Widgets from "../../components/Widgets";
import SettingCards from "../../components/card/SettingCards";

import { HasPermission } from "../../services/hasPermission";


const SettingBody = () => {
 
  const user = localStorage.getItem("user_data")
    ? JSON.parse(localStorage.getItem("user_data"))
    : [];
  const [accessModules, setAccessModules] = useState([]);
  useEffect(() => {
    const splitArray = user.accessModules.split(",");
    setAccessModules(splitArray);
  }, []);
  return (
    <div className="SettingBody">
      <div className="SettingBody-card color-white">
        <Row>
          <Col sm="6" className="mb-3">
            <Row>
              <Col sm="12" className="mb-3">
                <CompanyDetails />
              </Col>
              <Col sm="12" className="mb-3">
                <MyTeam />
              </Col>
            </Row>
          </Col>
          {/* -------------------------- */}
          <Col sm="6" className="mb-3">
            <Row>
              <Col sm="12" className="mb-3">
                {(accessModules.includes("17") ||
                  accessModules.includes("18") ||
                  accessModules.includes("19") ||
                  accessModules.includes("20") ||
                  accessModules.includes("21")) && <AttendanceSettings />}
              </Col>

              <Col sm="12" className="mb-3">
                <AlertNotifications />
              </Col>
              <Col sm="12" className="mb-3">
                <OtherSettings />
              </Col>
            </Row>
          </Col>
        </Row>

        {/* <PayrollSetting /> */}
      </div>
    </div>
  );
};

const CompanyDetails = () => {
  const user = localStorage.getItem("user_data")
    ? JSON.parse(localStorage.getItem("user_data"))
    : [];
  const [accessModules, setAccessModules] = useState([]);
  useEffect(() => {
    const splitArray = user.accessModules.split(",");
    setAccessModules(splitArray);
  }, []);

  return (
    <Widgets
      body={
        <>
          <h3 className="color-white mb-3">Company Details</h3>
          <SettingCards
            icon={<Avatar alt="Remy Sharp" src={user.company_logo ? user.company_logo : "/static/images/avatar/1.jpg"} />}
            title={user.company_name}
            subtitle={"Edit Company Details"}
            button={
              <Link to={"/company-details"}>
                <ArrowForwardIcon className="btn-arrow" />
              </Link>
            }
          />
          {/* ---------------------------- */}
          {accessModules.includes("10") && (
            <SettingCards
              icon={<HiOutlineLocationMarker sx={{ scale: 1.1 }} />}
              title={"My Branches"}
              subtitle={"Add or remove branches"}
              button={
                <Link to={"/company_branches"}>
                  <ArrowForwardIcon className="btn-arrow" />
                </Link>
              }
            />
          )}
          {/* ---------------------------- */}
          {accessModules.includes("11") && (
            <SettingCards
              icon={<PiBuildingOfficeFill sx={{ scale: 1.1 }} />}
              title={"My Departments"}
              subtitle={"Add or remove Departments"}
              button={
                <Link to={"/company-departments"}>
                  <ArrowForwardIcon className="btn-arrow" />
                </Link>
              }
            />
          )}

          {/* ---------------------------- */}
          {accessModules.includes("12") && (
            <SettingCards
              icon={<MdOutlineCastForEducation sx={{ scale: 1.1 }} />}
              title={"My Designation"}
              subtitle={"Add or remove Designation"}
              button={
                <Link to={"/company-designation"}>
                  <ArrowForwardIcon className="btn-arrow" />
                </Link>
              }
            />
          )}

          {/* ---------------------------- */}
          {/* {accessModules.includes("13") && (
            <SettingCards
              icon={<FaUserSecret sx={{ scale: 1.1 }} />}
              title={"My Roles"}
              subtitle={"Add or remove Roles"}
              button={
                <Link to={"/company-roles"}>
                  <ArrowForwardIcon className="btn-Roles" />
                </Link>
              }
            />
          )} */}
          {/* ---------------------------- */}
          {accessModules.includes("14") && (
            <SettingCards
              icon={<BiSolidUserPin sx={{ scale: 1.1 }} />}
              title={"My Employee Id"}
              subtitle={"Add or remove Employee Id"}
              button={
                <Link to={"/my-employee-id"}>
                  <ArrowForwardIcon className="btn-Roles" />
                </Link>
              }
            />
          )}
          {/* ---------------------------- */}
          {/* {accessModules.includes("14") && (
            <SettingCards
              icon={<SummarizeOutlinedIcon sx={{ scale: 1.1 }} />}
              title={"My Company Reports"}
              subtitle={" Generate Different types of report for whole Company"}
              button={
                <Link to={"/company-reports"}>
                  <ArrowForwardIcon className="btn-Roles" />
                </Link>
              }
            />
          )} */}
        </>
      }
    />
  );
};

const MyTeam = () => {
  const user = localStorage.getItem("user_data")
    ? JSON.parse(localStorage.getItem("user_data"))
    : [];
  const [accessModules, setAccessModules] = useState([]);
  useEffect(() => {
    const splitArray = user.accessModules.split(",");
    setAccessModules(splitArray);
  }, []);

  return (
    <Widgets
      body={
        <>
          <h3 className="color-white mb-3">My Team</h3>
          {/* {accessModules.includes("15") && (
            <SettingCards
              icon={<PeopleAltOutlinedIcon sx={{ scale: 1.1 }} />}
              title={"Admins"}
              subtitle={"Add more Admins to your company"}
              button={
                <Link to={"/myteam-admins"}>
                  <ArrowForwardIcon className="btn-arrow" />
                </Link>
              }
            />
          )} */}
          {/* ---------------------------- */}
          {/* {accessModules.includes("16") && (
            <SettingCards
              icon={<PeopleAltOutlinedIcon sx={{ scale: 1.1 }} />}
              title={"Employees & Managers"}
              subtitle={"Managers your staff"}
              button={
                <Link to={"/employee-manager"}>
                  <ArrowForwardIcon className="btn-arrow" />
                </Link>
              }
            />
          )} */}
          {/* ---------------------------- */}

          <SettingCards
            icon={<SummarizeOutlinedIcon sx={{ scale: 1.1 }} />}
            title={"Custom Fields"}
            subtitle={"Create Custom staff information fields"}
            button={null}
          />
          {/* ---------------------------- */}

          <SettingCards
            icon={<PeopleAltOutlinedIcon sx={{ scale: 1.1 }} />}
            title={"Today Check In List"}
            subtitle={"Current Date Employee Info"}
            button={
              <Link to={"/current-date-employee-info"}>
                <ArrowForwardIcon className="btn-arrow" />
              </Link>
            }
          />
          {/* ---------------------------- */}
        </>
      }
    />
  );
};

const AttendanceSettings = () => {
  const user = localStorage.getItem("user_data")
    ? JSON.parse(localStorage.getItem("user_data"))
    : [];
  const [accessModules, setAccessModules] = useState([]);
  useEffect(() => {
    const splitArray = user.accessModules.split(",");
    setAccessModules(splitArray);
  }, []);

  return (
    <Widgets
      body={
        <>
          <h3 className="color-white mb-3">Attendance Settings</h3>
          {accessModules.includes("17") && (
            <SettingCards
              icon={<AvTimerOutlinedIcon sx={{ scale: 1.1 }} />}
              title={"Shifts"}
              subtitle={"Add or remove company shifts"}
              button={
                <Link to={"/attendance-settings-shifts"}>
                  <ArrowForwardIcon className="btn-arrow" />
                </Link>
              }
            />
          )}
          {/* ---------------------------- */}
          {accessModules.includes("18") && (
            <SettingCards
              icon={<CoffeeOutlinedIcon sx={{ scale: 1.1 }} />}
              title={"Breaks"}
              subtitle={"Add or remove company Breaks"}
              button={
                <Link to={"/breaks"}>
                  <ArrowForwardIcon className="btn-arrow" />
                </Link>
              }
            />
          )}
          {/* ---------------------------- */}
          {accessModules.includes("19") && (
            <SettingCards
              icon={<CalendarMonthOutlinedIcon sx={{ scale: 1.1 }} />}
              title={"Holiday List"}
              subtitle={"Add remove public holiday for your company"}
              button={
                <Link to={"/holiday-module"}>
                  <ArrowForwardIcon className="btn-arrow" />
                </Link>
              }
            />
          )}
          {/* ---------------------------- */}
          {accessModules.includes("20") && (
            <SettingCards
              icon={<CalendarMonthOutlinedIcon sx={{ scale: 1.1 }} />}
              title={"Leave Settings"}
              subtitle={"Create custom company leaves"}
              button={
                <Link to={"/leave-module"}>
                  <ArrowForwardIcon className="btn-arrow" />
                </Link>
              }
            />
          )}
          {/* ---------------------------- */}
          {accessModules.includes("21") && (
            <SettingCards
              icon={
                <TbSettingsPlus
                  style={{ width: "25px", height: "25px" }}
                  sx={{ scale: 1 }}
                />
              }
              title={"Attendance Settings"}
              subtitle={"Create custom company Attendance"}
              button={
                <Link to={"/attendance-setting"}>
                  <ArrowForwardIcon className="btn-arrow" />
                </Link>
              }
            />
          )}
          {/* ---------------------------- */}
          {/* {accessModules.includes("21") && (
            <SettingCards
              icon={
                <TbReceiptRupee
                  style={{ width: "25px", height: "25px" }}
                  sx={{ scale: 1 }}
                />
              }
              title={"TDS Settings"}
              subtitle={"Create custom company Attendance"}
              button={
                <Link to={"/tds-setting"}>
                  <ArrowForwardIcon className="btn-arrow" />
                </Link>
              }
            />
          )} */}
        </>
      }
    />
  );
};

const PayrollSetting = () => {
  const dispatch = useDispatch();
  const commonState = useSelector((state) => state.common);
  const [calendarMonthList, setCalendarMonthList] = useState([]);

  const getAllowance = useCallback(() => {
    dispatch(commonGetData(getCalendarMonthListPath));
  }, []);

  useEffect(() => {
    getAllowance();
  }, []);

  useEffect(() => {
    if (commonState.commonGetSuccess) {
      setCalendarMonthList(commonState.commonGetData);
    }
  }, [commonState.commonGetSuccess]);

  const openDropdown = () => { };

  useEffect(() => {
    dropdownFunc();
  }, []);

  const handleCalendarMonthList = (id, name) => {
    document.querySelector(".selected-display").innerHTML = name;
  };

  const handleStartDate = (e) => {
    let { value } = e.target;
    if (value == 1) {
      document.querySelector(".start-date").value = 31;
    } else {
      document.querySelector(".start-date").value = value - 1;
    }
  };

  return (
    <>
      <div className="salary_settings">
        <p className="mb-4" style={{ fontSize: "20px", fontWeight: "500" }}>
          Payroll Settings
        </p>

        <Row>
          <Col sm="4">
            <SettingCardOne
              icon={<FileCopyOutlinedIcon sx={{ scale: 1.1 }} />}
              heading={"Payroll Configuration"}
              subHeading={"Configure setting for Salary Date import"}
              routPath={"/payroll-configuration"}
              style={{ width: "100%" }}
            />
          </Col>
          <Col sm="4">
            <SettingCardOne
              icon={<FileCopyOutlinedIcon sx={{ scale: 1.1 }} />}
              heading={"Create Payroll Model"}
              subHeading={
                "Define templates for splitting Employee CTC into different earning heads"
              }
              routPath={"/payroll-model"}
            />
          </Col>
        </Row>

        {/* <Row style={{ padding: "0px 10px" }}>
          <Col
            sm="6"
            style={{
              padding: "20px 10px",
              borderRadius: "10px",
              backgroundColor: "#fff",
            }}
          >
            <div className="attendance-settings-left">
              <div
                className="inner-div"
                style={{ borderBottom: "1px dotted lightgray" }}
              >
                <Form>
                  <Row>
                    <Col sm="3">
                      <label style={{ marginTop: "8px", whiteSpace: "nowrap" }}>
                        Calendar Month
                      </label>
                    </Col>
                    <Col sm="6" style={{ paddingRight: 0 }}>
                      <div
                        className="wrapper_dropdown"
                        id="dropdown"
                        onClick={openDropdown}
                      >
                        <span
                          className="selected-display"
                          id="destination"
                          style={{ color: "gray" }}
                        >
                          Select calendar month
                        </span>
                        <svg
                          id="drp-arrow"
                          width="24"
                          height="24"
                          viewBox="0 0 24 24"
                          fill="none"
                          xmlns="http://www.w3.org/2000/svg"
                          className="arrow transition-all ml-auto rotate-180"
                        >
                          <path
                            d="M7 14.5l5-5 5 5"
                            stroke="currentColor"
                            stroke-width="1.5"
                            stroke-linecap="round"
                            stroke-linejoin="round"
                          ></path>
                        </svg>

                        <ul className="dropdown">
                          {Array.isArray(calendarMonthList) &&
                            calendarMonthList.map((row, idx) => {
                              return (
                                <li
                                  className="item"
                                  key={idx}
                                  style={{
                                    borderBottom: "1px solid lightgray",
                                  }}
                                  onClick={() =>
                                    handleCalendarMonthList(
                                      row.calendarId,
                                      row.month_name
                                    )
                                  }
                                >
                                  <div>{row.month_name} </div>
                                  <div
                                    style={{
                                      marginTop: "-30px",
                                      fontSize: "12px",
                                      color: "gray",
                                    }}
                                  >
                                    {row.month_subtext}
                                  </div>
                                </li>
                              );
                            })}
                        </ul>
                      </div>
                    </Col>
                    <Col sm="3" className="right-left-align">
                      <ButtonCom
                        type={"button"}
                        class_name={"p_btn"}
                        text="Update"
                        url_or_onclick={() => {}}
                        icon={null}
                        width={""}
                      />
                    </Col>
                  </Row>
                </Form>
              </div>
            </div>

            <div className="attendance-settings-left">
              <div className="inner-div">
                <Row>
                  <Col sm="3">
                    <label style={{ whiteSpace: "nowrap" }}>
                      Attendance Cycles
                    </label>
                  </Col>
                  <Col sm="6" style={{ paddingRight: 0, color: "gray" }}>
                    <select className="option_dropdown">
                      <option value="option1"> 1</option>
                      <option value="option2"> 2</option>
                      <option value="option3"> 3</option>
                    </select>
                  </Col>
                  <Col sm="3" className="right-left-align">
                    <ButtonCom
                      type="button"
                      class_name={"p_btn"}
                      text="Add +"
                      icon={null}
                      width="95px"
                    />
                  </Col>
                </Row>
              </div>
            </div>

            <div className="attendance-settings-left">
              <div
                className="inner-div"
                style={{ borderBottom: "1px dotted lightgray" }}
              >
                <Form>
                  <Row>
                    <Col sm="3">
                      <label style={{ whiteSpace: "nowrap" }}>Start Date</label>
                    </Col>
                    <Col
                      sm="6"
                      style={{ paddingRight: 0 }}
                      className="flex-justify-center align-items-center"
                    >
                      {(() => {
                        const rows = [];
                        for (let i = 1; i < 32; i++) {
                          rows.push(
                            <option value={i} key={i}>
                              {" "}
                              {i}
                            </option>
                          );
                        }

                        return (
                          <Form.Select
                            id="width-70-px"
                            onChange={handleStartDate}
                            style={{ color: "gray" }}
                          >
                            {rows}
                          </Form.Select>
                        );
                      })()}

                      <p> to</p>

                      <Form.Control
                        placeholder="0"
                        id="width-70-px"
                        className="start-date"
                        value={31}
                        readOnly
                      />
                    </Col>
                    <Col sm="3" className="right-left-align">
                      <ButtonCom
                        type="button"
                        class_name={"p_btn"}
                        text="Update"
                        url_or_onclick={() => {}}
                        icon={null}
                        width={""}
                      />
                    </Col>
                  </Row>
                </Form>
              </div>
            </div>

            <div className="attendance-settings-left">
              <div
                className="inner-div"
                style={{ borderBottom: "1px dotted lightgray" }}
              >
                <Form>
                  <Row>
                    <Col sm="3">
                      <Form.Label>Regularization Period</Form.Label>
                    </Col>
                    <Col sm="6" style={{ paddingRight: 0 }}>
                      <select
                        className="option_dropdown"
                        name="regularization"
                        style={{ color: "gray" }}
                      >
                        <option value="1"> 1 day</option>
                        <option value="2"> 2 days</option>
                      </select>
                    </Col>
                    <Col sm="3"></Col>
                  </Row>
                </Form>
              </div>
            </div>

            <div className="attendance-settings-left">
              <div className="inner-div">
                <Form>
                  <Row>
                    <Col sm="3">
                      <Form.Label>Probation Leave Rules</Form.Label>
                    </Col>
                    <Col sm="6" style={{ paddingRight: 0 }}>
                      <Form.Control placeholder="Enter probation rules" />
                    </Col>
                    <Col sm="3" className="right-left-align">
                      <ButtonCom
                        type="button"
                        class_name={"p_btn"}
                        text="Update"
                        url_or_onclick={() => {}}
                        icon={null}
                        width={""}
                      />
                    </Col>
                  </Row>
                </Form>
              </div>
            </div>
          </Col>

          <Col sm="6">
            <div className="attendance-settings-right">
              <Row>
                <Col sm="12" className="mb-3">
                  <SettingCardOne
                    icon={<FileCopyOutlinedIcon sx={{ scale: 1.1 }} />}
                    heading={"Salary Details Import Settings"}
                    subHeading={"Configure setting for Salary Date import"}
                    routPath={"/salary-details"}
                    style={{ width: "100%" }}
                  />
                </Col>
                <Col sm="12">
                  <SettingCardOne
                    icon={<FileCopyOutlinedIcon sx={{ scale: 1.1 }} />}
                    heading={"Create Salary Template"}
                    subHeading={
                      "Define templates for splitting Employee CTC into different earning heads"
                    }
                    routPath={"/payroll-template"}
                  />
                </Col>
              </Row>
            </div>
          </Col>
        </Row> */}
      </div>
    </>
  );
};

const AlertNotifications = () => {
  return (
    <Widgets
      body={
        <>
          <h3 className="color-white mb-3">Alert Notifications</h3>
          <SettingCards
            icon={<NotificationsOutlinedIcon sx={{ scale: 1.1 }} />}
            title={"Alert Notifications"}
            subtitle={"Get important alerts on App"}
            button={<Switch inputProps={{ "aria-label": "controlled" }} />}
          />
          {/* ---------------------------- */}
        </>
      }
    />
  );
};

const OtherSettings = () => {
 const { theme, toggleTheme } = useTheme();  
  const logOut = () => {
    localStorage.removeItem("auth");
    localStorage.removeItem("superadmin");
    localStorage.removeItem("userPermissions");
    localStorage.removeItem("user_data");
    localStorage.removeItem("employee-id");
    localStorage.clear();

    window.location.reload();
  };

  const [show, setShow] = useState(false);
  const [darkTheme, setDarkTheme] = useState(localStorage.getItem("theme") == "dark" ? true : false)
  const handleModalClose = () => setShow(false);
  const handleShow = () => setShow(true);

  const handleDarkTheme = () => {
    toggleTheme()
    setDarkTheme(!darkTheme)

  }

  const handleLogout = () => {
    logOut();
    handleModalClose();
  };

  return (
    <Widgets
      body={
        <>
          <Dialog
            open={show}
            onClose={handleModalClose}
            maxWidth="xs" // 'xs', 'sm', 'md', 'lg', 'xl'
            fullWidth
            aria-labelledby="scroll-dialog-title"
            aria-describedby="scroll-dialog-description"
            className="dark-bg-color"
          >
            {/* <DialogTitle className="dialog-title">
              <div className="dialog-title-icon">
                <span className="close-icon" onClick={handleModalClose}>
                  X
                </span>
                <span className="title">Logout Confirmation!</span>
              </div>
            </DialogTitle> */}

            <DialogContent>
              <DialogContentText
                id="scroll-dialog-description"
                tabIndex={-1}
                style={{ position: "relative" }}
              >
                <div className="d-flex flex-column align-items-center justify-content-center gap-2">
                  <RiUserShared2Line
                    style={{ fontSize: "40px", color: "#fff" }}
                  />
                  <h2 className="color-white">LOGOUT</h2>
                  <h3 className="color-white mb-3">
                    Are you sure! you want to logout?
                  </h3>
                  <div className="d-flex align-items-center justify-content-center gap-2 mb-2">
                    <button
                      style={{
                        width: "120px",
                        height: "35px",
                        fontSize: "15px",
                        border: "none",
                        borderRadius: "12px",
                      }}
                      className="universal-input-one"
                      onClick={handleModalClose}
                    >
                      No
                    </button>
                    <button
                      style={{
                        width: "120px",
                        height: "35px",
                        fontSize: "15px",
                      }}
                      className="universal-btn"
                      onClick={handleLogout}
                    >
                      Yes, I want
                    </button>
                  </div>
                </div>
              </DialogContentText>
            </DialogContent>
          </Dialog>

          <h3 className="color-white mb-3">Other Settings</h3>
          <SettingCards
            icon={<MdLightMode sx={{ scale: 1.1 }} />}
            title={"Dark Mode"}
            subtitle={"Change your theme color like dark or light"}
            button={<Switch inputProps={{ "aria-label": "controlled" }} onChange={handleDarkTheme} checked={darkTheme} />} 
          />
          {/* ---------------------------- */}
          <SettingCards
            icon={<VscFeedback sx={{ scale: 1.1 }} />}
            title={"Request A Feature"}
            subtitle={"Give your valuable feedback and feather request"}
            button={<Switch inputProps={{ "aria-label": "controlled" }} />}
          />
          {/* ---------------------------- */}
          <SettingCards
            icon={<LuLogOut sx={{ scale: 1.1 }} />}
            title={"Logout"}
            subtitle={"Logout from devices"}
            button={
              <button onClick={handleShow} className="universal-btn">
                Logout
              </button>
            }
          />
          {/* ---------------------------- */}
        </>
      }
    />
  );
};

const SettingCard = ({
  icon,
  heading,
  subHeading,
  routPath,
  switchBtn,
  onClick,
}) => {
  return (
    <div
      className="SettingCard universal-bg-color color-white"
      onClick={onClick}
      style={{ cursor: heading == "Logout" ? "pointer" : "" }}
    >
      <div className="SettingCard-item">
        <div className="SettingCard-icon">{icon}</div>
        <div className="SettingCard-body">
          <p>{heading}</p>
          <label>{subHeading}</label>
        </div>
        <div>{switchBtn || ""}</div>
      </div>
      {!switchBtn && switchBtn !== null && (
        <div className="SettingCard-Button">
          {switchBtn || onClick ? (
            <></>
          ) : (
            <Link to={routPath}>
              <ArrowForwardIcon className="btn-arrow" />
            </Link>
          )}
        </div>
      )}
    </div>
  );
};

const SettingCardOne = ({
  icon,
  heading,
  subHeading,
  routPath,
  switchBtn,
  onClick,
}) => {
  return (
    <div
      className="SettingCard"
      onClick={onClick}
      style={{ cursor: heading == "Logout" ? "pointer" : "", width: "100%" }}
    >
      <div className="SettingCard-item">
        <div className="SettingCard-icon">{icon}</div>
        <div className="SettingCard-body">
          <p>{heading}</p>
          <label>{subHeading}</label>
        </div>
        <div>{switchBtn || ""}</div>
      </div>
      {!switchBtn && switchBtn !== null && (
        <div className="SettingCard-Button">
          {switchBtn || onClick ? (
            <></>
          ) : (
            <Link to={routPath}>
              <ArrowForwardIcon className="btn-arrow" />
            </Link>
          )}
        </div>
      )}
    </div>
  );
};

const SettingBodyCard = ({ title, children }) => {
  return (
    <div className="SettingTitle-body">
      <p className="color-white">{title}</p>
      <div className="Setting-body-content">{children}</div>
    </div>
  );
};

export default SettingBody;
