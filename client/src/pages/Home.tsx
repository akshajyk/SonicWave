import { useState, useEffect, useCallback } from "react";
import RadioMap from "@/components/RadioMap";
import Player from "@/components/Player";
import StationList from "@/components/StationList";
import Header from "@/components/Header";
import { Station, getTopStations, searchStations, getStationsByBox } from "@/lib/radio-service";
import { useToast } from "@/hooks/use-toast";
import L from "leaflet";

export default function Home() {
  const [stations, setStations] = useState<Station[]>([]);
  const [currentStation, setCurrentStation] = useState<Station | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.5);
  const [isLoading, setIsLoading] = useState(true);
  const [mapBounds, setMapBounds] = useState<L.LatLngBounds | null>(null);
  const [statusMessage, setStatusMessage] = useState("Global Top Stations");
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);
  const [selectedTag, setSelectedTag] = useState<string>("");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    loadTopStations();

    try {
      const saved = window.localStorage.getItem("sonicwave-favorites");
      if (saved) {
        setFavoriteIds(JSON.parse(saved));
      }
    } catch {
      // ignore localStorage issues
    }
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem("sonicwave-favorites", JSON.stringify(favoriteIds));
    } catch {
      // ignore localStorage issues
    }
  }, [favoriteIds]);

  const loadTopStations = async () => {
    setIsLoading(true);
    setStatusMessage("Global Top Stations");

    try {
      const data = await getTopStations(500);
      setStations(data);
      if (data.length === 0) {
        toast({
          title: "No stations available",
          description: "Try again in a moment.",
          variant: "destructive",
        });
      }
    } catch {
      toast({
        title: "Unable to load stations",
        description: "The radio service is unavailable right now.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearch = async (query: string) => {
    setIsLoading(true);
    setStatusMessage(query.trim() ? `Searching "${query.trim()}"` : "Global Top Stations");

    try {
      if (!query.trim()) {
        await loadTopStations();
      } else {
        const data = await searchStations(query, 200);
        if (data.length === 0) {
          toast({
            title: "No stations found",
            description: "Try a different search term or country.",
            variant: "destructive",
          });
        }
        setStations(data);
      }
    } catch {
      toast({
        title: "Search failed",
        description: "Please try again with a shorter or different query.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const toggleFavorite = (station: Station) => {
    setFavoriteIds((current) =>
      current.includes(station.stationuuid)
        ? current.filter((id) => id !== station.stationuuid)
        : [...current, station.stationuuid]
    );
  };

  const handleRandomStation = () => {
    if (stations.length === 0) return;
    const selection = stations[Math.floor(Math.random() * stations.length)];
    setCurrentStation(selection);
    setIsPlaying(true);
    toast({
      title: "Random station selected",
      description: `Now playing ${selection.name}`,
    });
  };

  const handleFilterTag = async (tag: string) => {
    setSelectedTag(tag);
    setStatusMessage(`Filtering by ${tag}`);
    setIsLoading(true);

    try {
      const data = await searchStations(tag, 200);
      if (data.length === 0) {
        toast({
          title: "No stations found",
          description: `No stations matched ${tag}.`,
          variant: "destructive",
        });
      }
      setStations(data);
    } catch {
      toast({
        title: "Filter failed",
        description: "Could not fetch stations right now.",
        variant: "destructive",
      });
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
      toast({
        title: "Tuning in...",
        description: `Connecting to ${station.name}`,
      });
    }
  };

  const handleSearchArea = async () => {
    if (!mapBounds) return;
    setIsLoading(true);
    setStatusMessage("Stations in view");

    const ne = mapBounds.getNorthEast();
    const sw = mapBounds.getSouthWest();

    try {
      const data = await getStationsByBox(sw.lat, sw.lng, ne.lat, ne.lng, 400);
      if (data.length === 0) {
        toast({
          title: "No stations found in this area",
          description: "Try zooming out or moving to a different location.",
          variant: "destructive",
        });
      } else {
        setStations(data);
        toast({
          title: "Area Scanned",
          description: `Found ${data.length} stations in view.`,
        });
      }
    } catch {
      toast({
        title: "Unable to scan area",
        description: "The map search failed. Try again in a moment.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-screen h-screen overflow-hidden bg-background text-foreground flex">
      <StationList 
        stations={stations} 
        onStationSelect={handleStationSelect}
        currentStation={currentStation}
        onSearch={handleSearch}
        isLoading={isLoading}
        favoriteIds={favoriteIds}
        onToggleFavorite={toggleFavorite}
        isOpen={sidebarOpen}
        onToggle={() => setSidebarOpen(!sidebarOpen)}
      />
      
      <main className="flex-1 relative h-full">
        <Header
          statusMessage={statusMessage}
          stationCount={stations.length}
          favoriteCount={favoriteIds.length}
          isLoading={isLoading}
          onSearchArea={handleSearchArea}
          onTopStations={loadTopStations}
          onRandomStation={handleRandomStation}
          onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
          selectedTag={selectedTag}
          onFilterTag={handleFilterTag}
        />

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
        />
      </main>
    </div>
  );
}
