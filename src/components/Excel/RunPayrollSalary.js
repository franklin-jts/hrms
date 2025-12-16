// ExportExcel.js
import React from "react";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";

const ExportExcel = () => {
  // Sample Data - Aap yahan API ya props se dynamic data la sakte ho
  const data = [
    { Name: "Rahul", Age: 25, City: "Delhi" },
    { Name: "Priya", Age: 28, City: "Mumbai" },
    { Name: "Amit", Age: 30, City: "Bangalore" },
  ];

  const exportToExcel = () => {
    const worksheet = XLSX.utils.json_to_sheet(data); // Convert JSON to sheet
    const workbook = XLSX.utils.book_new(); // Create new workbook
    XLSX.utils.book_append_sheet(workbook, worksheet, "Sheet1"); // Add sheet to workbook

    const excelBuffer = XLSX.write(workbook, {
      bookType: "xlsx",
      type: "array",
    });

    const fileData = new Blob([excelBuffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });

    saveAs(fileData, "data.xlsx"); // Trigger download
  };

  return (
    <div>
      <button onClick={exportToExcel}>Download Excel</button>
    </div>
  );
};

export default ExportExcel;
