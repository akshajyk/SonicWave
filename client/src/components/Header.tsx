import { Button } from "@/components/ui/button";
import { RefreshCw, Map as MapIcon, Shuffle, Radio, Menu, Zap, Heart } from "lucide-react";
import { cn } from "@/lib/utils";

interface HeaderProps {
  statusMessage: string;
  stationCount: number;
  favoriteCount: number;
  isLoading: boolean;
  onSearchArea: () => void;
  onTopStations: () => void;
  onRandomStation: () => void;
  onToggleSidebar: () => void;
  selectedTag: string;
  onFilterTag: (tag: string) => void;
}

const featuredTags = ["Jazz", "News", "Rock", "Classical", "Dance", "Sports", "Talk", "Pop"];

export default function Header({
  statusMessage,
  stationCount,
  favoriteCount,
  isLoading,
  onSearchArea,
  onTopStations,
  onRandomStation,
  onToggleSidebar,
  selectedTag,
  onFilterTag,
}: HeaderProps) {
  return (
    <>
      {/* Top Bar */}
      <div className="absolute top-0 left-0 right-0 z-[390] pointer-events-none">
        <div className="flex items-center justify-between p-4 md:p-5">
          <Button
            variant="outline"
            size="icon"
            className="pointer-events-auto glass-panel border-border hover:bg-surface hover:text-primary md:hidden"
            onClick={onToggleSidebar}
          >
            <Menu className="w-5 h-5" />
          </Button>

          <div className="pointer-events-auto glass-panel rounded-full px-4 py-2 text-xs uppercase tracking-[0.2em] text-muted-foreground hidden md:flex items-center gap-3">
            <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
            {statusMessage}
            <span className="text-border">·</span>
            <span className="text-primary font-mono">{stationCount}</span> stations
            <span className="text-border">·</span>
            <Heart className="w-3 h-3 text-neon-pink" />
            <span className="font-mono">{favoriteCount}</span> saved
          </div>

          <div className="pointer-events-auto flex items-center gap-2">
            <Button 
              variant="outline"
              size="sm" 
              className="glass-panel border-border hover:bg-surface hover:text-primary shadow-xl"
              onClick={onSearchArea}
              disabled={isLoading}
            >
              {isLoading ? (
                <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <MapIcon className="w-4 h-4 mr-2" />
              )}
              <span className="hidden sm:inline">Search Area</span>
            </Button>

            <Button 
              variant="outline"
              size="sm"
              className="glass-panel border-border hover:bg-surface hover:text-primary shadow-xl hidden md:flex"
              onClick={onTopStations}
              disabled={isLoading}
            >
              <Zap className="w-4 h-4 mr-2" />
              Top Stations
            </Button>

            <Button
              variant="outline"
              size="sm"
              className="glass-panel border-border hover:bg-surface hover:text-primary shadow-xl hidden md:flex"
              onClick={onRandomStation}
              disabled={isLoading || stationCount === 0}
            >
              <Shuffle className="w-4 h-4 mr-2" />
              Random
            </Button>
          </div>
        </div>

        {/* Tag Filter Bar */}
        <div className="px-4 md:px-5 pb-3 flex flex-wrap gap-2 max-w-[600px] pointer-events-auto">
          {featuredTags.map((tag) => (
            <Button
              key={tag}
              variant={selectedTag === tag ? "default" : "outline"}
              size="sm"
              className={cn(
                "text-xs h-7 rounded-full border",
                selectedTag === tag 
                  ? "bg-primary text-primary-foreground border-primary shadow-md shadow-primary/20" 
                  : "glass-panel border-border text-muted-foreground hover:text-foreground hover:border-primary/30"
              )}
              onClick={() => onFilterTag(tag)}
            >
              <Radio className="w-3 h-3 mr-1.5" />
              {tag}
            </Button>
          ))}
        </div>
      </div>
    </>
  );
}
