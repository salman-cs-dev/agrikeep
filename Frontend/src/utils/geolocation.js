// Browser geolocation, used only to suggest the nearest supported Pakistani
// city — the raw coordinates are never stored or sent to the backend.
import { PAKISTAN_CITIES } from '@/data/pakistanCities'

export function getCurrentPosition(options = { enableHighAccuracy: true, timeout: 10000 }) {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('geolocation-unsupported'))
      return
    }
    navigator.geolocation.getCurrentPosition(resolve, reject, options)
  })
}

function toRadians(degrees) {
  return (degrees * Math.PI) / 180
}

function distanceKm(lat1, lng1, lat2, lng2) {
  const earthRadiusKm = 6371
  const dLat = toRadians(lat2 - lat1)
  const dLng = toRadians(lng2 - lng1)
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(lat1)) * Math.cos(toRadians(lat2)) * Math.sin(dLng / 2) ** 2
  return earthRadiusKm * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

export function findNearestCity(lat, lng) {
  return PAKISTAN_CITIES.reduce((nearest, city) => {
    const distance = distanceKm(lat, lng, city.lat, city.lng)
    return !nearest || distance < nearest.distance ? { ...city, distance } : nearest
  }, null)
}
