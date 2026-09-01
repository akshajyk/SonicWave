import { useEffect, useRef } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap, useMapEvents } from "react-leaflet";
import MarkerClusterGroup from "react-leaflet-cluster";
import L from "leaflet";
import { Station } from "@/lib/radio-service";
import { Badge } from "@/components/ui/badge";
import { Play, Signal } from "lucide-react";
import { Button } from "@/components/ui/button";

import icon from "leaflet/dist/images/marker-icon.png";
import iconShadow from "leaflet/dist/images/marker-shadow.png";

let DefaultIcon = L.icon({
  iconUrl: icon,
  shadowUrl: iconShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

L.Marker.prototype.options.icon = DefaultIcon;

const createCustomIcon = () => {
  return L.divIcon({
    className: "custom-marker-icon",
    html: `<span class="pulse-ring"></span><div class="w-4 h-4 rounded-full border-2 border-primary shadow-[0_0_12px_hsla(175,100%,50%,0.4)]" style="background: hsl(175, 100%, 50%);"></div>`,
    iconSize: [24, 24],
    iconAnchor: [12, 12],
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
    moveend: () => {
      if (onBoundsChange) {
        onBoundsChange(map.getBounds());
      }
    },
  });
  return null;
}

function MapUpdater({ center }: { center: [number, number] }) {
  const map = useMap();
  useEffect(() => {
    map.flyTo(center, 10, { duration: 1.5 });
  }, [center, map]);
  return null;
}

export default function RadioMap({ stations, onStationSelect, currentStation, onBoundsChange }: RadioMapProps) {
  const customIcon = useRef(createCustomIcon());

  return (
    <div className="w-full h-full relative z-0">
      <MapContainer
        center={[20, 0]}
        zoom={3}
        className="w-full h-full"
        minZoom={2}
        maxBounds={[[-90, -180], [90, 180]]}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
          opacity={0.95}
          maxZoom={19}
        />
        
        <MapEvents onBoundsChange={onBoundsChange} />

        <MarkerClusterGroup
          chunkedLoading
          maxClusterRadius={60}
          spiderfyOnMaxZoom={true}
          showCoverageOnHover={false}
        >
          {stations.map((station) => (
            <Marker
              key={station.stationuuid}
              position={[station.geo_lat!, station.geo_long!]}
              icon={customIcon.current}
              eventHandlers={{
                click: () => onStationSelect(station),
              }}
            >
              <Popup className="custom-popup">
                <div className="p-2 min-w-[200px]">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-display font-bold text-lg leading-tight pr-2 text-foreground">{station.name}</h3>
                    {station.countrycode && (
                      <img 
                        src={`https://flagcdn.com/24x18/${station.countrycode.toLowerCase()}.png`}
                        alt={station.country}
                        className="rounded-sm"
                      />
                    )}
                  </div>
                  
                  <div className="flex flex-wrap gap-1 mb-3">
                    {station.tags.split(",").slice(0, 3).map((tag, i) => (
                      tag && <Badge key={i} variant="secondary" className="text-[10px] px-1.5 h-5">{tag.trim()}</Badge>
                    ))}
                  </div>

                  <div className="text-xs text-muted-foreground mb-3 space-y-1">
                    <div className="flex items-center gap-1">
                      <Signal className="w-3 h-3 text-primary" />
                      <span>{station.bitrate}kbps {station.codec}</span>
                    </div>
                    <div>{station.state ? `${station.state}, ` : ""}{station.country}</div>
                  </div>

                  <Button 
                    size="sm" 
                    className="w-full bg-primary/10 text-primary hover:bg-primary/20 border border-primary/20"
                    onClick={() => onStationSelect(station)}
                  >
                    <Play className="w-3 h-3 mr-2" /> Play Station
                  </Button>
                </div>
              </Popup>
            </Marker>
          ))}
        </MarkerClusterGroup>

        {currentStation && currentStation.geo_lat && currentStation.geo_long && (
          <MapUpdater center={[currentStation.geo_lat, currentStation.geo_long]} />
        )}
      </MapContainer>
    </div>
  );
}
