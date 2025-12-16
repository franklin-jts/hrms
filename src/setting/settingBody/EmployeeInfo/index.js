import React, { useCallback, useEffect, useState } from "react";
import { AgGridReact } from "ag-grid-react";
import { ToastContainer, toast } from "react-toastify";
import CustomPagination from "../../../components/CustomPagination";
import {
  getEmployeeTodayCheckInListPath,
  employeeCheckInAndOutResetPath,
} from "../../../services/config";
import {
  commonSaveData,
  commonSaveDataOne,
  initCommonState,
} from "../../../redux/slices/commonSlice";
import { useDispatch, useSelector } from "react-redux";
import Widgets from "../../../components/Widgets";
import WidgetsIcon from "../../../components/Widgets/icon";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import { Link } from "react-router-dom";
import Dialog from "@mui/material/Dialog";
import DialogContent from "@mui/material/DialogContent";
import DialogContentText from "@mui/material/DialogContentText";
import { LuTimerReset } from "react-icons/lu";
import debounce from "lodash/debounce";
import { Form } from "react-bootstrap";

const CurrentDateEmployeeInfo = () => {
  const user = JSON.parse(localStorage.getItem("user_data")) || {};
  const dispatch = useDispatch();
  const commonStore = useSelector((state) => state.common);

  const [employeeInfoList, setEmployeeInfoList] = useState([]);
  const [filteredEmployeeInfoList, setFilteredEmployeeInfoList] = useState([]);
  const [resetCheckInOut, setResetCheckInOut] = useState({
    id: "",
    staffId: "",
    isOpenPopup: false,
  });
const [filterUser, setFilterUser] = useState([]);
  

  const [gridApi, setGridApi] = useState(null);

  const onGridReady = (params) => {
    setGridApi(params.api);
  };

  const getEmployeeInfo = useCallback(() => {
    const data = {
      path: getEmployeeTodayCheckInListPath,
      data: {
        userId: user.user_id,
      },
    };
    dispatch(commonSaveData(data));
  }, []);

  useEffect(() => {
    getEmployeeInfo();
  }, []);

  const resetEmployee = (id, staffId) => {
    setResetCheckInOut((pre) => ({
      ...pre,
      id: id,
      staffId: staffId,
      isOpenPopup: true,
    }));
  };

  const resetEmployeeNo = () => {
    setResetCheckInOut((pre) => ({
      ...pre,
      isOpenPopup: false,
    }));
  };

  const resetEmployeeCheckInOut = () => {
    const data = {
      path: employeeCheckInAndOutResetPath,
      data: { id: resetCheckInOut.id, staffId: resetCheckInOut.staffId },
    };
    dispatch(commonSaveDataOne(data));
  };

  useEffect(() => {
    if (commonStore.commonSuccess) {
      setEmployeeInfoList(commonStore.commonData);
      setFilteredEmployeeInfoList(commonStore.commonData)
      dispatch(initCommonState());
    }
    if (commonStore.commonError) {
      setEmployeeInfoList([]);
      dispatch(initCommonState());
    }
    // -------------------------------------------
    if (commonStore.commonSuccessOne) {
      toast.success(commonStore.commonMessageOne);
      dispatch(initCommonState());
      getEmployeeInfo();
      setResetCheckInOut((pre) => ({
        ...pre,
        isOpenPopup: false
      }))
    }
    if (commonStore.commonErrorOne) {
      toast.error(commonStore.commonMessageOne);
      dispatch(initCommonState());
      setResetCheckInOut((pre) => ({
        ...pre,
        isOpenPopup: false
      }))
    }
  }, [commonStore, dispatch]);

  const heading = [
    { headerName: "Employee Id", field: "empId", pinned: "left" },
    { headerName: "Staff Name", field: "fullName", pinned: "left", width: "350px" },
    { headerName: "In Time", field: "intime", flex: 1 },
    { headerName: "Out Time", field: "outtime", flex: 1 },
    {
      headerName: "Total Hours",
      cellRenderer: (rowData) => rowData.data.totalHours,
      flex: 1,
    },
    {
      headerName: "Action",
      cellRenderer: (rowData) => (
        <div>
          <button
            className="universal-btn"
            style={{
              height: "30px",
              width: "100px",
              lineHeight: "10px",
              position: "relative",
            }}
            onClick={() => resetEmployee(rowData.data.id, rowData.data.staffId)}
          >
            Reset
          </button>
        </div>
      ),
      flex: 1,
    },
  ];

  const paginationPageSize = 10;

  const handleSearch = useCallback(
    debounce((query, dataList) => {
      const debouncedQuery = query.trim().toLowerCase();
      const results = dataList.filter(
        (employee) =>
          (employee.fullName &&
            employee.fullName.toLowerCase().includes(debouncedQuery)) ||
         (employee.empId &&
            employee.empId.toLowerCase().includes(debouncedQuery))
      );
      setEmployeeInfoList(results);
      setFilteredEmployeeInfoList(dataList);
    }, 500),
    []
  );

  const searchUser = (event) => {
    const {
      target: { value },
    } = event;
    setFilterUser(value);
    handleSearch(value, filteredEmployeeInfoList);
  };

  return (
    <div className="color-white">
      <ToastContainer
        position="top-right"
        autoClose={2000}
        className="toast-custom"
      />

      <Dialog
        open={resetCheckInOut.isOpenPopup}
        onClose={resetEmployeeNo}
        maxWidth="xs" // 'xs', 'sm', 'md', 'lg', 'xl'
        fullWidth
        aria-labelledby="scroll-dialog-title"
        aria-describedby="scroll-dialog-description"
        className="dark-bg-color"
      >
        <DialogContent>
          <DialogContentText
            id="scroll-dialog-description"
            tabIndex={-1}
            style={{ position: "relative" }}
          >
            <div className="d-flex flex-column align-items-center justify-content-center gap-2">
              <LuTimerReset style={{ fontSize: "40px" }} className="color-white" />
              <h2 className="color-white">RESET</h2>
              <h3 className="color-white mb-3">
                Are you sure! you want to reset?
              </h3>
              <div className="d-flex align-items-center justify-content-center gap-2 mb-2">
                <button
                  style={{
                    width: "120px",
                    height: "35px",
                    fontSize: "15px",
                    border: "1px solid gray",
                    borderRadius: "12px",
                    backgroundColor: "transparent"
                  }}
                  className="color-white"
                  onClick={resetEmployeeNo}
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
                  onClick={resetEmployeeCheckInOut}
                >
                  Yes
                </button>
              </div>
            </div>
          </DialogContentText>
        </DialogContent>
      </Dialog>

      <Widgets
        icon={
          <WidgetsIcon
            icon={
              <Link to="/setting/" className="icon-color">
                <ArrowBackIcon />
              </Link>
            }
            title="Current Date Employee Information"
          />
        }
        body={
          <>
            <Form.Group className="mt-3 mb-3 px-4">
              <Form.Control
                placeholder="Search by Employee Name & ID"
                onChange={searchUser}
                name="filterUser"
                value={filterUser}
                className="universal-input-one"
                style={{ width: "250px" }}
              />
            </Form.Group>

            <div
              className="ag-theme-quartz custom-grid"
              style={{
                height: "calc(100vh - 220px)",
                width: "100%",
                padding: "0 20px",
                marginTop: "10px",
              }}
            >
              <AgGridReact
                rowData={Array.isArray(employeeInfoList) ? employeeInfoList : []}
                columnDefs={heading}
                pagination={true}
                paginationPageSize={paginationPageSize}
                onGridReady={onGridReady}
              />
            </div>
            <div className="d-flex align-items-center justify-content-between custom-pagination px-3">
              {gridApi && <CustomPagination gridApi={gridApi} />}
            </div>
          </>
        }
      />
    </div>
  );
};

export default CurrentDateEmployeeInfo;
