import { apiRequest } from './api'

export function searchLocations({ query, limit = 6, country } = {}) {
  const params = new URLSearchParams({
    query: query.trim(),
    limit: String(limit),
  })
  if (country && country.trim().length === 2) {
    params.set('country', country.trim().toUpperCase())
  }
  return apiRequest(`/api/v1/locations/search?${params.toString()}`)
}

export function reverseGeocode({ latitude, longitude }) {
  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
  })
  return apiRequest(`/api/v1/locations/reverse?${params.toString()}`)
}
