import { PositionableFeature } from "ag-grid-community";

const fetchAddress = async (lat, lng) => {
  const apiKey = process.env.REACT_APP_GOOGLE_API_KEY;
  const url = `https://maps.googleapis.com/maps/api/geocode/json?latlng=${lat},${lng}&key=${apiKey}`;

  let location = null;
  try {
    const response = await fetch(url);
    const data = await response.json();

    if (data.status === "OK") {
      location = data.results[0].formatted_address;
    } else {
      console.error("Geocode error: ", data.status);
    }
  } catch (error) {
    console.error("Error fetching geocode:", error);
  }

  return location;
};

const currentLocation = () => {
  return new Promise( (resolve, reject) => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          resolve({
            location: await fetchAddress(position.coords.latitude, position.coords.longitude),
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            accuracy: position.coords.accuracy,
            success: true,
          });
        },
        (err) => {
          reject({
            success: false,
            error: err.message,
          });
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 0,
        }
      );
    } else {
      reject({
        success: false,
        error: "Geolocation is not supported by this browser.",
      });
    }
  });
};

const handleLatLngWithMarkerDrag = async (e) => {
  const lat = e.latLng.lat();
  const lng = e.latLng.lng();

  const response = await fetchAddress(lat, lng);
  const data = {
    location: response,
    lat,
    lng,
  };
  return data;
};



export default currentLocation;


export { handleLatLngWithMarkerDrag, currentLocation };
