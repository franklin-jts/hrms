import "./map.css";
import React, {
  useState,
  useEffect,
  useCallback,
  useRef,
  useMemo,
} from "react";
import {
  GoogleMap,
  useJsApiLoader,
  OverlayView,
  InfoWindow,
} from "@react-google-maps/api";
import { getAddressByLatLng, getFullAddressByLatLng } from "./MapFunction";
import { FaRegDotCircle } from "react-icons/fa";
import { AgGridReact } from "ag-grid-react";
import ProfileCard from "../ProfileCard/ProfileCard";
import { getInitials, getInitialColor, truncateString, CustomTooltip } from "../../services/commonServices";
import { useSelector } from "react-redux";

const API_KEY = process.env.REACT_APP_GOOGLE_API_KEY;

const darkModeStyle = [
  { elementType: "geometry", stylers: [{ color: "#010113" }] },
  { elementType: "labels.icon", stylers: [{ visibility: "off" }] },
  { elementType: "labels.text.fill", stylers: [{ color: "#757575" }] },
  { elementType: "labels.text.stroke", stylers: [{ color: "#212121" }] },
  {
    featureType: "administrative",
    elementType: "geometry",
    stylers: [{ color: "#757575" }],
  },
  {
    featureType: "poi",
    elementType: "labels.text.fill",
    stylers: [{ color: "#757575" }],
  },
  {
    featureType: "road",
    elementType: "geometry",
    stylers: [{ color: "#383838" }],
  },
  {
    featureType: "water",
    elementType: "geometry",
    stylers: [{ color: "#000000" }],
  },
  {
    featureType: "water",
    elementType: "labels.text.fill",
    stylers: [{ color: "#3d3d3d" }],
  },
];

const Map = ({
  centerPoint,
  markers = [],
  zoom,
  searchValue,
  width = "100%",
  height = "100%",
}) => {
  const themeStore = useSelector((state) => state.theme)
  const [isUserSelected, setIsUserSelected] = useState(false);
  const [center, setCenter] = useState(centerPoint);
  const [zoomLevel, setZoomLevel] = useState(zoom);
  const [map, setMap] = useState(null);
  const [hoveredMarker, setHoveredMarker] = useState(null);
  const [newMarkers, setNewMarkers] = useState([]);
  const [employee, setEmployee] = useState([]);

  const containerStyle = {
    width: width,
    height: height,
  };

  const { isLoaded } = useJsApiLoader({
    id: "google-map-script",
    googleMapsApiKey: API_KEY,
  });

  const mapRef = useRef(null);

  useEffect(() => {
    const updateMarkers = async () => {
      const updatedMarkers = await Promise.all(
        markers.map(async (marker) => {
          try {
            const address = await getAddressByLatLng(marker);
            return { ...marker, displayName: marker.name, address };
          } catch {
            return { ...marker, displayName: marker.name, address: "N/A" };
          }
        })
      );
      setNewMarkers(updatedMarkers);

      // Initially fit bounds
      if (mapRef.current && updatedMarkers.length > 0) {
        const bounds = new window.google.maps.LatLngBounds();
        updatedMarkers.forEach((marker) => bounds.extend(marker));
        mapRef.current.fitBounds(bounds, { padding: 50 });
      }
    };

    if (markers.length > 0) updateMarkers();

    setEmployee(markers);
  }, [markers]);

  

// ✅ fitBounds ko alag effect me rakho
useEffect(() => {
  if (mapRef.current && newMarkers.length > 0 && isLoaded) {
    const bounds = new window.google.maps.LatLngBounds();
    newMarkers.forEach((marker) => bounds.extend(marker));
    mapRef.current.fitBounds(bounds, { padding: 50 });
  }
}, [newMarkers, isLoaded]);



  const onLoad = useCallback((map) => {
    mapRef.current = map;
    setMap(map);
  }, []);

  const onUnmount = useCallback(() => {
    setMap(null);
  }, []);

  const isMarkerVisible = (marker) => {
    if (!map) return true;
    const bounds = map.getBounds();
    return (
      bounds &&
      bounds.contains(new window.google.maps.LatLng(marker.lat, marker.lng))
    );
  };

  const onZoomChanged = () => {
    if (map) {
      setZoomLevel(18);
    }
  };

  useEffect(() => {
    if (
      mapRef.current &&
      isUserSelected &&
      centerPoint &&
      !isNaN(centerPoint.lat) &&
      !isNaN(centerPoint.lng)
    ) {
      const newCenter = {
        lat: parseFloat(centerPoint.lat),
        lng: parseFloat(centerPoint.lng),
      };
      setZoomLevel(18);
      setCenter(newCenter);
    }
  }, [centerPoint, isUserSelected]);

  const handleMouseOver = (marker) => setHoveredMarker(marker);
  const handleMouseOut = () => setHoveredMarker(null);

  const [selectedKey, setSelectedKey] = useState(
    `${centerPoint?.lat}-${centerPoint?.lng}`
  );

  const heading = useMemo(
    () => [
      {
        headerName: "Employee Name",
        pinned: "left",
        width: 225,
        flex: 1,
        tooltipField: "name",         // 👈 data me `name` ka value show karega
        tooltipComponent: "customTooltip", // 👈 use custom tooltip
        cellRenderer: (rowData) => {
          return (
            <div className="d-flex align-items-center justify-content-start gap-2">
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
                  color: "white",
                  fontWeight: "bold",
                  fontSize: "12px",
                  backgroundColor: rowData.data.staffImage
                    ? ""
                    : getInitialColor(rowData.data.name),
                }}
              >
                {rowData.data.staffImage ? (
                  <img
                    src={rowData.data.staffImage}
                    style={{
                      width: "30px",
                      height: "30px",
                      borderRadius: "50%",
                    }}
                  />
                ) : (
                  getInitials(rowData.data.name)
                )}
              </div>
              <span>{truncateString(rowData.data.name)}</span>
            </div>
          );
        },
      },
      {
        headerName: "Employee ID",
        cellRenderer: (rowData) => {
          return (
            <span style={{ fontSize: "11px" }}>{rowData.data.employeeId}</span>
          );
        },
        width: "115px",
      },
      {
        headerName: "",
        cellRenderer: (rowData) => {
          return (
            <button
              className="universal-btn"
              style={{
                height: "25px",
                lineHeight: "5px",
                borderRadius: "7px",
                width: "95px",
                padding: "0 2px"
              }}
              onClick={() =>
                findLocation({
                  lat: rowData.data.lat,
                  lng: rowData.data.lng,
                  data: rowData.data,
                })
              }
            >
              <span className="font-size-10">
                Find Location
              </span>

            </button>
          );
        },
        flex: 1,
      },
    ],
    []
  );

  const againFind = (user) => {
    const userLocation = {
      lat: parseFloat(user.lat),
      lng: parseFloat(user.lng),
    };
    mapRef.current.panTo(userLocation);
    mapRef.current.setZoom(24);
    setIsUserSelected(true);
    setCenter(userLocation);
    setZoomLevel(18);

    setSelectedKey(`${userLocation?.lat}-${userLocation?.lng}`);
  };

  const [isLocationFind, setIsLocationFind] = useState(false);
  const [userDetails, setUserDetails] = useState({});
  const [location, setLocation] = useState({});

  const findLocation = async (user) => {
    setUserDetails(user.data);
    setLocation(await getFullAddressByLatLng({ lat: user.lat, lng: user.lng }));
    const userLocation = {
      lat: parseFloat(user.lat),
      lng: parseFloat(user.lng),
    };
    mapRef.current.panTo(userLocation);
    mapRef.current.setZoom(18);
    setIsUserSelected(true);
    setCenter(userLocation);
    setZoomLevel(18);
    setTimeout(() => {
      againFind(user);
    }, 100);
    setIsLocationFind(true);
  };

  // const [searchQuery, setSearchQuery] = useState(""); ̰

  // const searchValue
  useEffect(() => {
    // setSearchQuery(value);
    const filteredEmployees = markers.filter((v) =>
      v.name.toLowerCase().includes(searchValue.toLowerCase()) ||
      v.employeeId.toLowerCase().includes(searchValue.toLowerCase())
    );
    setEmployee(filteredEmployees);
  }, [searchValue]);

  // main components
  return isLoaded ? (
    <>
      {isLocationFind && (
        <div className="profile-card-container">
          <ProfileCard userDetails={userDetails} location={location} />
        </div>
      )}

      <div className="left-content p-2">
        <div
          className="ag-theme-quartz custom-grid"
          style={{
            height: "calc(100vh - 200px)",
            width: "100%",
            marginTop: "5px",
          }}
        >
          <AgGridReact
            rowData={Array.isArray(employee) ? employee : []}
            columnDefs={heading}
            tooltipShowDelay={0}
            frameworkComponents={{
              customTooltip: CustomTooltip, // 👈 register component
            }}
          />
        </div>
      </div>
      <div className="right-content">
        <GoogleMap
          mapContainerStyle={containerStyle}
          center={center}
          zoom={zoomLevel}
          onLoad={onLoad}
          onUnmount={onUnmount}
          options={{
            styles: themeStore.theme == "dark" ? darkModeStyle : null,
            disableDefaultUI: true,
            streetViewControl: false,
            mapTypeControl: false,
            zoomControl: true,
            zoomControlOptions: { position: 6 },
            fullscreenControl: true,
            fullscreenControlOptions: { position: 1 },
          }}
          onZoomChanged={onZoomChanged}
        >
          {newMarkers.map((marker, index) => {
            const markerKey = `${marker.lat}-${marker.lng}`;
            const isSelected = markerKey === selectedKey;

            return isMarkerVisible(marker) ? (
              <OverlayView
                key={index}
                position={{ lat: marker.lat, lng: marker.lng }}
                mapPaneName={OverlayView.OVERLAY_MOUSE_TARGET}
              >
                <div
                  className={isSelected ? "custom-marker up-index" : "custom-marker"}
                  style={{
                    transform: `translate(-50%, -100%)`,
                    borderRadius: "50%",
                    border: isSelected ? "3px solid #00ff00" : "none",
                    boxShadow: isSelected ? "0 0 10px #00ff00" : "none",
                    background:
                      "linear-gradient(to bottom, lightgray 0%, gray 46%, white 46%, white 54%, #fc8702 54%, #fc8702 100%)",
                  }}
                  onMouseOver={() => handleMouseOver(marker)}
                  onMouseOut={handleMouseOut}
                >
                  <div className="marker-container">
                    <img
                      src={
                        marker.staffImage
                          ? marker.staffImage
                          : "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTQEZrATmgHOi5ls0YCCQBTkocia_atSw0X-Q&s"
                      }
                      alt="marker-img"
                      className="marker-img"
                    />
                  </div>
                  <div className="marker-pointer">
                    <FaRegDotCircle
                      style={{
                        fontSize: "7px",
                        position: "absolute",
                        left: "-3px",
                      }}
                    />
                  </div>
                </div>
              </OverlayView>
            ) : null;
          })}

          {hoveredMarker && (
            <InfoWindow
              position={{ lat: hoveredMarker.lat, lng: hoveredMarker.lng }}
              options={{ pixelOffset: new window.google.maps.Size(0, -50) }}
            >
              <div
                style={{
                  padding: "10px",
                  maxWidth: "200px",
                  borderRadius: "10px",
                  backgroundColor: "#ffffff",
                  boxShadow: "0 4px 8px rgba(0, 0, 0, 0.2)",
                }}
              >
                <h4
                  style={{
                    fontSize: "16px",
                    color: "#333",
                    textAlign: "center",
                  }}
                >
                  {hoveredMarker.displayName}
                </h4>
                <p
                  style={{
                    margin: "0",
                    fontSize: "14px",
                    color: "#555",
                    textAlign: "center",
                  }}
                >
                  {hoveredMarker.address}
                </p>
              </div>
            </InfoWindow>
          )}
        </GoogleMap>
      </div>
    </>
  ) : (
    <></>
  );
};

export default React.memo(Map);
