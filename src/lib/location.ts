// ============================================================
// ReLoop — Location Utilities
// ============================================================

interface Coords { lat: number; lng: number }

export function haversineDistance(a: Coords, b: Coords): number {
  const R = 6371; // Earth radius in km
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const sinDLat = Math.sin(dLat / 2);
  const sinDLng = Math.sin(dLng / 2);
  const c =
    sinDLat * sinDLat +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * sinDLng * sinDLng;
  return R * 2 * Math.atan2(Math.sqrt(c), Math.sqrt(1 - c));
}

function toRad(deg: number) {
  return deg * (Math.PI / 180);
}

// Geocode a simple city name to approximate Pune-area coordinates
export function approximateCoordinates(location: string): Coords {
  const lower = location.toLowerCase();
  if (lower.includes('kothrud')) return { lat: 18.5074, lng: 73.8077 };
  if (lower.includes('hadapsar')) return { lat: 18.5089, lng: 73.9259 };
  if (lower.includes('baner')) return { lat: 18.5590, lng: 73.7868 };
  if (lower.includes('pimpri')) return { lat: 18.6298, lng: 73.7997 };
  if (lower.includes('wakad')) return { lat: 18.5985, lng: 73.7686 };
  if (lower.includes('viman nagar')) return { lat: 18.5679, lng: 73.9143 };
  if (lower.includes('hinjewadi')) return { lat: 18.5914, lng: 73.7380 };
  if (lower.includes('koregaon')) return { lat: 18.5362, lng: 73.8958 };
  if (lower.includes('aundh')) return { lat: 18.5637, lng: 73.8085 };
  if (lower.includes('deccan')) return { lat: 18.5146, lng: 73.8400 };
  if (lower.includes('shivajinagar')) return { lat: 18.5314, lng: 73.8446 };
  // Default: central Pune
  return { lat: 18.5204, lng: 73.8567 };
}
