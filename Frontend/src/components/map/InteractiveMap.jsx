import { useEffect, useMemo } from 'react'
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Circle,
  useMap,
  useMapEvents,
} from 'react-leaflet'
import L from 'leaflet'
import { Plus, Minus, Crosshair } from 'lucide-react'

function createPinIcon(color, size = 16, ring = false) {
  return L.divIcon({
    className: 'custom-map-pin',
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -size / 2],
    html: `<div style="
      width:${size}px;
      height:${size}px;
      border-radius:9999px;
      background:${color};
      border:2.5px solid #ffffff;
      box-shadow:${ring ? `0 0 0 4px ${color}33, ` : ''}0 2px 6px rgba(0,0,0,0.28);
    "></div>`,
  })
}

function MapController({ center, zoom }) {
  const map = useMap()

  useEffect(() => {
    if (!center) return
    map.flyTo([center.latitude, center.longitude], zoom || map.getZoom(), {
      duration: 0.65,
    })
  }, [center, zoom, map])

  return null
}

function MapClickListener({ onMapClick }) {
  useMapEvents({
    click(event) {
      if (onMapClick) {
        onMapClick({
          latitude: Number(event.latlng.lat.toFixed(6)),
          longitude: Number(event.latlng.lng.toFixed(6)),
        })
      }
    },
  })
  return null
}

function ZoomControls({ center, defaultZoom }) {
  const map = useMap()

  return (
    <div className="map-zoom-controls">
      <button
        type="button"
        onClick={() => map.zoomIn()}
        aria-label="Zoom in"
        title="Zoom in"
      >
        <Plus size={16} />
      </button>
      <button
        type="button"
        onClick={() => map.zoomOut()}
        aria-label="Zoom out"
        title="Zoom out"
      >
        <Minus size={16} />
      </button>
      {center && (
        <button
          type="button"
          onClick={() =>
            map.flyTo([center.latitude, center.longitude], defaultZoom, {
              duration: 0.5,
            })
          }
          aria-label="Center map on selected location"
          title="Center on selected site"
        >
          <Crosshair size={15} />
        </button>
      )}
    </div>
  )
}

const DEFAULT_CENTER = { latitude: 20.5937, longitude: 78.9629 }

function InteractiveMap({
  selectedLocation,
  stations = [],
  infrastructure = [],
  radiusMeters,
  onMapClick,
  height = 520,
}) {
  const center = selectedLocation || DEFAULT_CENTER
  const targetZoom = selectedLocation ? 13 : 4

  const icons = useMemo(
    () => ({
      selected: createPinIcon('#0f3d2e', 20, true),
      station: createPinIcon('#059669', 14, false),
      infra: createPinIcon('#d97706', 11, false),
    }),
    []
  )

  return (
    <div className="map-shell" style={{ height }}>
      <MapContainer
        center={[center.latitude, center.longitude]}
        zoom={targetZoom}
        zoomControl={false}
        style={{ width: '100%', height: '100%' }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <MapController
          center={selectedLocation}
          zoom={selectedLocation ? 13 : 4}
        />
        <MapClickListener onMapClick={onMapClick} />
        <ZoomControls center={selectedLocation} defaultZoom={13} />

        {selectedLocation && radiusMeters && (
          <Circle
            center={[selectedLocation.latitude, selectedLocation.longitude]}
            radius={radiusMeters}
            pathOptions={{
              color: '#059669',
              fillColor: '#10b981',
              fillOpacity: 0.08,
              weight: 1.5,
              dashArray: '5 5',
            }}
          />
        )}

        {selectedLocation && (
          <Marker
            position={[selectedLocation.latitude, selectedLocation.longitude]}
            icon={icons.selected}
          >
            <Popup>
              <div style={{ minWidth: 160 }}>
                <strong>{selectedLocation.name || 'Selected Location'}</strong>
                <div style={{ fontSize: 12, color: '#5b6e66', marginTop: 4 }}>
                  {Number(selectedLocation.latitude).toFixed(5)},{' '}
                  {Number(selectedLocation.longitude).toFixed(5)}
                </div>
              </div>
            </Popup>
          </Marker>
        )}

        {stations.map((station) => (
          <Marker
            key={`station-${station.station_id}`}
            position={[station.latitude, station.longitude]}
            icon={icons.station}
          >
            <Popup>
              <div style={{ minWidth: 190 }}>
                <strong>{station.station_name}</strong>
                <div style={{ fontSize: 12, color: '#5b6e66', marginTop: 3 }}>
                  {station.operator || 'EV Operator'}
                  {station.max_power_kw ? ` · ${station.max_power_kw} kW` : ''}
                </div>
                {station.distance_km !== null &&
                  station.distance_km !== undefined && (
                    <div style={{ fontSize: 12, marginTop: 3 }}>
                      Distance: {Number(station.distance_km).toFixed(2)} km
                    </div>
                  )}
              </div>
            </Popup>
          </Marker>
        ))}

        {infrastructure.map((place) => (
          <Marker
            key={`infra-${place.place_id}`}
            position={[place.latitude, place.longitude]}
            icon={icons.infra}
          >
            <Popup>
              <div style={{ minWidth: 180 }}>
                <strong>{place.name || 'Infrastructure Facility'}</strong>
                {place.address && (
                  <div style={{ fontSize: 12, color: '#5b6e66', marginTop: 3 }}>
                    {place.address}
                  </div>
                )}
                {place.distance_metres !== null &&
                  place.distance_metres !== undefined && (
                    <div style={{ fontSize: 12, marginTop: 3 }}>
                      Distance: {Math.round(place.distance_metres)} m
                    </div>
                  )}
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  )
}

export default InteractiveMap
