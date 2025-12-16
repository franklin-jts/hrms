import { Link } from "react-router-dom";
import "./CompanyDetails.css";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import Avatar from "@mui/material/Avatar";
import { useCallback, useEffect, useState } from "react";
import { ToastContainer, toast } from "react-toastify";
import { IoCameraSharp } from "react-icons/io5";
import ButtonCom from "../../../components/button/button";
import { useDispatch, useSelector } from "react-redux";
import { updateUserData } from "../../../services/commonServices";
import {
  commonGetData,
  commonGetDataOne,
  commonSaveData,
  initState,
} from "../../../redux/slices/commonSlice";
import { Col, Form, Row } from "react-bootstrap";
import {
  fetchBusinessTypeListPath,
  updateCompanyDetailsPath,
  UpdateCompanyLogoPath,
  getCompanyProfileListPath,
} from "../../../services/config";
import Widgets from "../../../components/Widgets";
import WidgetsIcon from "../../../components/Widgets/icon";

const CompanyDetails = () => {
  const dispatch = useDispatch();
  const commonState = useSelector((state) => state.common);
  const user = JSON.parse(localStorage.getItem("user_data")) || {};

  const [business, setBusiness] = useState([]);
  const [userDetail, setUserDetail] = useState({});

  const [addStaff, setAddStaff] = useState({
    cmp_logo: "",
    cmp_name: "",
    business_type: "",
    cmp_address: "",
    gst_number: "",
    urn_number: "",
    cmp_mobile: "",
  });

  const getBusiness = useCallback(() => {
    dispatch(commonGetData(`${fetchBusinessTypeListPath}${user.user_id}`));
    dispatch(commonGetDataOne(`${getCompanyProfileListPath}${user.user_id}`));
  }, []);

  useEffect(() => {
    getBusiness();
  }, []);

  useEffect(() => {
    if (commonState.commonGetSuccess) {
      setBusiness(commonState.commonGetData);
    }
    if (commonState.commonGetOneSuccess) {
      setUserDetail(commonState.commonGetOneData[0]);
      setAddStaff((prev) => ({
        ...prev,
        cmp_logo: commonState.commonGetOneData[0].cmp_logo,
        cmp_name: commonState.commonGetOneData[0].cmp_name,
        business_type: commonState.commonGetOneData[0].business_type,
        cmp_address: commonState.commonGetOneData[0].cmp_address,
        gst_number: commonState.commonGetOneData[0].gst_number,
        urn_number: commonState.commonGetOneData[0].urn_number,
        cmp_mobile: commonState.commonGetOneData[0].cmp_mobile,
      }));
    }
  }, [commonState]);

  const inputsTwo = [
    {
      name: "cmp_name",
      label: "Company Name",
      placeholder: "Enter Company Name",
    },
    {
      name: "business_type",
      label: "Business Type",
      chi: business,
    },
    {
      name: "gst_number",
      label: "GST Number",
      placeholder: "Enter GST Number",
      value: user.company_gst,
      isReadOnly: true,
    },
    {
      name: "urn_number",
      label: "Udyam Registration Number ",
      placeholder: "Udyam Registration Number",
    },
    {
      name: "cmp_address",
      label: "Company Address",
      placeholder: "Enter Company Address",
    },
  ];

  const handelChange = (e) => {
    const { name, value } = e.target;
    setAddStaff((pv) => ({ ...pv, [name]: value }));
  };

  const handelSubmit = (e) => {
    e.preventDefault();
    localStorage.setItem("cmp_name", addStaff.cmp_name)
    let d = {
      path: updateCompanyDetailsPath,
      data: {
        userId: user.user_id,
        cmp_name: addStaff.cmp_name,
        business_type: addStaff.business_type,
        cmp_address: addStaff.cmp_address,
        gst_number: addStaff.gst_number,
        urn_number: addStaff.urn_number,
      },
    };

    dispatch(commonSaveData(d));
  };
  const [isFile, setIsFile] = useState(false);
  const [cmp_logo, setCmpLogo] = useState("");

  const fileHandle = (e) => {
    const file = e.target.files[0];
    const reader = new FileReader();

    reader.readAsDataURL(file);

    reader.onload = function (event) {
      const base64 = event.target.result;

      setCmpLogo(base64);
      setIsFile(true);
    };
  };

  const updateLogo = () => {
    if (cmp_logo) {
      let d = {
        path: UpdateCompanyLogoPath,
        data: {
          userId: user.user_id,
          cmp_logo,
        },
      };
      dispatch(commonSaveData(d));
    }
  };

  useEffect(() => {
    if (commonState.commonSuccess) {

      if (cmp_logo) {
        updateUserData({ company_logo: cmp_logo })
        setCmpLogo("")
      }
      if (localStorage.getItem("cmp_name")) {
        const company_name = localStorage.getItem("cmp_name")
        updateUserData({ company_name: company_name })
        localStorage.removeItem("cmp_name")
      }

      dispatch(commonGetDataOne(`${getCompanyProfileListPath}${user.user_id}`));
      toast.success(commonState.commonMessage);

      dispatch(initState());
      setIsFile(false);
      
    }
    if (commonState.commonError) {
      toast.error(commonState.commonMessage);
      dispatch(initState());
    }
  }, [commonState, dispatch]);

  const takeFile = () => {
    document.getElementById("fileId").click();
  };

  return (
    <div
      className="SettingBody"
      style={{
        position: "fixed",
        width: "calc(100%)",
        height: "100%",
        borderRadius: "7px",
        overflow: "auto",
      }}
    >
      <ToastContainer
        position="top-right"
        autoClose={2000}
        className="toast-custom"
      />

      <Widgets
        icon={
          <WidgetsIcon
            icon={
              <Link to="/setting/" >
                <ArrowBackIcon className="icon-color"/>
              </Link>
            }
            title="Company Details"
          />
        }
        button={
          <ButtonCom
            type="button"
            class_name={"p_btn universal-btn"}
            text={
              commonState.commonLoading
                ? "Updating..."
                : isFile
                  ? "Update Logo"
                  : "Update"
            }
            url_or_onclick={isFile ? updateLogo : handelSubmit}
            icon={null}
            width={""}
          />
        }
        body={
          <div
            style={{
              height: "calc(100vh - 150px)",
              overflow: "scroll",
              padding: "0 50px",
              // paddingBottom: "50px",
            }}
          >
            <div className="CompanyDetails-logo mb-5">
              <Form enctype="multipart/form-data">
                <Form.Control
                  type="file"
                  onChange={fileHandle}
                  style={{ display: "none" }}
                  id="fileId"
                />
              </Form>
              <div style={{ position: "relative" }}>
                <Avatar
                  alt="Remy Sharp"
                  src={cmp_logo ? cmp_logo : user.company_logo ? user.company_logo :  "/static/images/avatar/1.jpg"}
                  sx={{ width: 100, height: 100 }}
                  onClick={takeFile}
                  style={{ cursor: "pointer" }}
                />

                <div className="camera-container">
                  {" "}
                  <IoCameraSharp className="icon" onClick={takeFile} />{" "}
                </div>
              </div>

              <p className="color-white" style={{ marginTop: "-10px" }}>
                {addStaff.cmp_name ? addStaff.cmp_name : user.company_name}
              </p>
              <p style={{ marginTop: "-40px" }} className="color-white">
                Company Code :<span>IMKQM</span>{" "}
              </p>
              <p
                style={{ marginTop: "-40px", color: "#777", fontSize: "13px" }}
              >
                Edit your Company details
              </p>
            </div>

            <Form
              className="d-flex align-items-center justify-content-center"
              style={{ marginTop: "-40px", paddingBottom: "20px" }}
            >
              <Row>
                {inputsTwo.map((item, i) => (
                  <Col sm="6" className="mt-3" key={i}>
                    <Form.Group>
                      <Form.Label className="color-white">
                        {item.label}{" "}
                        <span style={{ color: "red" }}>
                          {item.required ? "*" : ""}
                        </span>
                      </Form.Label>

                      {item.chi ? (
                        <Form.Select
                          id="dropdown"
                          name={item.name}
                          value={addStaff[item.name]}
                          onChange={handelChange}
                          className="universal-input-one"
                        >
                          <option value="">Select Business Type</option>
                          {item?.chi.map((dv, i) => (
                            <option key={i} value={dv.businessTypeId}>
                              {dv.type_name}
                            </option>
                          ))}
                        </Form.Select>
                      ) : (
                        <Form.Control
                          name={item.name}
                          type={item.type || ""}
                          value={addStaff[item.name]}
                          placeholder={item.placeholder}
                          onChange={handelChange}
                          className="universal-input-one"
                          readOnly={item.isReadOnly ? true : false}
                        />
                      )}
                    </Form.Group>
                  </Col>
                ))}
              </Row>
            </Form>
          </div>
        }
      />
    </div>
  );
};

export default CompanyDetails;
