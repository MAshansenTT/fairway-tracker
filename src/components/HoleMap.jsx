import { MapContainer, TileLayer, Marker, Polyline, Circle, useMap } from 'react-leaflet';
import L from 'leaflet';
import { useEffect, useMemo } from 'react';
import { distanceMetres, formatDistance } from '../utils/geo';

function MapUpdater({ center, zoom }) {
  const map = useMap();
  useEffect(() => {
    if (center) map.flyTo(center, zoom || map.getZoom(), { duration: 0.5 });
  }, [center, zoom, map]);
  return null;
}

function createShotIcon(number, color) {
  return L.divIcon({
    className: 'shot-marker',
    html: `<div style="width:24px;height:24px;background:${color};border-radius:50%;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:11px;color:white;border:2px solid white;box-shadow:0 2px 6px rgba(0,0,0,0.4)">${number}</div>`,
    iconSize: [24, 24],
    iconAnchor: [12, 12],
  });
}

const playerIcon = L.divIcon({
  className: '',
  html: '<div style="width:14px;height:14px;background:#3b82f6;border-radius:50%;border:3px solid white;box-shadow:0 0 8px rgba(59,130,246,0.6)"></div>',
  iconSize: [14, 14],
  iconAnchor: [7, 7],
});

const flagIcon = L.divIcon({
  className: '',
  html: '<div style="font-size:20px;line-height:1">&#9971;</div>',
  iconSize: [20, 20],
  iconAnchor: [4, 18],
});

export default function HoleMap({ hole, shots = [], playerPosition, distanceUnit = 'metres' }) {
  const greenCenter = hole.green;
  const center = playerPosition || greenCenter;

  const distToGreen = useMemo(() => {
    if (!playerPosition) return null;
    return distanceMetres(playerPosition[0], playerPosition[1], greenCenter[0], greenCenter[1]);
  }, [playerPosition, greenCenter]);

  const shotPath = useMemo(() => {
    const points = shots.filter((s) => s.position).map((s) => s.position);
    return points;
  }, [shots]);

  const shotColors = {
    tee: '#8b5cf6',
    fairway: '#22c55e',
    rough: '#eab308',
    bunker: '#f59e0b',
    green: '#10b981',
    penalty: '#ef4444',
  };

  return (
    <div className="relative w-full h-full">
      <MapContainer
        center={center}
        zoom={17}
        zoomControl={false}
        attributionControl={false}
        className="h-full w-full rounded-xl overflow-hidden"
      >
        <TileLayer
          url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
          maxZoom={19}
        />
        <MapUpdater center={center} zoom={17} />

        {/* Green marker */}
        <Marker position={greenCenter} icon={flagIcon} />
        <Circle
          center={greenCenter}
          radius={15}
          pathOptions={{ color: '#10b981', fillColor: '#10b981', fillOpacity: 0.2, weight: 1 }}
        />

        {/* Shot markers */}
        {shots.map((shot, i) =>
          shot.position ? (
            <Marker
              key={i}
              position={shot.position}
              icon={createShotIcon(i + 1, shotColors[shot.lie] || '#6b7280')}
            />
          ) : null
        )}

        {/* Shot path */}
        {shotPath.length > 1 && (
          <Polyline
            positions={shotPath}
            pathOptions={{ color: '#ffffff', weight: 2, opacity: 0.6, dashArray: '6 4' }}
          />
        )}

        {/* Player position */}
        {playerPosition && <Marker position={playerPosition} icon={playerIcon} />}
      </MapContainer>

      {/* Distance overlay */}
      {distToGreen !== null && (
        <div className="absolute top-3 left-1/2 -translate-x-1/2 z-[1000] bg-slate-900/90 backdrop-blur px-4 py-2 rounded-full">
          <div className="text-center">
            <div className="text-[10px] text-slate-400 uppercase tracking-wider">To Pin</div>
            <div className="text-xl font-bold text-white">{formatDistance(distToGreen, distanceUnit)}</div>
          </div>
        </div>
      )}

      {/* Hole info */}
      <div className="absolute bottom-3 left-3 z-[1000] bg-slate-900/90 backdrop-blur px-3 py-1.5 rounded-lg">
        <span className="text-emerald-400 font-bold text-sm">Hole {hole.number}</span>
        <span className="text-slate-400 text-sm ml-2">Par {hole.par}</span>
        <span className="text-slate-500 text-sm ml-2">{hole.tees?.white || ''}m</span>
      </div>
    </div>
  );
}
