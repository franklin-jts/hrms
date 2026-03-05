import React, { useEffect, useState } from 'react';
import { loadGoogleMapsAPI } from '../../utils/googleMapsLoader';

const MapWrapper = ({ children, fallback }) => {
  const [mapsLoaded, setMapsLoaded] = useState(false);
  const [loadError, setLoadError] = useState(null);

  useEffect(() => {
    const apiKey = process.env.REACT_APP_GOOGLE_MAPS_API_KEY || 'YOUR_API_KEY_HERE';
    
    loadGoogleMapsAPI(apiKey)
      .then(() => {
        setMapsLoaded(true);
      })
      .catch((error) => {
        console.error('Failed to load Google Maps:', error);
        setLoadError(error.message);
      });
  }, []);

  if (loadError) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '100%',
        background: '#1a1a1a',
        color: '#fff',
        flexDirection: 'column',
        padding: '20px'
      }}>
        <p style={{ color: '#ff4444' }}>Failed to load Google Maps: {loadError}</p>
      </div>
    );
  }

  if (!mapsLoaded) {
    return fallback || (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '100%',
        background: '#1a1a1a'
      }}>
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading Google Maps...</span>
        </div>
      </div>
    );
  }

  return children;
};

export default MapWrapper;