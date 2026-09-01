import { useEffect, useRef } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap, useMapEvents } from "react-leaflet";
import MarkerClusterGroup from "react-leaflet-cluster";
import L from "leaflet";
import { Station } from "@/lib/radio-service";
import { Button } from "@/components/ui/button";
import { Play } from "lucide-react";

import icon from "leaflet/dist/images/marker-icon.png";
import iconShadow from "leaflet/dist/images/marker-shadow.png";

let DefaultIcon = L.icon({ iconUrl: icon, shadowUrl: iconShadow, iconSize: [25, 41], iconAnchor: [12, 41] });
L.Marker.prototype.options.icon = DefaultIcon;

const createCustomIcon = () => {
  return L.divIcon({
    className: "custom-marker-icon",
    html: `<span class="pulse-ring"></span><div style="width:10px;height:10px;background:#fff;border-radius:50%;border:2px solid #333;box-shadow:0 0 8px rgba(255,255,255,0.3);"></div>`,
    iconSize: [16, 16],
    iconAnchor: [8, 8],
  });
};

interface RadioMapProps {
  stations: Station[];
  onStationSelect: (station: Station) => void;
  currentStation: Station | null;
  onBoundsChange?: (bounds: L.LatLngBounds) => void;
}

function MapEvents({ onBoundsChange }: { onBoundsChange?: (bounds: L.LatLngBounds) => void }) {
  const map = useMapEvents({
    moveend: () => { if (onBoundsChange) onBoundsChange(map.getBounds()); },
  });
  return null;
}

function MapUpdater({ center }: { center: [number, number] }) {
  const map = useMap();
  useEffect(() => { map.flyTo(center, 10, { duration: 1.5 }); }, [center, map]);
  return null;
}

export default function RadioMap({ stations, onStationSelect, currentStation, onBoundsChange }: RadioMapProps) {
  const customIcon = useRef(createCustomIcon());

  return (
    <div className="w-full h-full relative z-0">
      <MapContainer center={[20, 0]} zoom={3} className="w-full h-full" minZoom={2} maxBounds={[[-90, -180], [90, 180]]}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          maxZoom={19}
        />
        <MapEvents onBoundsChange={onBoundsChange} />
        <MarkerClusterGroup chunkedLoading maxClusterRadius={60} spiderfyOnMaxZoom showCoverageOnHover={false}>
          {stations.map((station) => (
            <Marker
              key={station.stationuuid}
              position={[station.geo_lat!, station.geo_long!]}
              icon={customIcon.current}
              eventHandlers={{ click: () => onStationSelect(station) }}
            >
              <Popup>
                <div className="p-1 min-w-[180px]">
                  <h3 className="font-bold text-sm mb-1">{station.name}</h3>
                  <p className="text-xs text-gray-400 mb-2">{station.country}</p>
                  <Button size="sm" className="w-full bg-white text-black hover:bg-gray-200" onClick={() => onStationSelect(station)}>
                    <Play className="w-3 h-3 mr-1" /> Play
                  </Button>
                </div>
              </Popup>
            </Marker>
          ))}
        </MarkerClusterGroup>
        {currentStation?.geo_lat && currentStation?.geo_long && (
          <MapUpdater center={[currentStation.geo_lat, currentStation.geo_long]} />
        )}
      </MapContainer>
    </div>
  );
}
