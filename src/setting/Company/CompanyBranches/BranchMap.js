import "./Branches.css";
import MarkerIcon from "../../../assets/icons/location-position.png";
import React, { useState, useEffect, useCallback, useRef } from "react";
import { GoogleMap, useJsApiLoader, Marker } from "@react-google-maps/api";
import { Col, Form, Row } from "react-bootstrap";
import Button from "@mui/material/Button";
import { MdAddLocationAlt } from "react-icons/md";
import Tooltip from "@mui/material/Tooltip";
import { ToastContainer, toast } from "react-toastify";

import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";

import { currentLocation } from "../mapFunction";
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

// Dark mode styles for Google Maps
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
    featureType: "administrative",
    elementType: "geometry.stroke",
    stylers: [{ color: "#343434" }],
  },
  {
    featureType: "administrative.land_parcel",
    elementType: "labels",
    stylers: [{ visibility: "off" }],
  },
  {
    featureType: "administrative.land_parcel",
    elementType: "labels.text.fill",
    stylers: [{ color: "#aeaeae" }],
  },
  {
    featureType: "landscape.natural",
    elementType: "geometry",
    stylers: [{ color: "#1a1a1a" }],
  },
  {
    featureType: "poi",
    elementType: "geometry",
    stylers: [{ color: "#1f1f1f" }],
  },
  {
    featureType: "poi",
    elementType: "labels.text.fill",
    stylers: [{ color: "#8f8f8f" }],
  },
  {
    featureType: "poi.park",
    elementType: "geometry",
    stylers: [{ color: "#232323" }],
  },
  {
    featureType: "poi.park",
    elementType: "labels.text.fill",
    stylers: [{ color: "#6b6b6b" }],
  },
  {
    featureType: "poi.residential",
    elementType: "geometry",
    stylers: [{ visibility: "on", color: "#2a2a2a" }],
  },
  {
    featureType: "road",
    elementType: "geometry",
    stylers: [{ color: "#2c2c2c" }],
  },
  {
    featureType: "road",
    elementType: "labels",
    stylers: [{ visibility: "on" }],
  },
  {
    featureType: "road",
    elementType: "labels.text.fill",
    stylers: [{ color: "#8a8a8a" }],
  },
  {
    featureType: "road.arterial",
    elementType: "geometry",
    stylers: [{ color: "#373737" }],
  },
  {
    featureType: "road.highway",
    elementType: "geometry",
    stylers: [{ color: "#3c3c3c" }],
  },
  {
    featureType: "road.highway",
    elementType: "labels.text.fill",
    stylers: [{ color: "#8f8f8f" }],
  },
  {
    featureType: "road.local",
    elementType: "labels",
    stylers: [{ visibility: "on" }],
  },
  {
    featureType: "transit",
    elementType: "geometry",
    stylers: [{ color: "#2f2f2f" }],
  },
  {
    featureType: "transit.station",
    elementType: "labels.text.fill",
    stylers: [{ color: "#8f8f8f" }],
  },
  {
    featureType: "water",
    elementType: "geometry",
    stylers: [{ color: "#0a0a1a" }],
  },
  {
    featureType: "water",
    elementType: "labels.text.fill",
    stylers: [{ color: "#4e4e4e" }],
  },
];

function MapComponent({ isEdit, editingData, actionsDone, handleCloseDialog }) {
  const user = JSON.parse(localStorage.getItem("user_data")) || {};
  const dispatch = useDispatch();
  const state = useSelector((state) => state.branch);
  const commonState = useSelector((state) => state.common);
  const theme = localStorage.getItem("theme") || "light";

  const { isLoaded, loadError } = useJsApiLoader({
    googleMapsApiKey: process.env.REACT_APP_GOOGLE_API_KEY,
    libraries,
  });

  // Map related variables
  const [map, setMap] = useState(null);
  const [center, setCenter] = useState({ lat: 28.6139, lng: 77.2090 }); // Default to Delhi
  const [radius, setRadius] = useState("");
  const [zoom, setZoom] = useState(15);
  const [circle, setCircle] = useState(null);
  const [inputValue, setInputValue] = useState("");
  const [dropdownVisible, setDropdownVisible] = useState(false);
  const [options, setOptions] = useState([]);
  const [validated, setValidated] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [locationError, setLocationError] = useState(null);
  const [locationAccuracy, setLocationAccuracy] = useState(null);
  const [isGettingLocation, setIsGettingLocation] = useState(false);
  
  const [addBranch, setAddBranch] = useState({
    branchId: null,
    userId: user.user_id,
    branchName: "",
    branchAddress: "",
    radius: "",
    latitude: null,
    longitude: null,
    accuracy: null,
  });

  const mapOptions = {
    streetViewControl: false,
    mapTypeControl: false,
    minZoom: 5,
    zoomControl: true,
    zoomControlOptions: {
      position: window.google?.maps?.ControlPosition?.LEFT_BOTTOM || 6,
    },
    fullscreenControl: true,
    fullscreenControlOptions: {
      position: window.google?.maps?.ControlPosition?.LEFT_TOP || 1,
    },
    styles: theme === "dark" ? darkModeStyle : [],
    disableDefaultUI: false,
  };

  // Function to get detailed address from coordinates using Google Geocoding API
  const getDetailedAddress = useCallback(async (lat, lng) => {
    try {
      const response = await axios.get(
        `https://maps.googleapis.com/maps/api/geocode/json?latlng=${lat},${lng}&key=${process.env.REACT_APP_GOOGLE_API_KEY}`
      );

      if (response.data.results && response.data.results.length > 0) {
        // Look for the most precise result first
        const exactAddress = response.data.results.find(res => 
          res.geometry.location_type === "ROOFTOP" || 
          res.types.includes("street_address") ||
          res.types.includes("premise")
        );

        // Fallback to the first result if no rooftop found
        return exactAddress ? exactAddress.formatted_address : response.data.results[0].formatted_address;
      }
      return `${lat}, ${lng}`;
    } catch (error) {
      console.error("Error getting detailed address:", error);
      return `${lat}, ${lng}`;
    }
  }, []);

  // Update zoom when map changes
  useEffect(() => {
    if (map) {
      setZoom(map.getZoom());
      const zoomListener = map.addListener("zoom_changed", () => {
        setZoom(map.getZoom());
      });
      
      return () => {
        if (window.google?.maps?.event) {
          window.google.maps.event.removeListener(zoomListener);
        }
      };
    }
  }, [map]);

  // Initialize edit data
  useEffect(() => {
    if (isEdit && editingData) {
      const lat = parseFloat(editingData.latitude);
      const lng = parseFloat(editingData.longitude);
      const validLat = !isNaN(lat) ? lat : 28.6139;
      const validLng = !isNaN(lng) ? lng : 77.2090;
      const radiusValue = editingData.radius ? editingData.radius.toString() : "";
      
      setAddBranch({
        branchId: editingData.branchId || null,
        userId: user.user_id,
        branchName: editingData.branch_name || "",
        branchAddress: editingData.branch_address || "",
        radius: radiusValue,
        latitude: validLat,
        longitude: validLng,
        accuracy: null,
      });

      setCenter({
        lat: validLat,
        lng: validLng,
      });

      setRadius(radiusValue);
      setInputValue(editingData.branch_address || "");
    }
  }, [isEdit, editingData, user.user_id]);

  // Get current location with better accuracy options
  const getCurrentLocation = useCallback(() => {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error("Geolocation is not supported by your browser"));
        return;
      }

      // Try high accuracy first
      navigator.geolocation.getCurrentPosition(
        (position) => {
          resolve({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            accuracy: position.coords.accuracy,
          });
        },
        (error) => {
          // If high accuracy fails, try without high accuracy
          if (error.code === error.TIMEOUT || error.code === error.POSITION_UNAVAILABLE) {
            console.log("High accuracy failed, trying low accuracy...");
            
            navigator.geolocation.getCurrentPosition(
              (position) => {
                resolve({
                  latitude: position.coords.latitude,
                  longitude: position.coords.longitude,
                  accuracy: position.coords.accuracy,
                });
              },
              (error) => {
                reject(error);
              },
              {
                enableHighAccuracy: false,
                timeout: 10000,
                maximumAge: 60000,
              }
            );
          } else {
            reject(error);
          }
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 0,
        }
      );
    });
  }, []);

const getIniCurrentLocation = useCallback(async () => {
  try {
    setIsGettingLocation(true);
    setLocationError(null);
    
    const response = await getCurrentLocation();
    
    if (response && response.latitude && response.longitude) {
      const newCenter = { 
        lat: response.latitude, 
        lng: response.longitude 
      };
      
      setCenter(newCenter);
      setLocationAccuracy(response.accuracy);
      
      // Get detailed address from coordinates
      const detailedAddress = await getDetailedAddress(response.latitude, response.longitude);
      
      // Try to extract building/office name from address if available
      const addressParts = detailedAddress.split(',');
      let suggestedBranchName = addressParts[0].trim();
      
      // Don't override if it's just a number or too short
      if (suggestedBranchName.length < 3 || /^\d+$/.test(suggestedBranchName)) {
        suggestedBranchName = "";
      }
      
      setAddBranch((prev) => ({
        ...prev,
        latitude: response.latitude,
        longitude: response.longitude,
        branchAddress: detailedAddress,
        accuracy: response.accuracy,
        // Only set branch name if empty and we have a good suggestion
        branchName: prev.branchName || (suggestedBranchName || ""),
      }));
      setInputValue(detailedAddress);

      if (map) {
        map.panTo(newCenter);
      }
    }
  } catch (error) {
    console.error("Error getting location:", error);
    
    let errorMessage = "Failed to get current location. ";
    
    if (error.code === 1) {
      errorMessage += "Please enable location permissions and try again.";
    } else if (error.code === 2) {
      errorMessage += "Location information is unavailable. Please search for your address manually.";
    } else if (error.code === 3) {
      errorMessage += "Location request timed out. Please try again or search manually.";
    } else {
      errorMessage += "Please search for your address manually or drag the marker.";
    }
    
    setLocationError(errorMessage);
    toast.error(errorMessage);
  } finally {
    setIsGettingLocation(false);
  }
}, [map, getCurrentLocation, getDetailedAddress]); // Removed addressType from dependencies

  useEffect(() => {
    if (!isEdit && isLoaded) {
      setTimeout(() => {
        getIniCurrentLocation();
      }, 500);
    }
  }, [isEdit, isLoaded, getIniCurrentLocation]);

  // Handle circle drawing
  useEffect(() => {
    if (!window.google || !map) return;

    if (circle) {
      circle.setMap(null);
    }

    const radiusNum = parseInt(radius);
    if (center && !isNaN(radiusNum) && radiusNum > 0) {
      try {
        const newCircle = new window.google.maps.Circle({
          center: center,
          radius: radiusNum,
          map: map,
          strokeColor: "#4285F4",
          strokeWeight: 2,
          fillOpacity: 0.2,
          fillColor: "#4285F4",
        });
        setCircle(newCircle);
      } catch (error) {
        console.error("Error creating circle:", error);
      }
    }
  }, [radius, center, map]);

  // Fit bounds to show circle
  useEffect(() => {
    if (!window.google || !map || !center) return;

    const radiusNum = parseInt(radius);
    if (isNaN(radiusNum) || radiusNum <= 0) return;

    try {
      const bounds = new window.google.maps.LatLngBounds();
      const tempCircle = new window.google.maps.Circle({
        center: center,
        radius: radiusNum,
      });
      
      const circleBounds = tempCircle.getBounds();
      
      if (circleBounds) {
        bounds.union(circleBounds);
        map.fitBounds(bounds);
      }
    } catch (error) {
      console.error("Error fitting bounds:", error);
    }
  }, [radius, center, map]);

  const handleBranchChange = ({ target: { value } }) => {
    setAddBranch((prev) => ({
      ...prev,
      branchName: value,
    }));
  };

  const handleRadiusChange = (e) => {
    const value = e.target.value;
    
    // Allow empty value or numbers only
    if (value === "" || /^\d+$/.test(value)) {
      setRadius(value);
      setAddBranch((prev) => ({
        ...prev,
        radius: value,
      }));
      
      // Show warning if out of range
      if (value !== "") {
        const numValue = parseInt(value);
        if (numValue < 100) {
          toast.warning("Minimum radius is 100 meters");
        } else if (numValue > 5000) {
          toast.warning("Maximum radius is 5000 meters");
        }
      }
    }
  };

  const handleMarkerDrag = async (e) => {
    try {
      if (e && e.latLng) {
        const lat = e.latLng.lat();
        const lng = e.latLng.lng();
        
        if (!isNaN(lat) && !isNaN(lng)) {
          setCenter({ lat, lng });
          
          // Get detailed address for the new location
          const detailedAddress = await getDetailedAddress(lat, lng);
          
          setAddBranch((prev) => ({
            ...prev,
            latitude: lat,
            longitude: lng,
            branchAddress: detailedAddress,
          }));
          setInputValue(detailedAddress);
          
          setLocationAccuracy(null);
        }
      }
    } catch (error) {
      console.error("Error in marker drag:", error);
      toast.error("Error updating location");
    }
  };

  const cancelActions = () => {
    setAddBranch({
      branchId: null,
      userId: user.user_id,
      branchName: "",
      branchAddress: "",
      radius: "",
      latitude: null,
      longitude: null,
      accuracy: null,
    });
    setRadius("");
    setInputValue("");
    setValidated(false);
    setLocationAccuracy(null);
  };

  // Debounce function
  const debounce = (func, delay) => {
    let timeout;
    return function (...args) {
      if (timeout) clearTimeout(timeout);
      timeout = setTimeout(() => {
        func.apply(this, args);
      }, delay);
    };
  };

  // Use Google Places API
  const fetchData = async (query) => {
    if (!query || query.length < 3) return;
    
    try {
      const response = await axios.get(
        `https://maps.googleapis.com/maps/api/place/autocomplete/json?input=${query}&key=${process.env.REACT_APP_GOOGLE_API_KEY}`
      );
      
      const newArr = response.data.predictions?.map((prediction) => ({
        place: prediction.description,
        placeId: prediction.place_id,
      }));
      
      setOptions(newArr || []);
    } catch (error) {
      console.error("Error fetching places:", error);
      setOptions([]);
    }
  };

  // Function to get place details (lat/lng) when selected
  const getPlaceDetails = async (placeId) => {
    try {
      const response = await axios.get(
        `https://maps.googleapis.com/maps/api/place/details/json?place_id=${placeId}&key=${process.env.REACT_APP_GOOGLE_API_KEY}`
      );
      
      if (response.data.result && response.data.result.geometry) {
        const location = response.data.result.geometry.location;
        return {
          lat: location.lat,
          lng: location.lng,
          address: response.data.result.formatted_address,
        };
      }
    } catch (error) {
      console.error("Error getting place details:", error);
    }
    return null;
  };

  const debouncedFetchData = debounce(fetchData, 500);

  const handleInputChange = (e) => {
    const value = e.target.value;
    setInputValue(value);
    
    if (value.length >= 3) {
      debouncedFetchData(value);
      setDropdownVisible(true);
    } else {
      setDropdownVisible(false);
      setOptions([]);
    }
  };

  const handleOptionSelect = async (option) => {
    if (option && option.placeId) {
      const location = await getPlaceDetails(option.placeId);
      
      if (location) {
        setInputValue(location.address);
        setCenter({ lat: location.lat, lng: location.lng });
        setAddBranch({
          ...addBranch,
          branchAddress: location.address,
          latitude: location.lat,
          longitude: location.lng,
        });
        
        if (map) {
          map.panTo({ lat: location.lat, lng: location.lng });
        }
        
        setLocationAccuracy(null);
      } else {
        setInputValue(option.place);
        setAddBranch({
          ...addBranch,
          branchAddress: option.place,
        });
      }
      
      setDropdownVisible(false);
      setOptions([]);
    }
  };

  const handleSubmit = (e) => {
    const form = e.currentTarget;
    e.preventDefault();
    e.stopPropagation();
    
    if (form.checkValidity() === false) {
      setValidated(true);
      return;
    }
    
    if (!addBranch.latitude || !addBranch.longitude) {
      toast.error("Please select a location on the map");
      return;
    }
    
    if (!addBranch.radius || addBranch.radius === "") {
      toast.error("Please enter a radius");
      return;
    }
    
    const radiusNum = parseInt(addBranch.radius);
    if (isNaN(radiusNum) || radiusNum < 100 || radiusNum > 5000) {
      toast.error("Please enter a valid radius between 100 and 5000 meters");
      return;
    }
    
    setIsLoading(true);
    
    const data = {
      userId: user.user_id,
      branchName: addBranch.branchName,
      branchAddress: addBranch.branchAddress,
      radius: radiusNum,
      latitude: addBranch.latitude,
      longitude: addBranch.longitude,
    };
    
    dispatch(saveBranch(data));
  };

  useEffect(() => {
    if (state.brnSuccess || state.brnError) {
      setIsLoading(false);
      const isSuccess = state.brnSuccess ? true : false;
      dispatch(initState());
      cancelActions();
      actionsDone(isSuccess, state.brnMessage);
    }
  }, [state.brnSuccess, state.brnError, dispatch, actionsDone]);

  const handleEditSubmit = (e) => {
    e.preventDefault();
    
    if (!addBranch.branchName) {
      toast.error("Please enter branch name");
      return;
    }
    
    if (!addBranch.branchAddress) {
      toast.error("Please enter branch address");
      return;
    }
    
    if (!addBranch.radius || addBranch.radius === "") {
      toast.error("Please enter a radius");
      return;
    }
    
    const radiusNum = parseInt(addBranch.radius);
    if (isNaN(radiusNum) || radiusNum < 100 || radiusNum > 5000) {
      toast.error("Please enter a valid radius between 100 and 5000 meters");
      return;
    }
    
    if (!addBranch.latitude || !addBranch.longitude) {
      toast.error("Please select a location on the map");
      return;
    }
    
    setIsLoading(true);
    
    const data = {
      userId: user.user_id,
      branchId: addBranch.branchId,
      branchName: addBranch.branchName,
      branchAddress: addBranch.branchAddress,
      radius: radiusNum,
      latitude: addBranch.latitude,
      longitude: addBranch.longitude,
    };
    
    const d = {
      path: updateBranchPath,
      data,
    };
    dispatch(commonSaveData(d));
  };

  useEffect(() => {
    if (commonState.commonSuccess || commonState.commonError) {
      setIsLoading(false);
      const isSuccess = commonState.commonSuccess ? true : false;
      dispatch(initCommonState());
      cancelActions();
      actionsDone(isSuccess, commonState.commonMessage);
    }
  }, [commonState.commonSuccess, commonState.commonError, dispatch, actionsDone]);

  const preSubmitBsDtl = () => {
    const elem = document.querySelector("#branchSubmitBtn");
    if (elem) {
      elem.click();
    }
  };

  if (loadError) {
    return (
      <div className="p-4 text-center">
        <h3>Error loading Google Maps</h3>
        <p>Please check your API key and try again.</p>
        <Button onClick={handleCloseDialog} variant="contained">Close</Button>
      </div>
    );
  }

  if (!isLoaded) {
    return (
      <div className="p-4 text-center">
        <h3>Loading Map...</h3>
      </div>
    );
  }

  return (
    <>
      <DialogTitle className="dialog-title">
        <div className="dialog-title-icon">
          <span className="close-icon" onClick={handleCloseDialog}>
            ✕
          </span>
          <span className="title">
            {isEdit ? "Update Branch" : "Add Branch"}
          </span>
        </div>
        <button
          className="universal-btn"
          style={{ width: "70px" }}
          onClick={preSubmitBsDtl}
          disabled={isLoading || isGettingLocation}
        >
          {isLoading ? "Saving..." : (isEdit ? "Update" : "Add")}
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
                <Form.Label className="color-white">Branch Name *</Form.Label>
                <Form.Control
                  type="text"
                  name="branchName"
                  value={addBranch.branchName}
                  placeholder="Enter Branch Name"
                  onChange={handleBranchChange}
                  className="universal-input-one"
                  required
                  disabled={isLoading}
                />
                <Form.Control.Feedback type="invalid">
                  Enter branch name.
                </Form.Control.Feedback>
              </Form.Group>
            </Col>

            <Col sm="6">
              <Form.Group className="mt-2">
                <Form.Label className="color-white">Radius (meters) *</Form.Label>
                <Form.Control
                  type="text"
                  name="radius"
                  value={radius}
                  onChange={handleRadiusChange}
                  placeholder="Enter Radius (100-5000m)"
                  className="universal-input-one"
                  required
                  disabled={isLoading}
                />
                <Form.Control.Feedback type="invalid">
                  Enter radius value (100-5000 meters).
                </Form.Control.Feedback>
                <Form.Text className="text-muted">
                  Enter a number between 100 and 5000 meters
                </Form.Text>
              </Form.Group>
            </Col>

            <Col sm="12">
              <Tooltip title="Get current location">
                <button
                  type="button"
                  className="universal-btn"
                  onClick={getIniCurrentLocation}
                  style={{ 
                    position: "relative", 
                    top: "25px", 
                    float: "right", 
                    zIndex: 2,
                    opacity: (isLoading || isGettingLocation) ? 0.7 : 1
                  }}
                  disabled={isLoading || isGettingLocation}
                >
                  <MdAddLocationAlt size={20} style={{ marginRight: "5px" }} />
                  {isGettingLocation ? "Getting Location..." : "Get Current Location"}
                </button>
              </Tooltip>
            </Col>

            <Col sm="12" style={{ position: "relative" }}>
              <Form.Group className="mt-2">
                <Form.Label className="color-white">Address *</Form.Label>
                <Form.Control
                  as="textarea"
                  name="search"
                  placeholder="Search or enter address"
                  value={inputValue}
                  onChange={handleInputChange}
                  style={{ 
                    resize: "vertical",
                    minHeight: "80px",
                    maxHeight: "150px"
                  }}
                  className="universal-input-one"
                  required
                  disabled={isLoading}
                  rows={3}
                />
                <Form.Control.Feedback type="invalid">
                  Enter branch address.
                </Form.Control.Feedback>
                
                {dropdownVisible && options.length > 0 && (
                  <ul
                    className="search-dropdown"
                    style={{
                      listStyle: "none",
                      padding: "8px 0",
                      margin: 0,
                      position: "absolute",
                      top: "100%",
                      left: "12px",
                      right: "12px",
                      maxHeight: "250px",
                      border: "1px solid #444",
                      borderRadius: "4px",
                      backgroundColor: theme === "dark" ? "#1a1a1a" : "#fff",
                      color: theme === "dark" ? "#fff" : "#333",
                      zIndex: 1000,
                      overflow: "auto",
                      boxShadow: "0 4px 6px rgba(0,0,0,0.1)",
                    }}
                  >
                    {options.map((option, index) => (
                      <li
                        key={option.placeId || index}
                        onClick={() => handleOptionSelect(option)}
                        style={{
                          padding: "10px 16px",
                          cursor: "pointer",
                          borderBottom: options.length - 1 === index
                            ? "none"
                            : "1px solid #444",
                          transition: "background-color 0.2s",
                        }}
                        onMouseEnter={(e) => {
                          e.target.style.backgroundColor = theme === "dark" ? "#333" : "#f0f0f0";
                        }}
                        onMouseLeave={(e) => {
                          e.target.style.backgroundColor = "transparent";
                        }}
                      >
                        {option.place}
                      </li>
                    ))}
                  </ul>
                )}
              </Form.Group>
            </Col>

            {locationError && (
              <Col sm="12" className="mt-2">
                <div className="alert alert-warning">
                  {locationError}
                </div>
              </Col>
            )}

            {locationAccuracy > 0 && (
              <Col sm="12" className="mt-2">
                <div className={`alert ${locationAccuracy > 100 ? 'alert-info' : 'alert-success'}`}>
                  <strong>📍 Location Accuracy:</strong> {Math.round(locationAccuracy)} meters
                  {locationAccuracy > 100 && (
                    <span> - Drag marker for better precision</span>
                  )}
                </div>
              </Col>
            )}

            <Col sm="12" className="mt-3 px-2" style={{ borderRadius: "8px", overflow: "hidden" }}>
              <GoogleMap
                mapContainerStyle={containerStyle}
                center={center}
                zoom={zoom}
                onLoad={(map) => setMap(map)}
                options={mapOptions}
              >
                {center && center.lat && center.lng && (
                  <Marker
                    position={center}
                    icon={{
                      url: MarkerIcon,
                      scaledSize: window.google ? new window.google.maps.Size(32, 42) : undefined,
                    }}
                    draggable={!isLoading}
                    onDragEnd={handleMarkerDrag}
                  />
                )}
              </GoogleMap>
            </Col>

            <Col sm="12" className="mt-2 text-muted">
              <small>📍 Drag the marker to adjust location precisely</small>
            </Col>
          </Row>

          <Button
            type="submit"
            id="branchSubmitBtn"
            style={{ display: "none" }}
          >
            Submit
          </Button>
        </Form>
      </DialogContent>

      <ToastContainer
        position="top-right"
        autoClose={2000}
        className="toast-custom"
      />
    </>
  );
}

export default React.memo(MapComponent);