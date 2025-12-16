import "./Branches.css";
import MarkerIcon from "../../../assets/icons/location-position.png";
import React, { useState, useEffect } from "react";
import { GoogleMap, useJsApiLoader, Marker } from "@react-google-maps/api";
import { Col, Form, Row } from "react-bootstrap";
import Button from "@mui/material/Button";
import IconButton from "@mui/material/IconButton";
import { MdAddLocationAlt } from "react-icons/md";
import Tooltip from "@mui/material/Tooltip";
import { ToastContainer, toast } from "react-toastify";

import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";

import { currentLocation, handleLatLngWithMarkerDrag } from "../mapFunction";
import axios from "axios";

import { useDispatch, useSelector } from "react-redux";
import { initState, saveBranch } from "../../../redux/slices/branchSlice";
import {
  commonSaveData,
  initCommonState,
} from "../../../redux/slices/commonSlice";
import { updateBranchPath } from "../../../services/config";
const containerStyle = {
  width: "100%",
  height: "90vh",
};

const libraries = ["places"];

function MapComponent({ isEdit, editingData, actionsDone, handleCloseDialog }) {
  const user = JSON.parse(localStorage.getItem("user_data")) || {};

  const dispatch = useDispatch();
  const state = useSelector((state) => state.branch);
  const commonState = useSelector((state) => state.common);
  const { isLoaded } = useJsApiLoader({
    googleMapsApiKey: process.env.REACT_APP_GOOGLE_API_KEY,
    libraries,
  });

  // Map related variables
  const [map, setMap] = useState(null);
  const [center, setCenter] = useState({});
  const [radius, setRadius] = useState(null);
  const [zoom, setZoom] = useState(15);
  const [circle, setCircle] = useState(null);
  const [inputValue, setInputValue] = useState("");
  const [dropdownVisible, setDropdownVisible] = useState(false);

  // Sample options for dropdown
  const [options, seOptions] = useState([]);
  // Dada save related variables
  const [validated, setValidated] = useState(false);
  const [addBranch, setAddBranch] = useState({
    branchId: null,
    userId: user.user_id,
    branchName: "",
    branchAddress: "",
    radius: null,
    latitude: null,
    longitude: null,
    accuracy: null,
  });

  // useEffect(() => {
  //   if (isEdit == false) {
  //     setTimeout(() => {
  //       cancelActions();
  //       getIniCurrentLocation();
  //     }, 100);
  //   }
  // }, []);

  useEffect(() => {
    if (map) {
      setZoom(map.getZoom());
      map.addListener("zoom_changed", () => {
        setZoom(map.getZoom());
      });
    }
  }, [map]);

  useEffect(() => {
    if (isEdit && editingData) {
      setAddBranch({
        branchId: editingData.branchId || null,
        userId: user.user_id,
        branchName: editingData.branch_name || "",
        branchAddress: editingData.branch_address || "",
        radius: editingData.radius || null,
        latitude: editingData.latitude
          ? parseFloat(editingData.latitude)
          : null,
        longitude: editingData.longitude
          ? parseFloat(editingData.longitude)
          : null,
      });

      setCenter({
        lat: parseFloat(editingData.latitude) || 0,
        lng: parseFloat(editingData.longitude) || 0,
      });

      setRadius(parseInt(editingData.radius) || null);
      setInputValue(editingData.branch_address || "");
    }
  }, [isEdit, editingData]);

  const getIniCurrentLocation = async () => {
    let response = await currentLocation();
    setCenter({ lat: response.latitude, lng: response.longitude });
    setAddBranch((prev) => ({
      ...prev,
      latitude: response.latitude,
      longitude: response.longitude,
      branchAddress: response.location,
      accuracy: response.accuracy,
    }));
    setInputValue(response.location);

    if (response.accuracy > 50) {
      toast.error("Retrying due to low accuracy:", response.accuracy);
    }
  };

  useEffect(() => {
    if (!isEdit) {
      getIniCurrentLocation();
    }
  }, []);

  const handleBranchChange = ({ target: { value } }) => {
    setAddBranch((prev) => ({
      ...prev,
      branchName: value,
    }));
  };

  useEffect(() => {
    if (map && circle) {
      circle.setMap(null); // Remove the previous circle from the map
    }

    if (map && center && radius > 0) {
      const newCircle = new window.google.maps.Circle({
        center: center,
        radius: radius,
        map: map,
        strokeColor: "#85929e",
        strokeWeight: 2,
        fillOpacity: 0.2,
        fillColor: "#85929e",
      });
      setCircle(newCircle);
    }
  }, [radius, center, map]);

  useEffect(() => {
    if (map && center && radius > 0) {
      const bounds = new window.google.maps.LatLngBounds();

      // Calculate Circle Boundaries
      const circleBounds = new window.google.maps.Circle({
        center: center,
        radius: radius,
      }).getBounds();

      if (circleBounds) {
        bounds.union(circleBounds);
        map.fitBounds(bounds); // Adjust map zoom based on bounds
      }
    }
  }, [radius, center, map]);

  const handleRadiusChange = ({ target: { value } }) => {
    if (value <= 1000) {
      if (value) {
        setRadius(parseInt(value));
        setAddBranch((prev) => ({
          ...prev,
          radius: parseInt(value),
        }));
      } else {
        setRadius(null);
        setAddBranch((prev) => ({
          ...prev,
          radius: null,
        }));
      }
    }
  };

  const getCurrentLocation = () => {
    getIniCurrentLocation();
  };

  const handleMarkerDrag = async (e) => {
    const response = await handleLatLngWithMarkerDrag(e);
    setCenter({ lat: response.lat, lng: response.lng });
    setAddBranch((prev) => ({
      ...prev,
      latitude: response.lat,
      longitude: response.lng,
      branchAddress: response.location,
    }));
    setInputValue(response.location);
  };

  const cancelActions = () => {
    setCenter({});
    setAddBranch({
      branchId: null,
      branchName: "",
      branchAddress: "",
      radius: null,
      latitude: null,
      longitude: null,
    });
    setRadius(null);
    setInputValue("");
  };

  const handleSubmit = (e) => {
    const form = e.currentTarget;
    e.preventDefault();
    e.stopPropagation();
    if (form.checkValidity() === false) {
      setValidated(true);
    } else {
      const data = {
        userId: user.user_id,
        branchName: addBranch.branchName,
        branchAddress: addBranch.branchAddress,
        radius: addBranch.radius,
        latitude: addBranch.latitude,
        longitude: addBranch.longitude,
      };
      dispatch(saveBranch(data));
    }
  };

  useEffect(() => {
    if (state.brnSuccess || state.brnError) {
      let isSuccess = true;
      state.brnSuccess ? (isSuccess = true) : (isSuccess = false);

      dispatch(initState());
      cancelActions();
      actionsDone(isSuccess, state.brnMessage);
    }
  }, [state.brnSuccess, state.brnError]);

  function debounce(func, delay) {
    let timeout;
    return function (...args) {
      const context = this;
      if (timeout) clearTimeout(timeout);
      timeout = setTimeout(() => {
        func.apply(context, args);
      }, delay);
    };
  }
  const fetchData = (query) => {
    axios
      .get(
        `https://api.olamaps.io/places/v1/autocomplete?input=${query}&api_key=dIgrC5vkcE8r4qaAoGEbwkGyZ2MGfdsu0BFR73kQ`
      )
      .then((res) => {
        const newArr = res.data.predictions?.map((row) => {
          let lng = row.geometry.location.lng;
          let lat = row.geometry.location.lat;
          return {
            place: row.description,
            center: { lng, lat },
          };
        });
        seOptions(newArr);
      })
      .catch((err) => {
        console.log(err);
      });
  };

  const debouncedFetchData = debounce(fetchData, 2000); // 500ms delay

  const handleInputChange = (e) => {
    setInputValue(e.target.value);
    setAddBranch({
      ...addBranch,
      branchAddress: "",
    });
    if (e.target.value === "") {
      setDropdownVisible(false);
    } else {
      debouncedFetchData(e.target.value);
      setDropdownVisible(true);
    }
  };

  const handleOptionSelect = (option) => {
    setInputValue(option.place);
    setCenter({ lat: option.center.lat, lng: option.center.lng });

    setAddBranch({
      ...addBranch,
      branchAddress: option.place,
      latitude: option.center.lat,
      longitude: option.center.lng,
    });
    setDropdownVisible(false);
  };

  const handleEditSubmit = (e) => {
    e.preventDefault();

    const data = {
      userId: user.user_id,
      branchId: addBranch.branchId,
      branchName: addBranch.branchName,
      branchAddress: addBranch.branchAddress,
      radius: addBranch.radius,
      latitude: addBranch.latitude,
      longitude: addBranch.longitude,
    };

    let d = {
      path: updateBranchPath,
      data,
    };
    dispatch(commonSaveData(d));
  };

  useEffect(() => {
    if (commonState.commonSuccess || commonState.commonError) {
      let isSuccess = true;
      commonState.commonSuccess ? (isSuccess = true) : (isSuccess = false);

      dispatch(initCommonState());
      cancelActions();
      actionsDone(isSuccess, commonState.commonMessage);
    }
  }, [commonState.commonSuccess, commonState.commonError]);

  const mapOptions = {
    streetViewControl: false,
    mapTypeControl: false,
    minZoom: 5,
    zoomControl: true,
    zoomControlOptions: {
      position: 6, // google.maps.ControlPosition.LEFT_BOTTOM
    },
    fullscreenControl: true,
    fullscreenControlOptions: {
      position: 1, // google.maps.ControlPosition.LEFT_TOP
    },
  };
  if (!isLoaded) return <div>Loading Map...</div>;

  const preSubmitBsDtl = () => {
    let elem = document.querySelector("#branchSubmitBtn");
    if (elem) {
      elem.click();
    }
  };

    const theme = localStorage.getItem("theme")

  return isLoaded ? (
    <>
      <DialogTitle className="dialog-title">
        <div className="dialog-title-icon">
          <span className="close-icon" onClick={handleCloseDialog}>
            X
          </span>
          <span className="title">
            {isEdit ? "Update Branch" : "Add Branch "}
          </span>
        </div>
        <button
          className="universal-btn"
          style={{ width: "70px" }}
          onClick={preSubmitBsDtl}
        >
          {isEdit ? "Update" : "Add"}
        </button>
      </DialogTitle>
      <DialogContent>
        <Form
          noValidate
          validated={validated}
          onSubmit={isEdit ? handleEditSubmit : handleSubmit}
        >
          <Row>
            <Col sm="6">
              <Form.Group className="mt-2">
                <Form.Label className="color-white">Branch Name </Form.Label>
                <Form.Control
                  type="text"
                  name="branchName"
                  value={addBranch.branchName}
                  placeholder="Enter Branch Name"
                  onChange={handleBranchChange}
                  className="universal-input-one"
                  required
                />
                <Form.Control.Feedback type={"invalid"}>
                  Enter branch name.
                </Form.Control.Feedback>
              </Form.Group>
            </Col>

            <Col sm="6">
              <Form.Group className="mt-2">
                <Form.Label className="color-white">Radius</Form.Label>
                <Form.Control
                  type="number"
                  name="radius"
                  value={radius}
                  onChange={handleRadiusChange}
                  placeholder="Enter Radius"
                  className="universal-input-one"
                  required
                />
                <Form.Control.Feedback type={"invalid"}>
                  Enter radius value.
                </Form.Control.Feedback>
              </Form.Group>
            </Col>

            <Col sm="12">
              <button
                type="button"
                className="universal-btn"
                onClick={getCurrentLocation}
                style={{ position: "relative", top: "25px", float: "right", zIndex: 2 }}
              >
                Get Address
              </button>
            </Col>

            <Col sm="12" style={{ position: "relative" }}>
              <Form.Group className="mt-2">
                <Form.Label className="color-white">Address</Form.Label>
                <Form.Control
                  as="textarea"
                  name="search"
                  placeholder="Search location"
                  value={inputValue}
                  onChange={handleInputChange}
                  style={{ textWrap: "wrap", height: "150px !important" }}
                  className="universal-input-one"
                />
                {dropdownVisible && options.length > 0 && (
                  <div style={{ backgroundColor: "red", position: "relative" }}>
                    <ul
                      className="search-dropdown"
                      style={{
                        listStyle: "none",
                        padding: 0,
                        margin: 0,
                        position: "absolute",
                        top: "1px",
                        left: 0,
                        right: 0,
                        height: "250px",
                        border: "1px solid #ccc",
                        borderRadius: "7px",
                        backgroundColor: "#010113",
                        color: "#888",
                        zIndex: 1000,
                        overflow: "scroll",
                      }}
                    >
                      {options.map((option, index) => (
                        <li
                          key={index}
                          onClick={() => handleOptionSelect(option)}
                          style={{
                            padding: "8px",
                            cursor: "pointer",
                            borderBottom:
                              options.length - 1 === index
                                ? "none"
                                : "1px solid #ccc",
                          }}
                        >
                          {option.place}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </Form.Group>
            </Col>

            <Col sm="12" className="mt-3 px-2" style={{ borderRadius: "30px", overflow: "hidden" }}>
              <GoogleMap
                mapContainerStyle={containerStyle}
                center={center}
                zoom={zoom}
                onLoad={(map) => setMap(map)}
                options={{
                  styles: theme == "dark" ? darkModeStyle : null,
                  disableDefaultUI: true,
                  mapOptions,
                }}
              >
                {/* Marker should always appear now */}
                {isLoaded && center && (
                  <Marker
                    key={Math.random()}
                    position={center}
                    icon={{
                      url: MarkerIcon,
                      scaledSize: new window.google.maps.Size(32, 42),
                    }}
                    draggable={true}
                    onDragEnd={(event) => {
                      handleMarkerDrag(event);
                    }}
                  />
                )}
              </GoogleMap>
            </Col>
          </Row>

          <Row style={{ padding: "0px" }} className="universal-bg-color">
            <Col
              sm="3"
              style={{ paddingLeft: "35px", paddingTop: "20px" }}
              className="universal-bg-color"
            >
              <Row className="universal-bg-color">
                {/* <Col sm="12">
                  <Form.Group className="mb-2" style={{ position: "relative" }}>
                    <Form.Label className="color-white">Address</Form.Label>
                    <Form.Control
                      as="textarea"
                      rows={3}
                      name={"branchAddress"}
                      value={addBranch.branchAddress}
                      required
                      readOnly
                      placeholder="Enter your address or click add location icon"
                      style={{ height: "90px", textWrap: "wrap" }}
                      className="universal-input-one"
                    />
                    <Tooltip title="Get current location" placement="top">
                      <IconButton
                        style={{
                          position: "absolute",
                          right: "5px",
                          top: "45%",
                          fontSize: "20px",
                          cursor: "pointer",
                          color: "skyblue",
                          zIndex: 999,
                        }}
                      >
                        <MdAddLocationAlt
                          style={{
                            cursor: "pointer",
                            color: "skyblue",
                          }}
                          className="pop-up-tooltip"
                          onClick={getCurrentLocation}
                        />
                      </IconButton>
                    </Tooltip>

                    <Form.Control.Feedback type="invalid">
                      Enter Address.
                    </Form.Control.Feedback>
                  </Form.Group>
                </Col> */}

                <Col sm="12">
                  <Button
                    type="submit"
                    autoFocus={false}
                    id="branchSubmitBtn"
                    color="white"
                    style={{ display: "none" }}
                  >
                    {isEdit ? "Update Branch" : "Save Branch"}
                  </Button>
                </Col>
              </Row>
            </Col>
          </Row>

          <ToastContainer
            position="top-right"
            autoClose={2000}
            className="toast-custom"
          />
        </Form>
      </DialogContent>
    </>
  ) : (
    "Loading..."
  );
}

const darkModeStyle = [
  {
    elementType: "geometry",
    stylers: [{ color: "#010113" }],
  },
  { elementType: "labels.icon", stylers: [{ visibility: "off" }] },
  {
    elementType: "labels.text.fill",
    stylers: [{ color: "#cfcfcf" }],
  },
  {
    elementType: "labels.text.stroke",
    stylers: [{ color: "#000000" }],
  },
  {
    featureType: "poi",
    elementType: "geometry",
    stylers: [{ color: "#2a2a2a" }],
  },
  {
    featureType: "poi.residential",
    elementType: "geometry",
    stylers: [{ visibility: "on" }], // enable residential buildings
  },
  {
    featureType: "road",
    elementType: "geometry",
    stylers: [{ color: "#444444" }],
  },
  {
    featureType: "road",
    elementType: "labels.text.fill",
    stylers: [{ color: "#a0a0a0" }],
  },
  {
    featureType: "water",
    elementType: "geometry",
    stylers: [{ color: "#000000" }],
  },
];

// const darkModeStyle = [
//   { elementType: "geometry", stylers: [{ color: "#212121" }] },
//   { elementType: "labels.icon", stylers: [{ visibility: "on" }] },
//   { elementType: "labels.text.fill", stylers: [{ color: "#757575" }] },
//   { elementType: "labels.text.stroke", stylers: [{ color: "#212121" }] },
//   {
//     featureType: "administrative",
//     elementType: "geometry",
//     stylers: [{ color: "#757575" }],
//   },
//   {
//     featureType: "poi",
//     elementType: "labels.text.fill",
//     stylers: [{ color: "#757575" }],
//   },
//   {
//     featureType: "road",
//     elementType: "geometry",
//     stylers: [{ color: "#383838" }],
//   },
//   {
//     featureType: "water",
//     elementType: "geometry",
//     stylers: [{ color: "#000000" }],
//   },
//   {
//     featureType: "water",
//     elementType: "labels.text.fill",
//     stylers: [{ color: "#3d3d3d" }],
//   },

//   {
//     featureType: "building",
//     elementType: "geometry",
//     stylers: [{ color: "#444444" }], // house building ka color
//   },
//   {
//     featureType: "poi.residential",
//     elementType: "labels.text.fill",
//     stylers: [{ color: "#ffffff" }], // house label text color
//   },
//   {
//     featureType: "poi.residential",
//     elementType: "labels.icon",
//     stylers: [{ visibility: "on" }], // icon visible rakhna
//   },

// ];

export default React.memo(MapComponent);
