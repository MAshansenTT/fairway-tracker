// Haversine distance in metres
export function distanceMetres(lat1, lon1, lat2, lon2) {
  const R = 6371000;
  const toRad = (d) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function metresToYards(m) {
  return Math.round(m * 1.09361);
}

export function formatDistance(metres, unit = 'metres') {
  if (unit === 'yards') return `${metresToYards(metres)}y`;
  return `${Math.round(metres)}m`;
}

export function getCurrentPosition(options = {}) {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Geolocation not supported'));
      return;
    }
    navigator.geolocation.getCurrentPosition(resolve, reject, {
      enableHighAccuracy: true,
      timeout: 10000,
      maximumAge: 5000,
      ...options,
    });
  });
}

export function watchPosition(callback, errorCallback) {
  if (!navigator.geolocation) return null;
  return navigator.geolocation.watchPosition(callback, errorCallback, {
    enableHighAccuracy: true,
    timeout: 15000,
    maximumAge: 3000,
  });
}
