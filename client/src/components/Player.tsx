import { useEffect, useRef, useState } from "react";
import { Station } from "@/lib/radio-service";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Play, Pause, Volume2, VolumeX, Radio, ExternalLink, Globe, Disc3 } from "lucide-react";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";

interface PlayerProps {
  station: Station | null;
  isPlaying: boolean;
  onPlayPause: () => void;
  volume: number;
  onVolumeChange: (val: number) => void;
}

export default function Player({ station, isPlaying, onPlayPause, volume, onVolumeChange }: PlayerProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const sourceRef = useRef<MediaElementAudioSourceNode | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animationRef = useRef<number>(0);

  useEffect(() => {
    if (!audioRef.current) {
      audioRef.current = new Audio();
      audioRef.current.crossOrigin = "anonymous";
    }

    const audio = audioRef.current;

    const handleLoadStart = () => {
      setLoading(true);
      setError(false);
    };

    const handleCanPlay = () => {
      setLoading(false);
      if (isPlaying) audio.play().catch(() => setError(true));
    };

    const handleError = () => {
      setLoading(false);
      setError(true);
    };

    audio.addEventListener("loadstart", handleLoadStart);
    audio.addEventListener("canplay", handleCanPlay);
    audio.addEventListener("error", handleError);

    return () => {
      audio.removeEventListener("loadstart", handleLoadStart);
      audio.removeEventListener("canplay", handleCanPlay);
      audio.removeEventListener("error", handleError);
    };
  }, []);

  useEffect(() => {
    if (!station || !audioRef.current || !canvasRef.current) return;

    if (!audioContextRef.current) {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioContextClass) {
        audioContextRef.current = new AudioContextClass();
        analyserRef.current = audioContextRef.current.createAnalyser();
        analyserRef.current.fftSize = 64;
        
        try {
          sourceRef.current = audioContextRef.current.createMediaElementSource(audioRef.current);
          sourceRef.current.connect(analyserRef.current);
          analyserRef.current.connect(audioContextRef.current.destination);
        } catch {
          // CORS or state issues
        }
      }
    }

    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx || !analyserRef.current) return;

    const bufferLength = analyserRef.current.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    const draw = () => {
      if (!ctx || !analyserRef.current) return;
      animationRef.current = requestAnimationFrame(draw);
      analyserRef.current.getByteFrequencyData(dataArray);

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const barWidth = (canvas.width / bufferLength) * 2.5;
      let barHeight;
      let x = 0;

      for (let i = 0; i < bufferLength; i++) {
        barHeight = (dataArray[i] / 255) * canvas.height;

        const gradient = ctx.createLinearGradient(0, canvas.height, 0, 0);
        gradient.addColorStop(0, "hsla(175, 100%, 50%, 0.15)");
        gradient.addColorStop(0.5, "hsla(270, 80%, 60%, 0.25)");
        gradient.addColorStop(1, "hsla(175, 100%, 50%, 0.4)");

        ctx.fillStyle = gradient;
        ctx.fillRect(x, canvas.height - barHeight, barWidth, barHeight);

        x += barWidth + 2;
      }
    };

    draw();

    return () => {
      cancelAnimationFrame(animationRef.current);
    };
  }, [station]);

  useEffect(() => {
    if (audioRef.current) {
      if (station) {
        if (audioRef.current.src !== station.url_resolved) {
          audioRef.current.src = station.url_resolved;
          audioRef.current.load();
        }
        if (isPlaying) {
          audioRef.current.play().catch(() => {
            setError(true);
          });
          
          if (audioContextRef.current?.state === "suspended") {
            audioContextRef.current.resume();
          }
        } else {
          audioRef.current.pause();
        }
      } else {
        audioRef.current.pause();
      }
    }
  }, [station, isPlaying]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
  }, [volume]);

  if (!station) {
    return (
      <div className="fixed bottom-0 left-0 right-0 p-4 z-50 pointer-events-none">
        <div className="max-w-3xl mx-auto">
          <div className="glass-panel rounded-2xl p-5 text-center text-muted-foreground">
            <Radio className="w-6 h-6 mx-auto mb-2 text-primary/50" />
            <p className="text-sm">Select a station to start listening</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <AnimatePresence>
      <motion.div 
        initial={{ y: 100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 100, opacity: 0 }}
        className="fixed bottom-6 left-4 right-4 z-50 md:left-1/2 md:-translate-x-1/2 md:w-full md:max-w-2xl"
      >
        <div className="glass-panel rounded-3xl overflow-hidden border-glow-cyan">
          <canvas 
            ref={canvasRef} 
            className="absolute bottom-0 left-0 w-full h-full opacity-30 pointer-events-none mix-blend-screen"
            width={600}
            height={100}
          />
          
          <div className="relative z-10 p-4 md:p-6 flex items-center gap-4 md:gap-6">
            <div className="flex-shrink-0 relative">
              <div className={cn(
                "w-14 h-14 md:w-18 md:h-18 rounded-2xl bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center shadow-lg border border-primary/20",
                isPlaying && "animate-pulse"
              )}>
                {station.favicon ? (
                  <img src={station.favicon} alt="logo" className="w-full h-full object-cover rounded-2xl" onError={(e) => (e.currentTarget.style.display = "none")} />
                ) : (
                  <Disc3 className={cn("w-7 h-7 text-primary", isPlaying && "animate-spin")} />
                )}
              </div>
              {station.countrycode && (
                <div className="absolute -bottom-1 -right-1 w-5 h-4 md:w-6 md:h-5 rounded shadow-sm overflow-hidden border border-primary/30">
                  <img 
                    src={`https://flagcdn.com/w40/${station.countrycode.toLowerCase()}.png`}
                    className="w-full h-full object-cover"
                    alt={station.country}
                  />
                </div>
              )}
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between mb-1">
                <h2 className="font-display font-bold text-lg md:text-xl truncate text-foreground leading-none">
                  {station.name}
                </h2>
                {station.bitrate > 0 && (
                  <span className="text-[10px] font-mono bg-primary/10 text-primary px-2 py-0.5 rounded-full border border-primary/20 hidden md:inline-block">
                    {station.bitrate}kbps
                  </span>
                )}
              </div>
              
              <div className="flex items-center gap-2 text-sm text-muted-foreground truncate mb-3">
                 <Globe className="w-3 h-3 text-primary/60" />
                 <span className="truncate">{[station.state, station.country].filter(Boolean).join(", ")}</span>
              </div>

              <div className="flex items-center gap-4">
                <Button 
                  size="icon" 
                  variant="ghost" 
                  className={cn(
                    "h-11 w-11 rounded-full bg-primary/10 hover:bg-primary/20 hover:text-primary border border-primary/20 transition-all",
                    isPlaying && "bg-primary text-primary-foreground shadow-lg shadow-primary/30"
                  )}
                  onClick={onPlayPause}
                >
                  {loading ? (
                    <div className="w-4 h-4 border-2 border-primary/50 border-t-primary rounded-full animate-spin" />
                  ) : isPlaying ? (
                    <Pause className="w-5 h-5 fill-current" />
                  ) : (
                    <Play className="w-5 h-5 fill-current ml-0.5" />
                  )}
                </Button>

                <div className="hidden md:flex items-center gap-2 flex-1 max-w-[140px]">
                  <Button variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground hover:text-primary" onClick={() => onVolumeChange(volume === 0 ? 1 : 0)}>
                     {volume === 0 ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                  </Button>
                  <Slider 
                    value={[volume]} 
                    max={1} 
                    step={0.01} 
                    onValueChange={(vals) => onVolumeChange(vals[0])}
                    className="cursor-pointer"
                  />
                </div>
                
                {error && (
                  <span className="text-xs text-destructive animate-pulse ml-auto font-medium">
                    Stream Offline
                  </span>
                )}
              </div>
            </div>
            
            <Button 
              size="icon" 
              variant="ghost" 
              className="hidden md:flex text-muted-foreground hover:text-primary"
              onClick={() => window.open(station.homepage, "_blank")}
            >
              <ExternalLink className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
