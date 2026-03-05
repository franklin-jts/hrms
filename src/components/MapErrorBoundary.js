import React from 'react';

class MapErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Map Error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ 
          display: 'flex', 
          justifyContent: 'center', 
          alignItems: 'center', 
          height: '100%',
          background: '#1a1a1a',
          color: '#fff',
          flexDirection: 'column',
          padding: '20px',
          textAlign: 'center'
        }}>
          <h3 style={{ color: '#ff4444', marginBottom: '10px' }}>Map Load Error</h3>
          <p style={{ marginBottom: '20px', color: '#ccc' }}>
            Unable to load the map. This could be due to:
            <br />- Internet connection issues
            <br />- Google Maps API key problems
            <br />- Browser extension conflicts
          </p>
          <button 
            onClick={() => {
              this.setState({ hasError: false });
              window.location.reload();
            }}
            style={{
              padding: '10px 24px',
              background: '#8660F8',
              color: '#fff',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: '500',
              transition: 'background 0.3s',
              marginBottom: '10px'
            }}
            onMouseEnter={(e) => e.target.style.background = '#6B4FCC'}
            onMouseLeave={(e) => e.target.style.background = '#8660F8'}
          >
            Reload Page
          </button>
          <button 
            onClick={() => this.setState({ hasError: false })}
            style={{
              padding: '8px 20px',
              background: 'transparent',
              color: '#8660F8',
              border: '1px solid #8660F8',
              borderRadius: '6px',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: '500',
              transition: 'all 0.3s'
            }}
            onMouseEnter={(e) => {
              e.target.style.background = '#8660F8';
              e.target.style.color = '#fff';
            }}
            onMouseLeave={(e) => {
              e.target.style.background = 'transparent';
              e.target.style.color = '#8660F8';
            }}
          >
            Try Again
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

export default MapErrorBoundary;