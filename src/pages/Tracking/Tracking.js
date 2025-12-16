/* eslint-disable no-unused-expressions */
import "./style.css";
import { Col, Form, Row } from "react-bootstrap";
import { useDispatch, useSelector } from "react-redux";
import { fetchBranchData } from "../../redux/slices/branchSlice";
import {
  commonGetData,
  commonGetDataOne,
  commonGetDataTwo,
  initState,
  initCommonState,
} from "../../redux/slices/commonSlice";
import { AgGridReact } from "ag-grid-react";
import { useCallback, useEffect, useState } from "react";
import { ToastContainer, toast } from "react-toastify";

import MarkerMap from "../../components/Map/MarkerMap";
import Map from "../../components/Map/Map";
import RoadMap from "../../components/Map/RoadMap";
import {
  getEmpLocationAllPath,
  getTrackingEmployeesPath,
  getEmployeeLatAndLongPath,
} from "../../services/config";

import { geolocationStatus } from "../../services/commonServices";

const Index = () => {
  const mapStatus = geolocationStatus();
  const user = JSON.parse(localStorage.getItem("user_data") || "{}");

  const dispatch = useDispatch();
  const branchState = useSelector((state) => state.branch);
  const commonState = useSelector((state) => state.common);

  const [allUsers, setAllUsers] = useState([]);
  const [branches, setBranches] = useState([]);
  const [staffList, setStaffList] = useState([]);
  const [isAllUsers, setIsAllUsers] = useState(true);
  const [center, setCenter] = useState({});
  const [isEmptyMap, setIsEmptyMap] = useState(false);
  const [zoomLevel, setZoomLevel] = useState(10);

  const getAllUser = useCallback(() => {
    const path = `${getEmpLocationAllPath}${user.user_id}`;
    dispatch(commonGetDataOne(path));
  }, [dispatch, user.user_id]);

  useEffect(() => {
    getAllUser();
  }, [getAllUser]);

  useEffect(() => {
    if (commonState.commonGetOneSuccess) {
      const data = commonState.commonGetOneData;
      if (data.length > 0) {
        setIsAllUsers(true);
        setCenter({
          lat: parseFloat(data[0].latitude),
          lng: parseFloat(data[0].longitude),
        });

        const updatedUsers = data.map((marker, i) => ({
          id: i + 1,
          lat: parseFloat(marker.latitude),
          lng: parseFloat(marker.longitude),
          name: marker.staffName,
          employeeId: marker.employeeId,
          staffImage: marker.staffImage,
        }));

        setAllUsers(updatedUsers);
      } else {
        setCenter({ lat: 12.985908334627606, lng: 77.58141163898391 });
      }
    }
  }, [commonState.commonGetOneSuccess]);

  const fetchData = useCallback(() => {
    dispatch(fetchBranchData(user.user_id));
  }, [dispatch, user.user_id]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    if (branchState.brnGetSuccess) {
      setBranches(branchState.brnGetData);
    }
  }, [branchState.brnGetSuccess]);

  const [state, setState] = useState({
    branchId: "",
    departmentId: 0,
    staffId: "",
    date: "",
  });

  useEffect(() => {
    const currentDate = new Date();
    const date = currentDate.toISOString().split("T")[0];
    setState((prev) => ({ ...prev, date }));
  }, []);

  const [radius, setRadius] = useState(null);
  const [branchLat, setBranchLat] = useState(null);
  const [branchLng, setBranchLng] = useState(null);
  const [branchName, setBranchName] = useState(null);
  const [destination, setDestination] = useState({});
  const [waypoints, setWaypoints] = useState([]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    if (value === "") return;
    setState((prev) => ({ ...prev, [name]: value }));
  };

  const fetchEmployeeData = useCallback((branchId) => {
    const path = getTrackingEmployeesPath(user?.user_id, branchId);
    dispatch(commonGetData(path));
  }, [dispatch, user?.user_id]);

  useEffect(() => {
    if (commonState.commonGetSuccess) {
      setStaffList(commonState.commonGetData);
      dispatch(initState());
      dispatch(initCommonState());
    }
  }, [commonState.commonGetSuccess, dispatch]);

  const handleBranchChange = (event) => {
    const value = event.target.value;
    if (value === "") return toast.error("Please select a valid branch");

    const selected = JSON.parse(value);
    setState((prev) => ({
      ...prev,
      branchId: selected.branchId,
      staffId: "",
    }));
    setBranchLat(selected.latitude);
    setBranchLng(selected.longitude);
    setBranchName(selected.branch_name);
    setCenter({});
    setDestination({});
    setWaypoints([]);
    setRadius(selected.radius);
    setStaffList([]);

    fetchEmployeeData(selected.branchId);
  };

  const handleStaffSubmit = (event) => {
    const value = event.target.value;
    if (value === "") return toast.error("Please select a valid employee");

    setState((prev) => ({ ...prev, staffId: value }));
    setCenter({});
    setDestination({});

    if (state.branchId && state.date) {
      const url = getEmployeeLatAndLongPath(value, state.branchId, state.date);
      dispatch(commonGetDataTwo(url));
    }
  };

  const handleDateSubmit = (event) => {
    const { value } = event.target;
    if (value === "" || state.branchId === "" || state.staffId === "") {
      return toast.error("Please select a valid employee");
    }

    setState((prev) => ({ ...prev, date: value }));
    setCenter({});
    setDestination({});

    const url = getEmployeeLatAndLongPath(state.staffId, state.branchId, value);
    dispatch(commonGetDataTwo(url));
  };

  useEffect(() => {
    if (commonState.commonGetTwoSuccess) {
      const data = commonState.commonGetTwoData;
      
      if (!Array.isArray(data) || data.length < 1) {
        toast.error("Data not found with given details");
        setIsEmptyMap(true);
        return;
      }

      const routeCoord = data.map((row) => ({
        location: {
          lat: parseFloat(row.latitude),
          lng: parseFloat(row.longitude),
        },
        stopover: true,
      }));

      const newWaypoint = routeCoord.slice(1, -1);

      setWaypoints(newWaypoint);
      setCenter(routeCoord[0].location);
      setDestination(routeCoord[routeCoord.length - 1].location);
      setIsAllUsers(false);
      setIsEmptyMap(false);
      dispatch(initState());
      dispatch(initCommonState());
    }

    if (commonState.commonGetTwoError) {
      setIsEmptyMap(true);
    }
  }, [commonState.commonGetTwoSuccess, commonState.commonGetTwoError, commonState.commonGetTwoData, dispatch]);

  return (
    <>
      <ToastContainer position="top-right" autoClose={2000} className="toast-custom" />
      <div className="page-top-bar">
        <span>Live Location</span>
        <Form className="d-flex align-items-center justify-content-end gap-3">
          <Form.Select name="branchId" onChange={handleBranchChange} className="universal-input">
            <option value="">Select Branch</option>
            {branches?.map((v, i) => (
              <option value={JSON.stringify(v)} key={i}>
                {v.branch_name}
              </option>
            ))}
          </Form.Select>

          <Form.Select name="staffId" onChange={(e) => {
            handleChange(e);
            handleStaffSubmit(e);
          }} className="universal-input">
            {staffList.length > 0 ? (
              <>
                <option value="">Select Employees</option>
                {staffList.map((v, i) => (
                  <option value={v.staffId} key={i}>
                    {v.fullName}
                  </option>
                ))}
              </>
            ) : (
              <option value="">Select Employees</option>
            )}
          </Form.Select>

          {state.branchId && state.staffId && (
            <Form.Control
              name="date"
              type="date"
              value={state.date}
              onChange={(e) => {
                handleChange(e);
                handleDateSubmit(e);
              }}
              className="universal-input"
            />
          )}
        </Form>
      </div>

      <div className="page-content">
        {isAllUsers && !isEmptyMap && (
          <MarkerMap centerPoint={center} markers={allUsers} zoom={zoomLevel} />
        )}
        {!isAllUsers && center && !isEmptyMap && (
          <RoadMap
            center={center}
            origin={center}
            destination={destination}
            waypoints={waypoints}
            radius={radius}
            branchLat={branchLat}
            branchLng={branchLng}
            branchName={branchName}
          />
        )}
        {isEmptyMap && (
          <Map center={center} radius={radius} lat={branchLat} lng={branchLng} name={branchName} />
        )}
      </div>
    </>
  );
};

export default Index;
