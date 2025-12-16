import "./Print.css";

import React, { useCallback, useEffect, useState, useRef } from "react";
import { Row, Col } from "react-bootstrap";
import { CiStar } from "react-icons/ci";
import ReactStars from "react-rating-stars-component";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import { RiDownload2Fill } from "react-icons/ri";
import {
  getAssignedStaffsQuestionsListPath,
  getQuestionAnswerForStaffListPath,
} from "../../../services/config";
import {
  commonGetData,
  initCommonState,
} from "../../../redux/slices/commonSlice";
import { useDispatch, useSelector } from "react-redux";
import { Link, useSearchParams } from "react-router-dom";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";

import autoTable from "jspdf-autotable";
import html2pdf from "html2pdf.js";

import pdfMake from "pdfmake/build/pdfmake";
import pdfFonts from "pdfmake/build/vfs_fonts";



import { usePDF } from 'react-to-pdf';
// Important: set the fonts to pdfMake
pdfMake.vfs = pdfFonts.vfs;
const AnswerByEmployee = () => {
  const user = JSON.parse(localStorage.getItem("user_data")) || {};
  const [searchParams] = useSearchParams();
  const outletId = searchParams.get("outletId");
  const staffId = searchParams.get("staffId");
  const staffName = searchParams.get("staffName");
  const auditModelId = searchParams.get("auditModelId");
  const frequency = searchParams.get("frequency");

  const dispatch = useDispatch();
  const commonStore = useSelector((state) => state.common);

  const [auditQuestions, setAuditQuestions] = useState([]);
  const [questionAnswers, setQuestionAnswers] = useState([]);

  useEffect(() => {
    const auditAnswer = JSON.parse(localStorage.getItem("auditAnswer")) || [];
    if (auditAnswer) {
      setAuditQuestions(auditAnswer.auditQuestions);
      setQuestionAnswers(auditAnswer.questionAnswers);
    }
  }, []);

  const renderField = (field, index) => {
    switch (field.type) {
      case "Text":
        return (
          <div className="mb-3">
            {/* {field.value !== "formTitle" && ( */}
            <input
              type="text"
              value={field.value}
              placeholder="Will get user responses"
              readOnly
            />
            {/* )} */}

            <Row className="mt-2">
              {field.isFileUpload && field.answer[0].fileName && (
                <Col sm="12" className="mb-2">
                  <Link to={field.answer[0].fileName} target="blanc_">
                    <img
                      src={field.answer[0].fileName}
                      width="100px"
                      alt="img"
                    />
                  </Link>
                </Col>
              )}
              {field.rating > 0 && (
                <Col
                  sm="12"
                  className="mb-2"
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "flex-start",
                    gap: "10px",
                  }}
                >
                  <label>Rating</label>
                  <label>
                    <ReactStars
                      count={field.rating} // Total stars
                      value={field.answer[0].ratingAnswer} // Dynamic rating value
                      size={20} // Star size
                      activeColor="#ffd700" // Active star color
                      edit={false} // Disable editing
                      isHalf={true} // Enable half-star
                    />
                  </label>
                </Col>
              )}
            </Row>
          </div>
        );
      case "Dropdown":
        return (
          <div>
            <div>
              <select value={field.value} readOnly>
                <option value="">Select</option>
                {field.options?.map((option, i) => (
                  <option key={i} value={option}>
                    {option}
                  </option>
                ))}
              </select>

              <Row className="mt-2">
                {field.isFileUpload && field.answer[0].fileName && (
                  <Col sm="12" className="mb-2">
                    <img
                      src={field.answer[0].fileName}
                      width="100px"
                      alt="img"
                    />
                  </Col>
                )}

                {field.rating > 0 && (
                  <Col
                    sm="12"
                    className="mb-2"
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "flex-start",
                      gap: "10px",
                    }}
                  >
                    <label>Rating</label>
                    <label>
                      <ReactStars
                        count={field.rating} // Total stars
                        value={field.answer[0].ratingAnswer} // Dynamic rating value
                        size={20} // Star size
                        activeColor="#ffd700" // Active star color
                        edit={false} // Disable editing
                        isHalf={true} // Enable half-star
                      />
                    </label>
                  </Col>
                )}
              </Row>
            </div>
          </div>
        );
      case "Multi Choice":
      case "Checkbox":
        return (
          <div className="mb-2">
            <div>
              {field.options?.map((option, i) => (
                <div
                  key={i}
                  className={
                    field.type === "Checkbox"
                      ? "checkbox-option"
                      : "radio-option"
                  }
                >
                  <input
                    type={field.type === "Checkbox" ? "checkbox" : "radio"}
                    name={field.label}
                    value={option}
                    checked={
                      field.type === "Checkbox"
                        ? field.value.includes(option)
                        : field.value === option
                    }
                    readOnly
                  />
                  {option}
                </div>
              ))}

              <Row className="mt-2">
                {field.isFileUpload && field.answer[0].fileName &&(
                  <Col sm="12" className="mb-2">
                    <img
                      src={field.answer[0].fileName}
                      width="100px"
                      alt="img"
                    />
                  </Col>
                )}

                {field.rating > 0 && (
                  <Col
                    sm="12"
                    className="mb-2"
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "flex-start",
                      gap: "10px",
                    }}
                  >
                    <label>Rating</label>
                    <label>
                      <ReactStars
                        count={field.rating} // Total stars
                        value={field.answer[0].ratingAnswer} // Dynamic rating value
                        size={20} // Star size
                        activeColor="#ffd700" // Active star color
                        edit={false} // Disable editing
                        isHalf={true} // Enable half-star
                      />
                    </label>
                  </Col>
                )}
              </Row>
            </div>
          </div>
        );
      case "File Upload":
        return (
          <div className="mb-3">
            {
              field.answer[0].fileName &&  <Col sm="12" className="mb-2">
              <Link to={field.answer[0].fileName} target="blanc_">
                <img src={field.answer[0].fileName} width="100px" alt="img" />
              </Link>
            </Col>
            }
           
          </div>
        );

      case "Date":
        const formattedDate = field.value
          .split("-")
          .map((part) => part.padStart(2, "0"))
          .join("-");
        return (
          <div className="mb-3">
            <input type="date" value={formattedDate} readOnly />
            <Row className="mt-2">
              {field.isFileUpload && field.answer[0].fileName && (
                <Col sm="12" className="mb-2">
                  <Link to={field.answer[0].fileName} target="blanc_">
                    <img
                      src={field.answer[0].fileName}
                      width="100px"
                      alt="img"
                    />
                  </Link>
                </Col>
              )}

              {field.rating > 0 && (
                <Col
                  sm="12"
                  className="mb-2"
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "flex-start",
                    gap: "10px",
                  }}
                >
                  <label>Rating</label>
                  <label>
                    <ReactStars
                      count={field.rating} // Total stars
                      value={field.answer[0].ratingAnswer} // Dynamic rating value
                      size={20} // Star size
                      activeColor="#ffd700" // Active star color
                      edit={false} // Disable editing
                      isHalf={true} // Enable half-star
                    />
                  </label>
                </Col>
              )}
            </Row>
          </div>
        );
      case "time":
        return <input type="time" value={field.value} />;
      default:
        return null;
    }
  };

  const divRef = useRef(); // Reference to the div to print

  const { toPDF, targetRef } = usePDF({filename: 'page.pdf'});

  const downloadFile = async (e) => {
    e.preventDefault();
    const element = document.getElementById("pdf-content");

    const canvas = await html2canvas(element, {
      scale: 2,
      useCORS: true,
      allowTaint: false,
    });

    const imgData = canvas.toDataURL("image/jpeg", 1.0);
    const pdf = new jsPDF("p", "mm", "a4");

    const imgProps = pdf.getImageProperties(imgData);
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;

    pdf.addImage(imgData, "JPEG", 0, 0, pdfWidth, pdfHeight);
    pdf.save("custom-pdf.pdf");


    // const element = divRef.current;

    // const opt = {
    //   margin: 0.5,
    //   filename: "SalaryDetails.pdf",
    //   image: { type: "jpeg", quality: 0.98 },
    //   html2canvas: {
    //     scale: 2,
    //     useCORS: true,
    //     allowTaint: true,
    //     scrollY: 0,
    //   },
    //   jsPDF: { unit: "in", format: "letter", orientation: "portrait" },
    // };

    // html2pdf().set(opt).from(element).save();
  };

  return (
    <div>
      <div className="page-top-bar" style={{ height: "40px" }}>
        <div
          style={{
            position: "relative",
            top: "10px",
            display: "flex",
            alignItem: "center",
            justifyContent: "start",
            gap: "10px",
          }}
        >
          <Link
            onClick={() => localStorage.removeItem("auditAnswer")}
            to={`/audit/report`}
          >
            <ArrowBackIcon sx={{ scale: 1 }} style={{ color: "gray" }} />
          </Link>
          <h1
            style={{
              fontSize: "20px",
              fontWeight: "400",
              position: "relative",
              top: "-3px",
            }}
          >
            {staffName}
          </h1>
        </div>
      </div>

      <div className="answer-form" style={{ backgroundColor: "transparent" }}>
        <RiDownload2Fill
          className="download-icon"
          onClick={downloadFile}
          style={{
            position: "fixed",
            right: "10px",
            top: "40px",
            cursor: "pointer",
            fontSize: 20,
            color: "#000",
            marginRight: "10px",
            zIndex: "2",
            padding: 0,
          }}
        />
        <table
        id="pdf-content"
          ref={targetRef}
          className="table form-preview"
          style={{ backgroundColor: "transparent" }}
        >
          {/* Question List ------------- */}
          {questionAnswers?.map((field, index) => (
            <tbody
              style={{
                position: "relative",
                top: "15px",
                backgroundColor: "#fff",
                padding: "20px",
                borderRadius: "7px",
              }}
              className="mb-2"
              key={index}
            >
              <tr style={{ width: "100%" }}>
                <td
                  style={{
                    position: "relative",
                    top: "15px",
                    backgroundColor: "#fff",
                    padding: "20px",
                    borderRadius: "7px",
                    width: "1000px",
                  }}
                >
                  <div className="header-details">
                    <div className="header_">
                      <h4>Date: </h4>
                      <h5>{field.date}</h5>
                    </div>
                    <div className="header_">
                      <h4>Employee Name: </h4> <h5>{staffName}</h5>
                    </div>
                    <div className="header_">
                      <h4>Branch: </h4> <h5>{field.branchName}</h5>
                    </div>
                  </div>
                </td>
              </tr>

              <tr>
                <td>
                  <hr style={{ border: "1px solid lightgray" }} />

                  <label style={{ fontWeight: "bold" }}></label>
                  {field.answers == "Not Done"
                    ? "Not Done"
                    : field.answers?.map((ans, ansIdx) => {
                        return (
                          <div>
                            <label>
                              {ansIdx + 1}. &nbsp; {ans.label}
                            </label>
                            {renderField(ans, ansIdx)}
                          </div>
                        );
                      })}
                  {field.overallRating > 0 && (
                    <label style={{ fontWeight: "bold" }}>
                      Overall Rating: {field.overallRating}
                    </label>
                  )}
                </td>
              </tr>
            </tbody>
          ))}
        </table>
      </div>
    </div>
  );
};

export default AnswerByEmployee;
