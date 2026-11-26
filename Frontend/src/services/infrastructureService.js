import { apiRequest } from './api'

export function getInfrastructureCategories() {
  return apiRequest('/api/v1/infrastructure/categories')
}

export function getNearbyInfrastructure({
  latitude,
  longitude,
  category,
  radius = 1000,
  pageSize = 100,
  maxPages = 1,
}) {
  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    category,
    radius: String(radius),
    page_size: String(pageSize),
    max_pages: String(maxPages),
  })
  return apiRequest(`/api/v1/infrastructure/nearby?${params.toString()}`)
}

export function getInfrastructureSummary({
  latitude,
  longitude,
  radius = 1000,
  pageSize = 100,
  maxPages = 1,
}) {
  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    radius: String(radius),
    page_size: String(pageSize),
    max_pages: String(maxPages),
  })
  return apiRequest(`/api/v1/infrastructure/summary?${params.toString()}`)
}
