// GoogleMapsContext.js
import React, { createContext } from "react";
import { useJsApiLoader } from "@react-google-maps/api";

const API_KEY = process.env.REACT_APP_GOOGLE_API_KEY;

export const GoogleMapsContext = createContext();

export const IsMapLoaded = ({ children }) => {
    const { isLoaded } = useJsApiLoader({
        id: "google-map-script",
        googleMapsApiKey: API_KEY,
    });

    return (
        <GoogleMapsContext.Provider value={{ isLoaded }}>
            {children}
        </GoogleMapsContext.Provider>
    );
};
