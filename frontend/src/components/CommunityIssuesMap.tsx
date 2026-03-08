import React from 'react';
import { MapContainer, Marker, Popup, TileLayer } from 'react-leaflet';
import L from 'leaflet';
import { CommunityIssue, Coordinates } from '../types';

const markerIcon = new L.Icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

interface CommunityIssuesMapProps {
  issues: CommunityIssue[];
  userCoordinates: Coordinates | null;
  onSelectIssue: (issueId: string) => void;
}

export function CommunityIssuesMap({
  issues,
  userCoordinates,
  onSelectIssue,
}: CommunityIssuesMapProps): React.JSX.Element {
  const fallbackCenter: Coordinates = { latitude: 12.9716, longitude: 77.5946 };

  const center: [number, number] = userCoordinates
    ? [userCoordinates.latitude, userCoordinates.longitude]
    : [issues[0]?.coordinates.latitude || fallbackCenter.latitude, issues[0]?.coordinates.longitude || fallbackCenter.longitude];

  return (
    <MapContainer center={center} zoom={12} className="leaflet-map" scrollWheelZoom>
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      {issues.map((issue) => (
        <Marker
          key={issue.id}
          position={[issue.coordinates.latitude, issue.coordinates.longitude]}
          icon={markerIcon}
          eventHandlers={{
            click: () => onSelectIssue(issue.id),
          }}
        >
          <Popup>
            <strong>{issue.title}</strong>
            <br />
            {issue.location}
          </Popup>
        </Marker>
      ))}

      {userCoordinates && (
        <Marker
          position={[userCoordinates.latitude, userCoordinates.longitude]}
          icon={new L.DivIcon({
            className: 'user-location-marker',
            html: '<span></span>',
            iconSize: [14, 14],
          })}
        >
          <Popup>Your current location</Popup>
        </Marker>
      )}
    </MapContainer>
  );
}
