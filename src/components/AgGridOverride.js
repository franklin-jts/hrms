import React, { useState } from "react";
import { AgGridReact } from "ag-grid-react";
import "ag-grid-community/styles/ag-grid.css";
import "ag-grid-community/styles/ag-theme-alpine.css";

const CustomAgGrid = ({ rowData, columnDefs, paginationPageSize = 10 }) => {
  const [gridApi, setGridApi] = useState(null);

  const onGridReady = (params) => {
    setGridApi(params.api);
  };

  return (
    <>
      <div className="ag-theme-alpine" style={{ height: 400, width: "100%" }}>
        <AgGridReact
          rowData={Array.isArray(rowData) ? rowData : []}
          columnDefs={columnDefs}
          pagination={true}
          paginationPageSize={paginationPageSize}
          suppressPaginationPanel={true}
          onGridReady={onGridReady}
        />
      </div>

      {gridApi && (
        <div className="custom-pagination">
          <button onClick={() => gridApi.paginationGoToFirstPage()}>First</button>
          <button onClick={() => gridApi.paginationGoToPreviousPage()}>Prev</button>
          <span>
            Page {gridApi.paginationGetCurrentPage() + 1} of{" "}
            {gridApi.paginationGetTotalPages()}
          </span>
          <button onClick={() => gridApi.paginationGoToNextPage()}>Next</button>
          <button onClick={() => gridApi.paginationGoToLastPage()}>Last</button>

          <select
            onChange={(e) =>
              gridApi.paginationSetPageSize(Number(e.target.value))
            }
            defaultValue={paginationPageSize}
          >
            <option value="10">10</option>
            <option value="20">20</option>
            <option value="50">50</option>
          </select>
        </div>
      )}
    </>
  );
};

export default CustomAgGrid;
