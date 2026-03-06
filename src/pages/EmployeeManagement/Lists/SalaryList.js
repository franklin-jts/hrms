import "./style.css";
import { useEffect, useState, useCallback } from "react";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import { AgGridReact } from "ag-grid-react";
import { Link } from "react-router-dom";
import debounce from "lodash/debounce";
import { jsPDF } from "jspdf";
import { Col, Row, Form } from "react-bootstrap";
import Widgets from "../../../components/Widgets";
import {
  commonGetData,
  commonSaveData,
  initCommonState,
  initState,
} from "../../../redux/slices/commonSlice";
import {
  getEmployeeSalaryListPath,
  deactivateEmployeePath,
} from "../../../services/config";
import { LiaRupeeSignSolid } from "react-icons/lia";
import CustomPagination from "../../../components/CustomPagination";
import { FiDownload } from "react-icons/fi";
import { PiPencilSimpleLineBold } from "react-icons/pi";
import { MdClear } from 'react-icons/md';
import Button from "@mui/material/Button";
import {
  getCurrentDate,
  getInitials,
  getInitialColor,
} from "../../../services/commonServices";
import { HasPermission } from "../../../services/hasPermission";
import TableSkeleton from "../../../components/table/TableSkeleton.js";

// ============================================================
// SALARY DOWNLOAD HEADERS (exact order from document)
// ============================================================
const SALARY_HEADERS = [
  "Sl No",
  "Employee ID",
  "Employee Name",
  "Department",
  "Designation",
  "Branch",
  "Employment Status",
  "Payroll Cycle",
  "Wage Type",
  "Basic",
  "Dearness Allowance",
  "House Rent Allowance",
  "Other Allowance",
  "Gross Salary",
  "Employee PF Contribution",
  "Employee ESI Contribution",
  "Employee LWF",
  "Professional Tax",
  "TDS Deduction",
  "Net Salary",
  "Employer PF Contribution",
  "EDLI",
  "Employer ESIC Contribution",
  "Insurance",
  "Cost to Company",
];

// Map raw salary row → flat object matching SALARY_HEADERS
const mapSalaryRow = (item, index) => {
  const sb = item.salaryBreakup || {};

  // Dearness Allowance from allowanceList
  const da = sb.allowanceList?.find((a) => a.name === "Dearness Allowance");
  const daAmount = da?.monthlyAmount ? parseFloat(da.monthlyAmount).toFixed(2) : "0.00";

  // Special/Other allowances
  const otherAllowance = sb.otherAllowances
    ? parseFloat(sb.otherAllowances).toFixed(2)
    : "0.00";

  // Employer Allowance (newAllowanceList)
  const insurance = sb.newAllowanceList
    ? sb.newAllowanceList.reduce((t, a) => t + parseFloat(a.monthlyAmount || 0), 0).toFixed(2)
    : "0.00";

  return {
    "Sl No":                       index + 1,
    "Employee ID":                 item.employee_id     || "-",
    "Employee Name":               item.full_name        || "-",
    "Department":                  item.departmentName   || item.department || "-",
    "Designation":                 item.job_title        || "-",
    "Branch":                      item.branchNames      || item.branchName || "-",
    "Employment Status":           item.status === "1" ? "Active" : "Inactive",
    "Payroll Cycle":               item.payroll_cycle    || "-",
    "Wage Type":                   item.wage_type        || "-",
    "Basic":                       sb.basicPay
                                     ? parseFloat(sb.basicPay).toFixed(2)
                                     : "0.00",
    "Dearness Allowance":          daAmount,
    "House Rent Allowance":        sb.hraPay
                                     ? parseFloat(sb.hraPay).toFixed(2)
                                     : "0.00",
    "Other Allowance":             otherAllowance,
    "Gross Salary":                sb.grossSalary
                                     ? parseFloat(sb.grossSalary).toFixed(2)
                                     : "0.00",
    "Employee PF Contribution":    sb.employeePf
                                     ? parseFloat(sb.employeePf).toFixed(2)
                                     : "0.00",
    "Employee ESI Contribution":   sb.employeeEsi
                                     ? parseFloat(sb.employeeEsi).toFixed(2)
                                     : "0.00",
    "Employee LWF":                sb.lwfAmount
                                     ? parseFloat(sb.lwfAmount).toFixed(2)
                                     : "0.00",
    "Professional Tax":            sb.professionalTax
                                     ? parseFloat(sb.professionalTax).toFixed(2)
                                     : "0.00",
    "TDS Deduction":               sb.tdsAmount
                                     ? parseFloat(sb.tdsAmount).toFixed(2)
                                     : "0.00",
    "Net Salary":                  sb.netSalary
                                     ? parseFloat(sb.netSalary).toFixed(2)
                                     : "0.00",
    "Employer PF Contribution":    sb.employerPf
                                     ? parseFloat(sb.employerPf).toFixed(2)
                                     : "0.00",
    "EDLI":                        sb.employerEdli
                                     ? parseFloat(sb.employerEdli).toFixed(2)
                                     : "0.00",
    "Employer ESIC Contribution":  sb.employerEsi
                                     ? parseFloat(sb.employerEsi).toFixed(2)
                                     : "0.00",
    "Insurance":                   insurance,
    "Cost to Company":             sb.totalEmployerContributions
                                     ? parseFloat(sb.totalEmployerContributions).toFixed(2)
                                     : "0.00",
  };
};

// CSV builder
const buildCSV = (rows) => {
  const escape = (val) => {
    const str = String(val ?? "-");
    return str.includes(",") || str.includes('"') || str.includes("\n")
      ? `"${str.replace(/"/g, '""')}"`
      : str;
  };
  return [
    SALARY_HEADERS.map(escape).join(","),
    ...rows.map((row) => SALARY_HEADERS.map((h) => escape(row[h])).join(",")),
  ].join("\n");
};

const SalaryList = ({ dispatch, user, state, branchList, designationList, departmentList }) => {
  const [usersList, setUsersList] = useState([]);
  const [filteredUsersList, setFilteredUsersList] = useState([]);
  const [filterUser, setFilterUser] = useState("");

  const [jobTitle, setJobTitle] = useState("");
  const [status, setStatus] = useState("");
  const [branch, setBranch] = useState("");
  const [departmentId, setDepartmentId] = useState("");

  const [gridApi, setGridApi] = useState(null);

  const onGridReady = (params) => {
    setGridApi(params.api);
  };

  const path = `${getEmployeeSalaryListPath}${user.user_id
    }&branchId=${branch}&departmentId=${departmentId}&jobTitle=${jobTitle}`;

  const getEmployeeList = () => {
    setUsersList([]);
    setFilteredUsersList([]);
    dispatch(commonGetData(path));
  };

  useEffect(() => {
    getEmployeeList();
  }, [jobTitle, status, branch, departmentId, dispatch, path]);

  useEffect(() => {
    if (state.commonGetSuccess) {
      if (state.commonGetData == undefined || state.commonGetData == "") {
        setUsersList([]);
        setFilteredUsersList([]);
        dispatch(initState());
      } else {
        if (filterUser) {
          handleSearch(filterUser, state.commonGetData.staffDetails || []);
        } else {
          if (state.commonGetData?.staffDetails && state.commonGetData?.staffDetails[0]?.full_name) {
            setUsersList(state.commonGetData.staffDetails || []);
            setFilteredUsersList(state.commonGetData.staffDetails || []);
            dispatch(initState());
          }
        }
      }
    }
    if (state.commonGetError) {
      setUsersList([]);
      setFilteredUsersList([]);
      dispatch(initState());
    }
    if (state.commonSuccess) {
      getEmployeeList();
      dispatch(initCommonState());
    }
    if (state.commonError) {
      dispatch(initCommonState());
    }
  }, [state]);

  const handleActiveInactiveChange = (event, rowData) => {
    const data = {
      path: deactivateEmployeePath,
      data: {
        userId: user.user_id,
        staffId: rowData.staff_id,
        isActiveUser: event.target.value,
      },
    };
    dispatch(commonSaveData(data));
  };

  const columns = [
    {
      headerName: "SNo",
      valueGetter: (params) => params.node.rowIndex + 1,
      width: 60,
      pinned: "left",
    },
    {
      headerName: "Employee ID",
      field: "employee_id",
      width: 120,
      pinned: "left",
    },
    {
      headerName: "Name",
      cellRenderer: (rowData) => {
        return (
          rowData?.data?.staff_id ?
            <Link
              style={{ textDecoration: "none" }}
              to={`user-info/${rowData.data.staff_id}`}
              className="table-link d-flex align-items-center justify-content-start gap-2 color-white"
            >
              <div
                style={{
                  width: "30px",
                  height: "30px",
                  border: "1px solid lightgray",
                  borderRadius: "50%",
                  overflow: "hidden",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundColor: getInitialColor(rowData.data.full_name),
                  color: "white",
                  fontWeight: "bold",
                  fontSize: "12px",
                }}
              >
                {getInitials(rowData.data.full_name)}
              </div>
              {rowData.data.full_name}
            </Link>
            : "-"
        );
      },
      pinned: "left",
      width: "350px",
    },
    {
      headerName: "Mobile Number",
      cellRenderer: (rowData) => {
        return (
          <span>
            {rowData.data.mobileNumber ? rowData.data.mobileNumber : "-"}
          </span>
        );
      },
      autoHeight: true,
      wrapText: true,
      resizable: true,
      cellClass: "custom-wrap-cell",
      width: "130px",
    },
    {
      headerName: "Job Title",
      cellRenderer: (rowData) => {
        return (
          <span>{rowData.data.job_title ? rowData.data.job_title : "-"}</span>
        );
      },
      autoHeight: true,
      wrapText: true,
      resizable: true,
      cellClass: "custom-wrap-cell",
      width: "200px",
    },
    {
      headerName: "Branch",
      field: "branchNames",
      width: 200,
      autoHeight: true,
      wrapText: true,
      resizable: true,
      cellClass: "custom-wrap-cell",
    },
    {
      headerName: "CTC",
      cellRenderer: (rowData) => {
        return (
          <span>
            <LiaRupeeSignSolid />
            {rowData.data.salaryBreakup?.netSalary
              ? rowData.data.salaryBreakup?.netSalary
              : "0.00"}
          </span>
        );
      },
      autoHeight: true,
      wrapText: true,
      resizable: true,
      cellClass: "custom-wrap-cell",
      width: "150px",
    },
    {
      headerName: "Dearness Allowance",
      cellRenderer: (rowData) => {
        let d = rowData.data.salaryBreakup?.allowanceList?.filter(
          (item) => item.name == "Dearness Allowance"
        )[0];
        return (
          <span>
            <LiaRupeeSignSolid />
            {d?.monthlyAmount ? d?.monthlyAmount : "0.00"}
          </span>
        );
      },
      autoHeight: true,
      wrapText: true,
      resizable: true,
      cellClass: "custom-wrap-cell",
      width: "150px",
    },
    {
      headerName: "HRA",
      cellRenderer: (rowData) => {
        return (
          <span>
            {" "}
            <LiaRupeeSignSolid />
            {rowData.data.salaryBreakup?.hraPay
              ? parseFloat(rowData.data.salaryBreakup?.hraPay).toFixed(2)
              : "0.00"}
          </span>
        );
      },
      autoHeight: true,
      wrapText: true,
      resizable: true,
      cellClass: "custom-wrap-cell",
      width: "150px",
    },
    {
      headerName: "Special Allowance",
      cellRenderer: (rowData) => {
        const totalMonthlyAmount =
          rowData.data.salaryBreakup?.allowanceList?.reduce((total, item) => {
            if (
              item.name !== "Other Allowance" &&
              item.name !== "Dearness Allowance"
            ) {
              return total + parseFloat(item.monthlyAmount);
            }
            return total;
          }, 0);
        return (
          <span>
            <LiaRupeeSignSolid />
            {totalMonthlyAmount ? totalMonthlyAmount.toFixed(2) : "0.00"}
          </span>
        );
      },
      autoHeight: true,
      wrapText: true,
      resizable: true,
      cellClass: "custom-wrap-cell",
      width: "150px",
    },
    {
      headerName: "Other Allowance",
      cellRenderer: (rowData) => {
        return (
          <span>
            {" "}
            <LiaRupeeSignSolid />
            {rowData.data.salaryBreakup?.otherAllowances
              ? rowData.data.salaryBreakup?.otherAllowances
              : "0.00"}
          </span>
        );
      },
      autoHeight: true,
      wrapText: true,
      resizable: true,
      cellClass: "custom-wrap-cell",
      width: "150px",
    },
    {
      headerName: "Employer PF",
      cellRenderer: (rowData) => {
        return (
          <span>
            {" "}
            <LiaRupeeSignSolid />
            {rowData.data.salaryBreakup?.employerPf
              ? parseFloat(rowData.data.salaryBreakup?.employerPf).toFixed(2)
              : "0.00"}
          </span>
        );
      },
      autoHeight: true,
      wrapText: true,
      resizable: true,
      cellClass: "custom-wrap-cell",
      width: "150px",
    },
    {
      headerName: "Employer ESI",
      cellRenderer: (rowData) => {
        return (
          <span>
            {" "}
            <LiaRupeeSignSolid />
            {rowData.data.salaryBreakup?.employerEsi
              ? parseFloat(rowData.data.salaryBreakup?.employerEsi).toFixed(2)
              : "0.00"}
          </span>
        );
      },
      autoHeight: true,
      wrapText: true,
      resizable: true,
      cellClass: "custom-wrap-cell",
      width: "150px",
    },
    {
      headerName: "EDLI & Admin Charges",
      cellRenderer: (rowData) => {
        return (
          <span>
            {" "}
            <LiaRupeeSignSolid />
            {rowData.data.salaryBreakup?.employerEdli
              ? (
                parseFloat(rowData.data.salaryBreakup?.employerEdli) +
                parseFloat(rowData.data.salaryBreakup?.adminCharges)
              ).toFixed(2)
              : "0.00"}
          </span>
        );
      },
      autoHeight: true,
      wrapText: true,
      resizable: true,
      cellClass: "custom-wrap-cell",
      width: "150px",
    },
    {
      headerName: "Employer LWF",
      cellRenderer: (rowData) => {
        return (
          <span>
            {" "}
            <LiaRupeeSignSolid />
            {rowData.data.salaryBreakup?.employerLwfAmount
              ? parseFloat(rowData.data.salaryBreakup?.employerLwfAmount).toFixed(2)
              : "0.00"}
          </span>
        );
      },
      autoHeight: true,
      wrapText: true,
      resizable: true,
      cellClass: "custom-wrap-cell",
      width: "150px",
    },
    {
      headerName: "Total Employer Contribution",
      cellRenderer: (rowData) => {
        return (
          <span>
            {" "}
            <LiaRupeeSignSolid />
            {rowData.data.salaryBreakup?.totalEmployerContributions
              ? parseFloat(rowData.data.salaryBreakup?.totalEmployerContributions).toFixed(2)
              : "0.00"}
          </span>
        );
      },
      autoHeight: true,
      wrapText: true,
      resizable: true,
      cellClass: "custom-wrap-cell",
      width: "150px",
    },
    {
      headerName: "Employee PF",
      cellRenderer: (rowData) => {
        return (
          <span>
            {" "}
            <LiaRupeeSignSolid />
            {rowData.data.salaryBreakup?.employeePf
              ? parseFloat(rowData.data.salaryBreakup?.employeePf).toFixed(2)
              : "0.00"}
          </span>
        );
      },
      autoHeight: true,
      wrapText: true,
      resizable: true,
      cellClass: "custom-wrap-cell",
      width: "150px",
    },
    {
      headerName: "Employee ESI",
      cellRenderer: (rowData) => {
        return (
          <span>
            {" "}
            <LiaRupeeSignSolid />
            {rowData.data.salaryBreakup?.employeeEsi
              ? parseFloat(rowData.data.salaryBreakup?.employeeEsi).toFixed(2)
              : "0.00"}
          </span>
        );
      },
      autoHeight: true,
      wrapText: true,
      resizable: true,
      cellClass: "custom-wrap-cell",
      width: "150px",
    },
    {
      headerName: "Employee LWF",
      cellRenderer: (rowData) => {
        return (
          <span>
            {" "}
            <LiaRupeeSignSolid />
            {rowData.data.salaryBreakup?.lwfAmount
              ? parseFloat(rowData.data.salaryBreakup?.lwfAmount).toFixed(2)
              : "0.00"}
          </span>
        );
      },
      autoHeight: true,
      wrapText: true,
      resizable: true,
      cellClass: "custom-wrap-cell",
      width: "150px",
    },
    {
      headerName: "Professional Tax",
      cellRenderer: (rowData) => {
        return (
          <span>
            {" "}
            <LiaRupeeSignSolid />
            {rowData.data.salaryBreakup?.professionalTax
              ? parseFloat(rowData.data.salaryBreakup?.professionalTax).toFixed(2)
              : "0.00"}
          </span>
        );
      },
      autoHeight: true,
      wrapText: true,
      resizable: true,
      cellClass: "custom-wrap-cell",
      width: "150px",
    },
    {
      headerName: "Total Employee Contribution",
      cellRenderer: (rowData) => {
        return (
          <span>
            {" "}
            <LiaRupeeSignSolid />
            {rowData.data.salaryBreakup?.totalEmployeeContributions
              ? parseFloat(rowData.data.salaryBreakup?.totalEmployeeContributions).toFixed(2)
              : "0.00"}
          </span>
        );
      },
      autoHeight: true,
      wrapText: true,
      resizable: true,
      cellClass: "custom-wrap-cell",
      width: "150px",
    },
    {
      headerName: "Employer Allowance",
      cellRenderer: (rowData) => {
        let totalMonthlyAmount =
          rowData.data.salaryBreakup?.newAllowanceList?.reduce(
            (total, item) => {
              return total + parseFloat(item.monthlyAmount);
            },
            0
          );
        return (
          <span>
            <LiaRupeeSignSolid />
            {totalMonthlyAmount ? totalMonthlyAmount.toFixed(2) : "0.00"}
          </span>
        );
      },
      autoHeight: true,
      wrapText: true,
      resizable: true,
      cellClass: "custom-wrap-cell",
      width: "150px",
    },
   {
  headerName: "Action",
  pinned: "right",
  width: "200px",
  cellRenderer: (rowData) => {
    const handleDownloadPayslip = () => {
      const emp = rowData.data;
      const sb = emp.salaryBreakup || {};

      const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
      const pageW = 210;
      const margin = 14;
      const colW = pageW - margin * 2;

      // ── Title ──
      doc.setFontSize(14);
      doc.setFont("helvetica", "bold");
      doc.text("SALARY SLIP", pageW / 2, 18, { align: "center" });

      // ── Helper: draw bordered table row ──
      const drawRow = (y, cells) => {
        // cells: [{label, value, x, w}]
        cells.forEach(({ label, value, x, w }) => {
          doc.rect(x, y, w, 8);
          doc.setFont("helvetica", "bold");
          doc.setFontSize(8);
          doc.text(label, x + 2, y + 5.5);
          doc.setFont("helvetica", "normal");
          doc.text(String(value ?? "-"), x + 2 + doc.getTextWidth(label) + 2, y + 5.5);
        });
        return y + 8;
      };

      // ── Employee Details Box ──
      let y = 24;
      const half = colW / 2;
      doc.setFontSize(9);
      doc.setFont("helvetica", "bold");
      doc.rect(margin, y, colW, 8);
      doc.text("Employee Details", margin + 2, y + 5.5);
      y += 8;

      const empRows = [
        [{ label: "Emp ID", value: emp.employee_id }, { label: "Employee Name", value: emp.full_name }],
        [{ label: "PF No", value: sb.pfNo || "-" }, { label: "ESI No", value: sb.esiNo || "-" }],
        [{ label: "Net Pay Days", value: sb.netPayDays || "-" }, { label: "Present Days", value: sb.presentDays || "-" }],
        [{ label: "DOJ", value: emp.date_of_joining || "-" }, { label: "Designation", value: emp.job_title || "-" }],
        [{ label: "Department", value: emp.departmentName || emp.department || "-" }, { label: "Branch", value: emp.branchNames || emp.branchName || "-" }],
        [{ label: "Bank A/c", value: emp.bankAccount || "-" }, { label: "IFSC", value: emp.ifscCode || "-" }],
        [{ label: "PAN", value: emp.pan || "-" }, { label: "Mode of Pay", value: emp.modeOfPay || "Bank Transfer" }],
        [{ label: "UAN", value: emp.uan || "-" }, { label: "LOP", value: sb.lopDays || "0" }],
      ];

      empRows.forEach(([left, right]) => {
        y = drawRow(y, [
          { ...left, x: margin, w: half },
          { ...right, x: margin + half, w: half },
        ]);
      });

      // ── Earnings & Deductions ──
      y += 4;
      const earningsX = margin;
      const earningsW = colW / 2;
      const dedX = margin + earningsW;
      const dedW = colW / 2;

      // Header row
      doc.setFont("helvetica", "bold");
      doc.setFontSize(8);
      ["Earnings", "YTD", "Amount"].forEach((h, i) => {
        const xPos = earningsX + i * (earningsW / 3);
        doc.rect(xPos, y, earningsW / 3, 8);
        doc.text(h, xPos + 2, y + 5.5);
      });
      ["Deductions", "YTD", "Amount"].forEach((h, i) => {
        const xPos = dedX + i * (dedW / 3);
        doc.rect(xPos, y, dedW / 3, 8);
        doc.text(h, xPos + 2, y + 5.5);
      });
      y += 8;

      // DA from allowanceList
      const da = sb.allowanceList?.find((a) => a.name === "Dearness Allowance");
      const daAmt = da?.monthlyAmount ? parseFloat(da.monthlyAmount).toFixed(2) : "0.00";
      const specialAllowance = sb.allowanceList?.reduce((t, item) => {
        if (item.name !== "Other Allowance" && item.name !== "Dearness Allowance")
          return t + parseFloat(item.monthlyAmount || 0);
        return t;
      }, 0).toFixed(2) || "0.00";

      const earningsData = [
        ["Basic", "-", sb.basicPay ? parseFloat(sb.basicPay).toFixed(2) : "0.00"],
        ["Dearness Allowance", "-", daAmt],
        ["HRA", "-", sb.hraPay ? parseFloat(sb.hraPay).toFixed(2) : "0.00"],
        ["Special Allowance", "-", specialAllowance],
        ["Other Allowance", "-", sb.otherAllowances ? parseFloat(sb.otherAllowances).toFixed(2) : "0.00"],
        ["Employer PF", "-", sb.employerPf ? parseFloat(sb.employerPf).toFixed(2) : "0.00"],
        ["Employer ESI", "-", sb.employerEsi ? parseFloat(sb.employerEsi).toFixed(2) : "0.00"],
        ["Employer LWF", "-", sb.employerLwfAmount ? parseFloat(sb.employerLwfAmount).toFixed(2) : "0.00"],
      ];

      const deductionsData = [
        ["Employee PF", "-", sb.employeePf ? parseFloat(sb.employeePf).toFixed(2) : "0.00"],
        ["Employee ESI", "-", sb.employeeEsi ? parseFloat(sb.employeeEsi).toFixed(2) : "0.00"],
        ["Employee LWF", "-", sb.lwfAmount ? parseFloat(sb.lwfAmount).toFixed(2) : "0.00"],
        ["Professional Tax", "-", sb.professionalTax ? parseFloat(sb.professionalTax).toFixed(2) : "0.00"],
        ["TDS Deduction", "-", sb.tdsAmount ? parseFloat(sb.tdsAmount).toFixed(2) : "0.00"],
        ["EDLI & Admin", "-", sb.employerEdli ? (parseFloat(sb.employerEdli) + parseFloat(sb.adminCharges || 0)).toFixed(2) : "0.00"],
        ["", "", ""],
        ["", "", ""],
      ];

      const maxRows = Math.max(earningsData.length, deductionsData.length);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(7.5);

      for (let i = 0; i < maxRows; i++) {
        const [eLabel = "", eYtd = "", eAmt = ""] = earningsData[i] || [];
        const [dLabel = "", dYtd = "", dAmt = ""] = deductionsData[i] || [];
        const cellH = 7;
        const eW3 = earningsW / 3;
        const dW3 = dedW / 3;

        // Earnings cells
        [eLabel, eYtd, eAmt].forEach((txt, j) => {
          doc.rect(earningsX + j * eW3, y, eW3, cellH);
          if (txt) doc.text(String(txt), earningsX + j * eW3 + 2, y + 4.8);
        });
        // Deductions cells
        [dLabel, dYtd, dAmt].forEach((txt, j) => {
          doc.rect(dedX + j * dW3, y, dW3, cellH);
          if (txt) doc.text(String(txt), dedX + j * dW3 + 2, y + 4.8);
        });
        y += cellH;
      }

      // Summary row
      doc.setFont("helvetica", "bold");
      doc.setFontSize(8);
      const summaryH = 7;
      ["Summary", "", ""].forEach((txt, j) => {
        doc.setFillColor(220, 220, 220);
        doc.rect(earningsX + j * (earningsW / 3), y, earningsW / 3, summaryH, "FD");
        if (txt) doc.text(txt, earningsX + j * (earningsW / 3) + 2, y + 4.8);
      });
      ["Deductions", "", ""].forEach((txt, j) => {
        doc.setFillColor(220, 220, 220);
        doc.rect(dedX + j * (dedW / 3), y, dedW / 3, summaryH, "FD");
        if (txt) doc.text(txt, dedX + j * (dedW / 3) + 2, y + 4.8);
      });
      y += summaryH;
      doc.setFillColor(255, 255, 255);

      const summaryEarnings = [
        ["Total Earnings", "", sb.grossSalary ? parseFloat(sb.grossSalary).toFixed(2) : "0.00"],
        ["Total Deductions", "", sb.totalEmployeeContributions ? parseFloat(sb.totalEmployeeContributions).toFixed(2) : "0.00"],
        ["Net Pay", "", sb.netSalary ? parseFloat(sb.netSalary).toFixed(2) : "0.00"],
      ];
      const summaryDeductions = [
        ["Reduc5liary", "", ""],
        ["Total Deductions", "", sb.totalEmployeeContributions ? parseFloat(sb.totalEmployeeContributions).toFixed(2) : "0.00"],
        ["", "", ""],
      ];

      doc.setFont("helvetica", "normal");
      summaryEarnings.forEach(([lbl, ytd, amt], i) => {
        const eW3 = earningsW / 3;
        const dW3 = dedW / 3;
        [lbl, ytd, amt].forEach((txt, j) => {
          doc.rect(earningsX + j * eW3, y, eW3, summaryH);
          if (txt) doc.text(String(txt), earningsX + j * eW3 + 2, y + 4.8);
        });
        const [dl, dy, da2] = summaryDeductions[i] || [];
        [dl, dy, da2].forEach((txt, j) => {
          doc.rect(dedX + j * dW3, y, dW3, summaryH);
          if (txt) doc.text(String(txt), dedX + j * dW3 + 2, y + 4.8);
        });
        y += summaryH;
      });

      // In Words
      y += 4;
      doc.setFont("helvetica", "normal");
      doc.setFontSize(8);
      doc.text(`In Words : ${sb.netSalaryInWords || ""}`, margin, y + 5);
      y += 10;

      // ── New Tax Regime & TDS Details ──
      const taxW = colW / 2;
      const tdsX = margin + taxW;
      const tdsW = colW / 2;

      doc.setFont("helvetica", "bold");
      doc.setFontSize(8);
      doc.rect(margin, y, taxW, 8);
      doc.text("New Tax Regime Opted", margin + 2, y + 5.5);
      doc.rect(tdsX, y, tdsW / 4, 8);
      doc.text("TDS Details", tdsX + 2, y + 5.5);
      ["Description", "Gross", "Exempt", "Taxable"].forEach((h, i) => {
        doc.rect(tdsX + i * (tdsW / 4), y + 8, tdsW / 4, 7);
        doc.text(h, tdsX + i * (tdsW / 4) + 2, y + 13.5);
      });
      y += 15;

      const tdsRows = 5;
      doc.setFont("helvetica", "normal");
      for (let i = 0; i < tdsRows; i++) {
        doc.rect(margin, y, taxW / 2, 7);
        doc.rect(margin + taxW / 2, y, taxW / 2, 7);
        for (let j = 0; j < 4; j++) {
          doc.rect(tdsX + j * (tdsW / 4), y, tdsW / 4, 7);
        }
        y += 7;
      }

      // Total summary at bottom of tax table
      const totLabels = ["Total Earnings", "Total Deductions", "Net Pay"];
      totLabels.forEach((lbl) => {
        doc.setFont("helvetica", "bold");
        doc.setFontSize(8);
        doc.rect(margin, y, taxW / 2, 7);
        doc.text(lbl, margin + 2, y + 4.8);
        doc.rect(margin + taxW / 2, y, taxW / 2, 7);
        const val =
          lbl === "Total Earnings" ? (sb.grossSalary ? parseFloat(sb.grossSalary).toFixed(2) : "")
          : lbl === "Total Deductions" ? (sb.totalEmployeeContributions ? parseFloat(sb.totalEmployeeContributions).toFixed(2) : "")
          : (sb.netSalary ? parseFloat(sb.netSalary).toFixed(2) : "");
        doc.setFont("helvetica", "normal");
        doc.text(val, margin + taxW / 2 + 2, y + 4.8);
        // TDS cols
        for (let j = 0; j < 4; j++) doc.rect(tdsX + j * (tdsW / 4), y, tdsW / 4, 7);
        y += 7;
      });

      // Month grid
      y += 2;
      const months = ["TАРР", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC", "JAN", "FEB", "MAR"];
      const mW = tdsW / 6;
      for (let row = 0; row < 2; row++) {
        for (let col = 0; col < 6; col++) {
          const idx = row * 6 + col;
          doc.rect(tdsX + col * mW, y, mW, 7);
          doc.setFont("helvetica", "normal");
          doc.setFontSize(7);
          doc.text(months[idx], tdsX + col * mW + mW / 2, y + 4.8, { align: "center" });
        }
        y += 7;
      }

      doc.save(`Payslip_${emp.employee_id || "employee"}_${emp.full_name?.replace(/\s+/g, "_") || ""}.pdf`);
    };

    return (
      <div
        style={{ position: "relative", top: "9px" }}
        className="d-flex align-items-center justify-content-start gap-3"
      >
        <select
          className={rowData.data.status == "1" ? "statusGreen" : "statusOrange"}
          value={rowData.data.status}
          onChange={(e) => handleActiveInactiveChange(e, rowData.data)}
        >
          <option value="1" selected={rowData.data.status != undefined && rowData.data.status != null && rowData.data.status == "1" && "selected"} className="option">Active</option>
          <option value="0" selected={rowData.data.status != "1"} className="option">InActive</option>
        </select>
        <Link
          to={`user-info/${rowData.data.staffId}`}
          className="table-link d-flex align-items-center justify-content-start gap-2"
          style={{ fontSize: "24px" }}
        >
          <PiPencilSimpleLineBold className="edit-icon" />
        </Link>
        <span
          title="Download Payslip"
          style={{ fontSize: "20px", cursor: "pointer", color: "#1976d2" }}
          onClick={handleDownloadPayslip}
        >
          <FiDownload />
        </span>
      </div>
    );
  },
},
  ];

  const handleSearch = useCallback(
    debounce((query, dataList) => {
      const debouncedQuery = query.trim().toLowerCase();
      const results = dataList.filter(
        (employee) =>
          (employee.full_name &&
            employee.full_name.toLowerCase().includes(debouncedQuery)) ||
          (employee.job_title &&
            employee.job_title.toLowerCase().includes(debouncedQuery)) ||
          (employee.employee_id &&
            employee.employee_id.toLowerCase().includes(debouncedQuery))
      );
      setFilteredUsersList(results);
      setUsersList(dataList);
    }, 500),
    [usersList]
  );

  const searchUser = (event) => {
    const { target: { value } } = event;
    setFilterUser(value);
    handleSearch(value, usersList);
  };

  // ── Updated download: CSV with correct headers ──
  const downloadBulkData = () => {
    if (!filteredUsersList || filteredUsersList.length === 0) return;

    const rows = filteredUsersList.map((item, idx) => mapSalaryRow(item, idx));
    const csv  = buildCSV(rows);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url  = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `${getCurrentDate()}_Salary_Detail.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const paginationPageSize = 10;
  const paginationPageSizeSelector = [10, 20, 50, 100];

  const [statusVal, setStatusVal] = useState("");
  const handleSearchByStatus = useCallback(
    debounce((query) => {
      setStatusVal(query);
      const debouncedQuery = query;
      const results = usersList.filter(
        (employee) => employee.status == debouncedQuery
      );
      setFilteredUsersList(results);
    }, 100),
    [usersList]
  );

  const clearFilter = () => {
    setFilterUser("");
    setJobTitle("");
    setDepartmentId(0);
    setBranch(0);
    setStatusVal("");
    getEmployeeList();
  };

  return (
    <>
      <div className="search-box flex-space-between mt-m-40">
        <Form className="d-flex align-items-center justify-content-start gap-2">
          <Form.Group>
            <Form.Control
              placeholder="Search by Employee Name & ID"
              onChange={searchUser}
              name="filterUser"
              value={filterUser}
              className="universal-input-one"
              style={{ width: "250px" }}
            />
          </Form.Group>

          <Form.Group>
            <Form.Select
              onChange={(e) => setJobTitle(e.target.value)}
              name="jobTitle"
              value={jobTitle}
              className="universal-input-one"
              style={{ width: "200px" }}
            >
              <option value="0">Select Job Title</option>
              {designationList?.map((row) => {
                return <option value={row.label} key={row.label}>{row.label}</option>;
              })}
            </Form.Select>
          </Form.Group>

          <Form.Group>
            <Form.Select
              onChange={(e) => setBranch(e.target.value)}
              name="branch"
              value={branch}
              className="universal-input-one"
              style={{ width: "200px" }}
            >
              <option value={0}>Select Branch</option>
              {branchList?.map((row) => {
                return <option value={row.branchId} key={row.branchId}>{row.branch_name}</option>;
              })}
            </Form.Select>
          </Form.Group>

          <Form.Group>
            <Form.Select
              onChange={(e) => setDepartmentId(e.target.value)}
              name="departmentId"
              value={departmentId}
              className="universal-input-one"
              style={{ width: "200px" }}
            >
              <option value="0">Select Department</option>
              {departmentList?.map((row) => {
                return <option value={row.value} key={row.value}>{row.label}</option>;
              })}
            </Form.Select>
          </Form.Group>

          <Form.Group>
            <Form.Select
              onChange={(e) => handleSearchByStatus(e.target.value)}
              className="universal-input-one"
              name="statusVal"
              value={statusVal}
              style={{ width: "140px" }}
            >
              <option>Select Status</option>
              <option value="1">Active</option>
              <option value="0">InActive</option>
            </Form.Select>
          </Form.Group>

          <Form.Group>
            {
              (filterUser ||
                jobTitle ||
                departmentId != 0 ||
                branch != 0 || statusVal) && <button type="button" className="clear" onClick={clearFilter}>
                <MdClear /> Clear
              </button>
            }
          </Form.Group>
        </Form>
      </div>

      <Widgets
        body={
          <>
            <div
              className="ag-theme-quartz custom-grid"
              style={{ height: "calc(100vh - 310px)", width: "100%" }}
            >
              {state.commonGetLoading ? (
                <TableSkeleton />
              ) : (
                <AgGridReact
                  rowData={Array.isArray(filteredUsersList) ? filteredUsersList : []}
                  columnDefs={columns}
                  headerHeight={null}
                  pagination={true}
                  paginationPageSize={paginationPageSize}
                  paginationPageSizeSelector={paginationPageSizeSelector}
                  onGridReady={onGridReady}
                />
              )}
            </div>
            <div className="d-flex align-items-center justify-content-between custom-pagination">
              {gridApi && <CustomPagination gridApi={gridApi} />}
              {HasPermission("Salary Details", "export") && (
                <Button
                  onClick={downloadBulkData}
                  className="bulkDataDownloads universal-btn"
                >
                  <FiDownload style={{ fontSize: "16px", marginRight: '10px' }} />
                  Export Data
                </Button>
              )}
            </div>
          </>
        }
      />
    </>
  );
};

export default SalaryList;