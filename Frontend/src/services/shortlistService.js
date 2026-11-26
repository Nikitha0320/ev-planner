import { apiRequest } from './api'

export function getShortlist() {
  return apiRequest('/api/v1/shortlist', {
    auth: true,
  })
}

export function saveToShortlist({ name, latitude, longitude }) {
  return apiRequest('/api/v1/shortlist', {
    method: 'POST',
    auth: true,
    body: {
      name: name.trim(),
      latitude: Number(latitude),
      longitude: Number(longitude),
    },
  })
}

export function removeFromShortlist(id) {
  return apiRequest(`/api/v1/shortlist/${id}`, {
    method: 'DELETE',
    auth: true,
  })
}
