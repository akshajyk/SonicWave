import { useState } from "react";
import { Station } from "@/lib/radio-service";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { Search, Radio, Loader2, X, ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface StationListProps {
  stations: Station[];
  onStationSelect: (station: Station) => void;
  currentStation: Station | null;
  onSearch: (query: string) => void;
  isLoading: boolean;
}

export default function StationList({ stations, onStationSelect, currentStation, onSearch, isLoading }: StationListProps) {
  const [query, setQuery] = useState("");
  const [collapsed, setCollapsed] = useState(false);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch(query);
  };

  if (collapsed) {
    return (
      <div className="fixed top-0 left-0 h-full w-12 bg-black border-r border-white/10 z-30 flex flex-col items-center pt-4">
        <Button variant="ghost" size="icon" className="h-8 w-8 text-white/50 hover:text-white" onClick={() => setCollapsed(false)}>
          <ChevronRight className="w-4 h-4" />
        </Button>
      </div>
    );
  }

  return (
    <div className="fixed top-0 left-0 h-full w-80 bg-black border-r border-white/10 z-30 flex flex-col">
      <div className="p-4 border-b border-white/10">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-white flex items-center justify-center">
              <Radio className="w-4 h-4 text-black" />
            </div>
            <span className="font-bold text-lg text-white">SonicWave</span>
          </div>
          <Button variant="ghost" size="icon" className="h-8 w-8 text-white/40 hover:text-white hidden md:flex" onClick={() => setCollapsed(true)}>
            <ChevronLeft className="w-4 h-4" />
          </Button>
        </div>
        <form onSubmit={handleSearch} className="relative">
          <Input
            placeholder="Search..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-9 bg-white/5 border-white/10 text-white placeholder:text-white/30 focus:border-white/30 h-9"
          />
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
          {query && (
            <button type="button" onClick={() => { setQuery(""); onSearch(""); }} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white">
              <X className="w-4 h-4" />
            </button>
          )}
        </form>
      </div>

      <ScrollArea className="flex-1">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-12 text-white/40">
            <Loader2 className="w-6 h-6 animate-spin mb-2" />
            <p className="text-xs">Loading...</p>
          </div>
        ) : stations.length === 0 ? (
          <div className="text-center py-12 text-white/40 px-4">
            <p className="text-sm mb-2">No stations found</p>
            <Button variant="ghost" size="sm" onClick={() => { setQuery(""); onSearch(""); }} className="text-white/50 hover:text-white">
              Reset
            </Button>
          </div>
        ) : (
          <div className="p-2">
            {stations.map((station) => {
              const isCurrent = currentStation?.stationuuid === station.stationuuid;
              return (
                <button
                  key={station.stationuuid}
                  onClick={() => onStationSelect(station)}
                  className={cn(
                    "w-full text-left p-3 rounded-lg transition-all mb-1",
                    isCurrent ? "bg-white/10" : "hover:bg-white/5"
                  )}
                >
                  <div className="flex items-center gap-3">
                    <div className={cn("w-9 h-9 rounded-lg flex-shrink-0 flex items-center justify-center overflow-hidden", isCurrent ? "bg-white/15 ring-1 ring-white/30" : "bg-white/5")}>
                      {station.favicon ? (
                        <img src={station.favicon} alt="" className="w-full h-full object-cover rounded-lg" onError={(e) => (e.currentTarget.style.display = "none")} />
                      ) : (
                        <Radio className={cn("w-4 h-4", isCurrent ? "text-white" : "text-white/30")} />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <h4 className={cn("text-sm font-medium truncate", isCurrent ? "text-white" : "text-white/80")}>{station.name}</h4>
                      <div className="flex items-center gap-2 text-xs text-white/30">
                        {station.countrycode && (
                          <img src={`https://flagcdn.com/16x12/${station.countrycode.toLowerCase()}.png`} alt="" className="opacity-50" />
                        )}
                        <span className="truncate">{station.tags.split(",")[0] || "Radio"}</span>
                      </div>
                    </div>
                    {isCurrent && (
                      <div className="flex gap-0.5 items-end h-3">
                        <div className="w-0.5 bg-white rounded-full animate-[music-bar_1s_ease-in-out_infinite] h-full" />
                        <div className="w-0.5 bg-white rounded-full animate-[music-bar_1.2s_ease-in-out_infinite_0.1s] h-2/3" />
                        <div className="w-0.5 bg-white rounded-full animate-[music-bar_0.8s_ease-in-out_infinite_0.2s] h-1/2" />
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </ScrollArea>

      <div className="p-3 border-t border-white/10 text-[9px] text-center text-white/20">
        Powered by <a href="https://www.radio-browser.info/" target="_blank" rel="noopener noreferrer" className="text-white/40 hover:text-white/60 underline">Radio Browser API</a>
      </div>
    </div>
  );
}
