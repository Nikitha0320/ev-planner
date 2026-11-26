import { apiRequest } from './api'

export function getTrafficInfo({ latitude, longitude }) {
  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
  })
  return apiRequest(`/api/v1/traffic?${params.toString()}`)
}

export function analyzeSite({ name, latitude, longitude }) {
  return apiRequest('/api/v1/analysis', {
    method: 'POST',
    body: {
      name: name || 'Candidate site',
      latitude,
      longitude,
    },
  })
}

export function compareSites(sites) {
  return apiRequest('/api/v1/compare', {
    method: 'POST',
    body: {
      sites: sites.map((site) => ({
        name: site.name || 'Candidate site',
        latitude: Number(site.latitude),
        longitude: Number(site.longitude),
      })),
    },
  })
}
