import { apiRequest } from './api'

export function getPreferences() {
  return apiRequest('/api/v1/preferences', {
    auth: true,
  })
}

export function updatePreferences({
  charger_type,
  coverage_gap,
  commercial_facilities,
  road_proximity,
}) {
  return apiRequest('/api/v1/preferences', {
    method: 'PUT',
    auth: true,
    body: {
      charger_type,
      coverage_gap: Number(coverage_gap),
      commercial_facilities: Number(commercial_facilities),
      road_proximity: Number(road_proximity),
    },
  })
}
