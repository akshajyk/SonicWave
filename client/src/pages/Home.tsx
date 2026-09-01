import { useState, useEffect } from "react";
import RadioMap from "@/components/RadioMap";
import Player from "@/components/Player";
import StationList from "@/components/StationList";
import { Station, getTopStations, searchStations, getStationsByBox } from "@/lib/radio-service";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { RefreshCw, Map, Shuffle } from "lucide-react";
import L from "leaflet";

export default function Home() {
  const [stations, setStations] = useState<Station[]>([]);
  const [currentStation, setCurrentStation] = useState<Station | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.5);
  const [isLoading, setIsLoading] = useState(true);
  const [mapBounds, setMapBounds] = useState<L.LatLngBounds | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    loadTopStations();
  }, []);

  const loadTopStations = async () => {
    setIsLoading(true);
    try {
      const data = await getTopStations(500);
      setStations(data);
    } catch {
      toast({ title: "Failed to load stations", variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearch = async (query: string) => {
    setIsLoading(true);
    try {
      if (!query.trim()) {
        await loadTopStations();
      } else {
        const data = await searchStations(query, 200);
        setStations(data);
      }
    } catch {
      toast({ title: "Search failed", variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  const handleStationSelect = (station: Station) => {
    if (currentStation?.stationuuid === station.stationuuid) {
      setIsPlaying(!isPlaying);
    } else {
      setCurrentStation(station);
      setIsPlaying(true);
    }
  };

  const handleSearchArea = async () => {
    if (!mapBounds) return;
    setIsLoading(true);
    const ne = mapBounds.getNorthEast();
    const sw = mapBounds.getSouthWest();
    try {
      const data = await getStationsByBox(sw.lat, sw.lng, ne.lat, ne.lng, 400);
      setStations(data);
      toast({ title: `Found ${data.length} stations` });
    } catch {
      toast({ title: "Search failed", variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  const handleRandom = () => {
    if (stations.length === 0) return;
    const s = stations[Math.floor(Math.random() * stations.length)];
    setCurrentStation(s);
    setIsPlaying(true);
  };

  return (
    <div className="w-screen h-screen overflow-hidden bg-background flex">
      <StationList
        stations={stations}
        onStationSelect={handleStationSelect}
        currentStation={currentStation}
        onSearch={handleSearch}
        isLoading={isLoading}
      />

      <main className="flex-1 ml-80 relative h-full">
        {/* Top buttons */}
        <div className="absolute top-4 left-4 z-[400] flex gap-2">
          <Button size="sm" className="bg-black/80 text-white hover:bg-black border border-white/10 backdrop-blur" onClick={handleSearchArea} disabled={isLoading}>
            {isLoading ? <RefreshCw className="w-4 h-4 mr-2 animate-spin" /> : <Map className="w-4 h-4 mr-2" />}
            Search Area
          </Button>
          <Button size="sm" className="bg-black/80 text-white hover:bg-black border border-white/10 backdrop-blur" onClick={loadTopStations} disabled={isLoading}>
            Top Stations
          </Button>
          <Button size="sm" className="bg-black/80 text-white hover:bg-black border border-white/10 backdrop-blur" onClick={handleRandom} disabled={isLoading || stations.length === 0}>
            <Shuffle className="w-4 h-4 mr-2" />
            Random
          </Button>
        </div>

        {/* Station count */}
        <div className="absolute top-4 right-4 z-[400]">
          <div className="bg-black/70 border border-white/10 rounded-full px-3 py-1 text-[10px] text-white/50 backdrop-blur">
            {stations.length} stations
          </div>
        </div>

        <RadioMap
          stations={stations}
          onStationSelect={handleStationSelect}
          currentStation={currentStation}
          onBoundsChange={setMapBounds}
        />

        <Player
          station={currentStation}
          isPlaying={isPlaying}
          onPlayPause={() => setIsPlaying(!isPlaying)}
          volume={volume}
          onVolumeChange={setVolume}
          onClose={() => { setCurrentStation(null); setIsPlaying(false); }}
        />
      </main>
    </div>
  );
}
