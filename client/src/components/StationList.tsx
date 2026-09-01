import { useState } from "react";
import { Station } from "@/lib/radio-service";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { Search, Radio, Loader2, X, Star, Heart, Disc3 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

interface StationListProps {
  stations: Station[];
  onStationSelect: (station: Station) => void;
  currentStation: Station | null;
  onSearch: (query: string) => void;
  isLoading: boolean;
  favoriteIds: string[];
  onToggleFavorite: (station: Station) => void;
  isOpen: boolean;
  onToggle: () => void;
}

export default function StationList({ stations, onStationSelect, currentStation, onSearch, isLoading, favoriteIds, onToggleFavorite, isOpen, onToggle }: StationListProps) {
  const [query, setQuery] = useState("");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch(query);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div 
          initial={{ x: -380, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: -380, opacity: 0 }}
          transition={{ type: "spring", damping: 25, stiffness: 200 }}
          className="fixed top-0 left-0 h-full w-80 md:w-96 bg-background/95 backdrop-blur-xl border-r border-border z-30 flex flex-col shadow-[0_0_80px_rgba(0,0,0,0.5)]"
        >
          <div className="p-5 border-b border-border bg-background/80">
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center shadow-lg shadow-primary/20">
                  <Radio className="w-5 h-5 text-primary-foreground" />
                </div>
                <div>
                  <h1 className="font-display font-bold text-xl tracking-tight text-foreground">SonicWave</h1>
                  <p className="text-[10px] text-muted-foreground uppercase tracking-widest">Global Radio</p>
                </div>
              </div>
              <Button variant="ghost" size="icon" className="md:hidden text-muted-foreground hover:text-foreground" onClick={onToggle}>
                <X className="w-5 h-5" />
              </Button>
            </div>

            <form onSubmit={handleSearch} className="relative">
              <Input 
                placeholder="Search stations, countries, genres..." 
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="pl-10 bg-surface border-border text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-primary/20 transition-all h-11"
              />
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              {query && (
                <button
                  type="button"
                  onClick={() => { setQuery(""); onSearch(""); }}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </form>
          </div>

          <ScrollArea className="flex-1 p-3">
            {isLoading ? (
              <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
                <Loader2 className="w-10 h-10 animate-spin mb-3 text-primary" />
                <p className="text-sm font-medium">Scanning frequencies...</p>
              </div>
            ) : stations.length === 0 ? (
              <div className="text-center py-16 text-muted-foreground px-6">
                <Disc3 className="w-12 h-12 mx-auto mb-4 text-primary/30" />
                <p className="mb-3 font-medium">No stations found</p>
                <p className="text-xs mb-4">Try a different search term or explore a new area on the map.</p>
                <Button variant="outline" onClick={() => { setQuery(""); onSearch(""); }} className="border-border hover:bg-surface">
                  Reset Filters
                </Button>
              </div>
            ) : (
              <div className="space-y-1.5">
                {stations.map((station) => {
                  const isFavorite = favoriteIds.includes(station.stationuuid);
                  const isCurrent = currentStation?.stationuuid === station.stationuuid;
                  return (
                    <button
                      key={station.stationuuid}
                      onClick={() => onStationSelect(station)}
                      className={cn(
                        "w-full text-left p-3.5 rounded-2xl transition-all border group relative overflow-hidden",
                        isCurrent 
                          ? "bg-primary/10 border-primary/30 shadow-lg shadow-primary/5" 
                          : "hover:bg-surface border-transparent hover:border-border"
                      )}
                    >
                      <div className="flex items-start gap-3 relative z-10">
                        <div className={cn(
                          "w-11 h-11 rounded-xl flex-shrink-0 flex items-center justify-center overflow-hidden",
                          isCurrent 
                            ? "bg-gradient-to-br from-primary/20 to-secondary/20 ring-2 ring-primary ring-offset-2 ring-offset-background" 
                            : "bg-surface"
                        )}>
                          {station.favicon ? (
                            <img src={station.favicon} alt="" className="w-full h-full object-cover rounded-xl" onError={(e) => (e.currentTarget.style.display = "none")} />
                          ) : (
                            <Radio className={cn("w-5 h-5", isCurrent ? "text-primary" : "text-muted-foreground")} />
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <h4 className={cn(
                            "font-medium text-sm truncate leading-tight mb-1",
                            isCurrent ? "text-primary" : "text-foreground"
                          )}>
                            {station.name}
                          </h4>
                          <div className="flex items-center gap-2 text-xs text-muted-foreground">
                            {station.countrycode && (
                              <img 
                                src={`https://flagcdn.com/16x12/${station.countrycode.toLowerCase()}.png`}
                                alt={station.country}
                                className="opacity-70"
                              />
                            )}
                            <span className="truncate">{station.tags.split(",")[0] || "General"}</span>
                            {station.bitrate > 0 && (
                              <span className="font-mono text-[10px] text-primary/60">{station.bitrate}k</span>
                            )}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={(event) => {
                            event.stopPropagation();
                            onToggleFavorite(station);
                          }}
                          className={cn(
                            "flex h-8 w-8 items-center justify-center rounded-full border transition-all",
                            isFavorite 
                              ? "bg-primary text-primary-foreground border-primary shadow-md shadow-primary/20" 
                              : "bg-surface text-muted-foreground hover:text-primary border-border hover:border-primary/30"
                          )}
                        >
                          <Heart className={cn("w-3.5 h-3.5", isFavorite && "fill-current")} />
                        </button>
                      </div>
                      {isCurrent && (
                        <div className="absolute right-3 top-1/2 -translate-y-1/2">
                          <div className="flex gap-0.5 items-end h-3">
                            <div className="w-1 bg-primary rounded-full animate-[music-bar_1s_ease-in-out_infinite] h-full" />
                            <div className="w-1 bg-primary rounded-full animate-[music-bar_1.2s_ease-in-out_infinite_0.1s] h-2/3" />
                            <div className="w-1 bg-primary rounded-full animate-[music-bar_0.8s_ease-in-out_infinite_0.2s] h-1/2" />
                          </div>
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </ScrollArea>
          
          <div className="p-4 border-t border-border text-[10px] text-center text-muted-foreground bg-background/80">
            <span className="block mb-1 font-medium text-primary/60">SonicWave v1.0</span>
            Powered by <a href="https://www.radio-browser.info/" target="_blank" rel="noopener noreferrer" className="text-primary/80 hover:text-primary transition-colors underline decoration-primary/20">Radio Browser API</a>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
