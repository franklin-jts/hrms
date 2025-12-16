import React, { useState } from "react";
// icons
import {
  GoogleMap,
  useJsApiLoader,
  Marker,
  Circle,
  InfoWindow,
} from "@react-google-maps/api";
import { getAddressByLatLng } from "./MapFunction";
import { ImOffice } from "react-icons/im";
import { renderToStaticMarkup } from "react-dom/server";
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
  center,
  radius = 1000,
  lat,
  lng,
  name,
  isMapOnly = false,
  zoom = 15,
  width = "100%",
  height = "100%",
}) => {
  const iconSVG = renderToStaticMarkup(<ImOffice size={24} color="#FF5722" />);
  const [branchAddresses, setBranchAddresses] = useState("");
  const [branchAddress, setBranchAddress] = useState("");
  const [mapLoaded, setMapLoaded] = useState(false);

  const containerStyle = {
    width: width,
    height: height,
  };

  const { isLoaded } = useJsApiLoader({
    id: "google-map-script",
    googleMapsApiKey: API_KEY,
  });

  const [map, setMap] = React.useState(null);

  const onLoad = React.useCallback(function callback(map) {
    setMap(map);
    setMapLoaded(true);
  }, []);

  const onUnmount = React.useCallback(function callback(map) {
    setMap(null);
    setMapLoaded(false);
  }, []);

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
  const getBranchAddress = async (marker) => {
    setBranchAddress(name);
    const address = await getAddressByLatLng(marker);
    setBranchAddresses(address);
  };
  const resetBranchAddress = () => {
    setBranchAddress("");
  };

  const themeStore = useSelector((state) => state.theme)

  return isLoaded ? (
    <GoogleMap
      mapContainerStyle={containerStyle}
      center={{ lat: parseFloat(lat), lng: parseFloat(lng) }}
      zoom={zoom}
      onLoad={onLoad}
      onUnmount={onUnmount}
      options={{ styles: themeStore.theme == "dark" ? darkModeStyle : null, disableDefaultUI: true, mapOptions }}
    >
      <>
        {mapLoaded && (
          <Circle
            center={{ lat: parseFloat(lat), lng: parseFloat(lng) }}
            radius={parseInt(radius)}
            options={{
              strokeColor: "#4B0082",
              strokeOpacity: 0.8,
              strokeWeight: 2,
              fillColor: "#E6E6FA",
              fillOpacity: 0.35,
            }}
          />
        )}

        {isMapOnly ? (
          <Marker
            position={{ lat: parseFloat(lat), lng: parseFloat(lng) }}
            onMouseOver={() =>
              getBranchAddress({ lat: parseFloat(lat), lng: parseFloat(lng) })
            }
            onMouseOut={resetBranchAddress}
          />
        ) : (
          <Marker
            position={{ lat: parseFloat(lat), lng: parseFloat(lng) }}
            icon={{
              url: `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(
                iconSVG
              )}`,
            }}
            onMouseOver={() =>
              getBranchAddress({ lat: parseFloat(lat), lng: parseFloat(lng) })
            }
            onMouseOut={resetBranchAddress}
          />
        )}

        {branchAddress && (
          <InfoWindow
            position={{ lat: parseFloat(lat), lng: parseFloat(lng) }}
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
                {branchAddress}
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
      </>
    </GoogleMap>
  ) : (
    <></>
  );
};

export default React.memo(Map);
