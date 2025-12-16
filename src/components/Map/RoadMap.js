import React, { useState, useCallback, useEffect, useRef } from "react";
import {
  GoogleMap,
  DirectionsRenderer,
  InfoWindow,
  useJsApiLoader,
  OverlayView,
  Marker,
} from "@react-google-maps/api";
import { FaRegDotCircle } from "react-icons/fa";
import "./map.css";
import { ImOffice } from "react-icons/im";
import { renderToStaticMarkup } from "react-dom/server";
import { getAddressByLatLng } from "./MapFunction";
import { useSelector } from "react-redux";

const API_KEY = process.env.REACT_APP_GOOGLE_API_KEY;
const MAX_WAYPOINTS = 23;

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

const MapWithDynamicPointNames = ({
  center,
  origin,
  destination,
  waypoints,
  radius,
  branchLat,
  branchLng,
  branchName,
}) => {
  const [mapCenter, setMapCenter] = useState(null);
  const [isOrigin, setIsOrigin] = useState(false);
  const [directionsResponses, setDirectionsResponses] = useState([]);
  const [branchAddresses, setBranchAddresses] = useState("");
  const [branchAddress, setBranchAddress] = useState("");
  const [markerAddress, setMarkerAddress] = useState("");
  const [markerLat, setMarkerLat] = useState(null);
  const [markerLng, setMarkerLng] = useState(null);

  const mapInstanceRef = useRef(null);
  const geocoderRef = useRef(null);
  const circleRef = useRef(null);
  const [isMapLoaded, setIsMapLoaded] = useState(false);
  const [count, setCount] = useState(0);

  const mapContainerStyle = { width: "100%", height: "100%" };
  const iconSVG = renderToStaticMarkup(<ImOffice size={24} color="#FF5722" />);

  const { isLoaded } = useJsApiLoader({
    id: "google-map-script",
    googleMapsApiKey: API_KEY,
  });
  const [map, setMap] = React.useState(null);

  const onMapLoad = useCallback((map) => {
    setMap(map);
    mapInstanceRef.current = map;
    geocoderRef.current = new window.google.maps.Geocoder();
    setIsMapLoaded(true);
  }, []);

  const splitWaypoints = (allWaypoints) => {
    const chunks = [];
    for (let i = 0; i < allWaypoints.length; i += MAX_WAYPOINTS) {
      chunks.push(allWaypoints.slice(i, i + MAX_WAYPOINTS));
    }
    return chunks;
  };
  
  useEffect(() => {
    if (!isLoaded) return;
    if (!origin || !destination) {
      setDirectionsResponses([]);
      setMapCenter(null);
      setIsOrigin(false);
      return;
    }

    const waypointChunks = splitWaypoints(waypoints || []);
    const service = new window.google.maps.DirectionsService();
    const bounds = new window.google.maps.LatLngBounds(); // ✅ Auto-Zoom के लिए Bounds

    const requests = waypointChunks.map((chunk, index) => {
      const chunkOrigin =
        index === 0
          ? { lat: parseFloat(origin.lat), lng: parseFloat(origin.lng) }
          : {
              lat: parseFloat(chunk[0].location.lat),
              lng: parseFloat(chunk[0].location.lng),
            };

      const chunkDestination =
        index === waypointChunks.length - 1
          ? {
              lat: parseFloat(destination.lat),
              lng: parseFloat(destination.lng),
            }
          : {
              lat: parseFloat(chunk[chunk.length - 1].location.lat),
              lng: parseFloat(chunk[chunk.length - 1].location.lng),
            };

      const chunkWaypoints =
        index === 0
          ? chunk.slice(0, chunk.length - 1)
          : chunk.slice(1, chunk.length - 1);

      return {
        origin: chunkOrigin,
        destination: chunkDestination,
        travelMode: "DRIVING",
        waypoints: chunkWaypoints,
        optimizeWaypoints: false, // ✅ Waypoints के Order को Maintain करेगा
      };
    });

    const fetchDirectionsPromises = requests.map(
      (request) =>
        new Promise((resolve, reject) => {
          service.route(request, (response, status) => {
            if (status === "OK") {
              resolve(response);

              // ✅ Origin को Bounds में Add करें
              bounds.extend(
                new window.google.maps.LatLng(
                  request.origin.lat,
                  request.origin.lng
                )
              );

              // ✅ Waypoints को Bounds में Add करें
              request.waypoints.forEach((wp) => {
                bounds.extend(
                  new window.google.maps.LatLng(
                    wp.location.lat,
                    wp.location.lng
                  )
                );
              });

              // ✅ Destination को Bounds में Add करें
              bounds.extend(
                new window.google.maps.LatLng(
                  request.destination.lat,
                  request.destination.lng
                )
              );

              // ✅ Map को Auto-Fit करें
              if (mapInstanceRef.current) {
                mapInstanceRef.current.fitBounds(bounds);
              }
            } else {
              reject(`Directions request failed with status: ${status}`);
            }
          });
        })
    );

    Promise.all(fetchDirectionsPromises)
      .then((responses) => {
        setDirectionsResponses(responses);
        setIsOrigin(true);
        setMapCenter({
          lat: parseFloat(center.lat),
          lng: parseFloat(center.lng),
        });
      })
      .catch((error) => console.error(error));
  }, [isLoaded, origin, destination, waypoints]);

  useEffect(() => {
    if (!center || (!center.lat && !center.lng)) {
      setMapCenter(null);
      setIsOrigin(false);
    } else {
      setMapCenter({
        lat: parseFloat(center.lat),
        lng: parseFloat(center.lng),
      });
    }
  }, [center]);

  const [isCircle, setIsCircle] = useState(false);
  useEffect(() => {
    if (circleRef.current) {
      circleRef.current.setMap(null);
      circleRef.current = null;
    }

    if (isMapLoaded && branchLat && branchLng && radius) {
      setTimeout(() => {
        const newCircle = new window.google.maps.Circle({
          center: { lat: parseFloat(branchLat), lng: parseFloat(branchLng) },
          radius: parseInt(radius, 10),
          map: mapInstanceRef.current,
          strokeColor: "#4285F4",
          strokeOpacity: 0.5,
          strokeWeight: 1,
          fillColor: "rgba(66, 133, 244, 0.3)",
          fillOpacity: 0.3,
        });
        circleRef.current = newCircle;
        setIsCircle(true);
      }, 300);
    }

    return () => {
      if (circleRef.current) {
        circleRef.current.setMap(null);
        circleRef.current = null;
      }
    };
  }, [radius, branchLat, branchLng, isMapLoaded]);

  const handleMouseOver = async (marker) => {
    const address = await getAddressByLatLng(marker);
    setMarkerLat(parseFloat(marker.lat));
    setMarkerLng(parseFloat(marker.lng));
    setMarkerAddress(address);
  };

  const handleMouseOut = () => {
    setMarkerLat(null);
    setMarkerLng(null);
    setMarkerAddress("");
  };

  const debounce = (func, delay) => {
    let timer;
    return (...args) => {
      clearTimeout(timer);
      timer = setTimeout(() => func(...args), delay);
    };
  };

  const debounceHandleMouseOver = debounce((position) => {
    handleMouseOver(position);
  }, 100);

  const debounceHandleMouseOut = debounce(() => {
    handleMouseOut();
  }, 100);

  const getBranchAddress = async (marker) => {
    setBranchAddress(branchName);
    const address = await getAddressByLatLng(marker);
    setBranchAddresses(address);
  };

  const resetBranchAddress = () => {
    setBranchAddress("");
  };

  const mapOptions = {
    streetViewControl: false,
    mapTypeControl: false,
    minZoom: 5,
    maxZoom: 20,
    zoomControl: true,
    zoomControlOptions: {
      position: 6,
    },
    fullscreenControl: true,
    fullscreenControlOptions: {
      position: 1,
    },
    draggable: true,
    scrollwheel: true,
    disableDefaultUI: true,
    clickableIcons: false,
  };

  const [mapZoom, setMapZoom] = useState(15);
  const onZoomChanged = () => {
    if (map) {
      setMapZoom(15);
    }
  };

  const makeBanchAsCenter = () => {
    if (count == 0) {
      setCount(1);
      setMapCenter({ lat: parseFloat(branchLat), lng: parseFloat(branchLng) });
    } else {
      setCount(0);
      setMapCenter({
        lat: parseFloat(center.lat),
        lng: parseFloat(center.lng),
      });
    }
  };
  
  const themeStore = useSelector((state) => state.theme)

  return isLoaded ? (
    <GoogleMap
      mapContainerStyle={mapContainerStyle}
      center={mapCenter}
      zoom={mapZoom}
      onLoad={onMapLoad}
      options={{ styles: themeStore.theme == "dark" ? darkModeStyle : null, disableDefaultUI: true, mapOptions }}
      onZoomChanged={onZoomChanged}
    >
      {directionsResponses.map((response, index) => (
        <DirectionsRenderer
          key={index}
          options={{
            directions: response,
            preserveViewport: true,
            suppressMarkers: true,
            polylineOptions: {
              strokeColor: "#019eff",
              strokeWeight: 5,
              strokeOpacity: 0.7,
            },
          }}
        />
      ))}

      {isOrigin && origin && origin.lat && origin.lng && (
        <>
          <OverlayView
            position={origin}
            mapPaneName={OverlayView.OVERLAY_MOUSE_TARGET}
            getPixelPositionOffset={(width, height) => ({
              x: -width / 2,
              y: -height,
            })}
          >
            <div
              className="custom-marker"
              style={{
                transform: "translate(-50%, -100%)",
                borderRadius: "50%",
                background:
                  "linear-gradient(to bottom, lightgray 0%, lightgray 46%, white 46%, white 54%, #fc8702 54%, #fc8702 100%)",
              }}
              onMouseOver={() =>
                debounceHandleMouseOver({
                  lat: parseFloat(origin.lat),
                  lng: parseFloat(origin.lng),
                })
              }
              onMouseOut={debounceHandleMouseOut}
            >
              <div className="marker-container">
                <img
                  src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTQEZrATmgHOi5ls0YCCQBTkocia_atSw0X-Q&s"
                  alt="marker"
                  className="marker-img"
                />
              </div>
              <div className="marker-pointer">
                <FaRegDotCircle
                  style={{
                    fontSize: "7px",
                    marginLeft: "-2.5px",
                    marginTop: "-7px",
                  }}
                />
              </div>
            </div>
          </OverlayView>

          <OverlayView
            position={destination}
            mapPaneName={OverlayView.OVERLAY_MOUSE_TARGET}
            getPixelPositionOffset={(width, height) => ({
              x: -width / 2,
              y: -height,
            })}
          >
            <div
              className="custom-marker"
              style={{
                transform: "translate(-50%, -100%)",
                borderRadius: "50%",
                background:
                  "linear-gradient(to bottom, black 0%, black 46%, white 46%, white 54%, #fc8702 54%, #fc8702 100%)",
              }}
              onMouseOver={() =>
                debounceHandleMouseOver({
                  lat: parseFloat(destination.lat),
                  lng: parseFloat(destination.lng),
                })
              }
              onMouseOut={debounceHandleMouseOut}
            >
              <div className="marker-container">
                <img
                  src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTQEZrATmgHOi5ls0YCCQBTkocia_atSw0X-Q&s"
                  alt="marker"
                  className="marker-img"
                />
              </div>
              <div className="marker-pointer">
                <FaRegDotCircle
                  style={{
                    fontSize: "7px",
                    marginLeft: "-2.5px",
                    marginTop: "-7px",
                  }}
                />
              </div>
            </div>
          </OverlayView>
        </>
      )}

      {isCircle && (
        <Marker
          position={{ lat: parseFloat(branchLat), lng: parseFloat(branchLng) }}
          icon={{
            url: `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(
              iconSVG
            )}`,
          }}
          onMouseOver={() =>
            getBranchAddress({
              lat: parseFloat(branchLat),
              lng: parseFloat(branchLng),
            })
          }
          onMouseOut={resetBranchAddress}
        />
      )}

      {branchAddress && (
        <InfoWindow
          position={{ lat: parseFloat(branchLat), lng: parseFloat(branchLng) }}
          options={{ pixelOffset: new window.google.maps.Size(0, -25) }}
        >
          <div
            style={{
              padding: "10px",
              paddingTop: "0px",
              maxWidth: "auto",
              borderRadius: "10px",
              backgroundColor: "#ffffff",
              boxShadow: "0 4px 8px rgba(0, 0, 0, 0.2)",
            }}
          >
            <h4
              style={{ fontSize: "16px", color: "#333", textAlign: "center" }}
            >
              📍 {branchAddress}
            </h4>
            <p
              style={{
                margin: "0",
                fontSize: "14px",
                color: "#555",
                textAlign: "center",
              }}
            >
              {branchAddresses}
            </p>
          </div>
        </InfoWindow>
      )}

      {markerAddress && (
        <InfoWindow
          position={{ lat: markerLat, lng: markerLng }}
          options={{ pixelOffset: new window.google.maps.Size(0, -25) }}
        >
          <div
            style={{
              padding: "10px",
              paddingTop: "0px",
              maxWidth: "auto",
              borderRadius: "10px",
              backgroundColor: "#ffffff",
              boxShadow: "0 4px 8px rgba(0, 0, 0, 0.2)",
            }}
          >
            <p
              style={{
                margin: "0",
                fontSize: "14px",
                color: "#555",
                textAlign: "center",
              }}
            >
              {markerAddress}
            </p>
          </div>
        </InfoWindow>
      )}

      {center.lat && (
        <div className="get-branch-location" onClick={makeBanchAsCenter}>
          {count == 0 ? "Locate Branch" : "Locate Employee"}
        </div>
      )}
    </GoogleMap>
  ) : (
    <></>
  );
};

export default MapWithDynamicPointNames;
