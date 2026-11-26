import { apiRequest } from './api'

export function getNearbyStations({
  latitude,
  longitude,
  radiusKm = 10,
  maxResults = 100,
}) {
  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    radius_km: String(radiusKm),
    max_results: String(maxResults),
  })
  return apiRequest(`/api/v1/stations/nearby?${params.toString()}`)
}
