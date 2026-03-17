window.addEventListener('error', (event) => {
  if (event.message === 'Script error.' || event.message === 'Script error') {
    console.error(
      '[NaN Patch] Hidden Script Error intercepted.\n' +
      'This usually means NaN coords reached Google Maps.\n' +
      'Check the console for [NaN BLOCKED] warnings above this line.\n',
      event
    );
  }
});

// ── Patch Google Maps to block NaN and reveal the source ─────────────────
const patchGoogleMaps = () => {
  if (!window.google?.maps?.Map?.prototype) return false;
  if (window.google.maps.Map.prototype.__nanPatched__) return true;

  window.google.maps.Map.prototype.__nanPatched__ = true;

  // Patch setCenter
  const origSetCenter = window.google.maps.Map.prototype.setCenter;
  window.google.maps.Map.prototype.setCenter = function (latLng) {
    if (!latLng) return;
    const lat = typeof latLng.lat === 'function' ? latLng.lat() : latLng.lat;
    const lng = typeof latLng.lng === 'function' ? latLng.lng() : latLng.lng;
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
      console.error(
        '[NaN BLOCKED] setCenter received NaN coords:', { lat, lng },
        '\nCalling component stack:\n', new Error().stack
      );
      return; // block the crash
    }
    return origSetCenter.call(this, latLng);
  };

  // Patch setValues (used internally by Circle, Marker etc.)
  const origSetValues = window.google.maps.MVCObject.prototype.setValues;
  window.google.maps.MVCObject.prototype.setValues = function (vals) {
    if (vals?.center) {
      const lat = typeof vals.center.lat === 'function'
        ? vals.center.lat() : vals.center.lat;
      const lng = typeof vals.center.lng === 'function'
        ? vals.center.lng() : vals.center.lng;
      if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
        console.error(
          '[NaN BLOCKED] setValues received NaN center:', { lat, lng },
          '\nThis is coming from a Circle, Marker, or GoogleMap component.',
          '\nCalling stack:\n', new Error().stack
        );
        return; // block the crash
      }
    }
    return origSetValues.call(this, vals);
  };

  console.log('[NaN Patch] Google Maps patched — NaN coords will be blocked and logged.');
  return true;
};

// Try immediately, then poll until Maps loads
if (!patchGoogleMaps()) {
  const pollId = setInterval(() => {
    if (patchGoogleMaps()) clearInterval(pollId);
  }, 100);
  setTimeout(() => clearInterval(pollId), 30000);
}