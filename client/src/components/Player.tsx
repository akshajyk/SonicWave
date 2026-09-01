import { useState, useEffect, useRef } from "react";
import { Station } from "@/lib/radio-service";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Play, Pause, Volume2, VolumeX, Radio, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";

interface PlayerProps {
  station: Station | null;
  isPlaying: boolean;
  onPlayPause: () => void;
  volume: number;
  onVolumeChange: (val: number) => void;
  onClose: () => void;
}

export default function Player({ station, isPlaying, onPlayPause, volume, onVolumeChange, onClose }: PlayerProps) {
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
    const handleLoadStart = () => { setLoading(true); setError(false); };
    const handleCanPlay = () => { setLoading(false); if (isPlaying) audio.play().catch(() => setError(true)); };
    const handleError = () => { setLoading(false); setError(true); };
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
      const AC = window.AudioContext || (window as any).webkitAudioContext;
      if (AC) {
        audioContextRef.current = new AC();
        analyserRef.current = audioContextRef.current.createAnalyser();
        analyserRef.current.fftSize = 64;
        try {
          sourceRef.current = audioContextRef.current.createMediaElementSource(audioRef.current);
          sourceRef.current.connect(analyserRef.current);
          analyserRef.current.connect(audioContextRef.current.destination);
        } catch { /* CORS */ }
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
      let x = 0;
      for (let i = 0; i < bufferLength; i++) {
        const barHeight = (dataArray[i] / 255) * canvas.height;
        ctx.fillStyle = "rgba(255,255,255,0.2)";
        ctx.fillRect(x, canvas.height - barHeight, barWidth, barHeight);
        x += barWidth + 2;
      }
    };
    draw();
    return () => cancelAnimationFrame(animationRef.current);
  }, [station]);

  useEffect(() => {
    if (audioRef.current) {
      if (station) {
        if (audioRef.current.src !== station.url_resolved) {
          audioRef.current.src = station.url_resolved;
          audioRef.current.load();
        }
        if (isPlaying) {
          audioRef.current.play().catch(() => setError(true));
          if (audioContextRef.current?.state === "suspended") audioContextRef.current.resume();
        } else {
          audioRef.current.pause();
        }
      } else {
        audioRef.current.pause();
      }
    }
  }, [station, isPlaying]);

  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = volume;
  }, [volume]);

  if (!station) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ y: 100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 100, opacity: 0 }}
        className="fixed bottom-4 left-4 right-4 z-50 md:left-auto md:right-4 md:bottom-4 md:w-96"
      >
        <div className="bg-black/90 border border-white/10 rounded-2xl overflow-hidden shadow-2xl backdrop-blur-xl">
          <canvas ref={canvasRef} className="absolute inset-0 w-full h-full opacity-20 pointer-events-none" width={400} height={80} />
          <div className="relative z-10 p-4 flex items-center gap-3">
            <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center overflow-hidden">
              {station.favicon ? (
                <img src={station.favicon} alt="" className="w-full h-full object-cover" onError={(e) => (e.currentTarget.style.display = "none")} />
              ) : (
                <Radio className="w-5 h-5 text-white/50" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="text-sm font-semibold text-white truncate">{station.name}</h3>
              <p className="text-xs text-white/40 truncate">{station.country}</p>
            </div>
            <div className="flex items-center gap-2">
              <Button size="icon" variant="ghost" className="h-9 w-9 rounded-full bg-white/10 hover:bg-white/20 text-white" onClick={onPlayPause}>
                {loading ? (
                  <div className="w-4 h-4 border-2 border-white/50 border-t-white rounded-full animate-spin" />
                ) : isPlaying ? (
                  <Pause className="w-4 h-4 fill-current" />
                ) : (
                  <Play className="w-4 h-4 fill-current ml-0.5" />
                )}
              </Button>
              <Button size="icon" variant="ghost" className="h-8 w-8 text-white/40 hover:text-white" onClick={onClose}>
                <X className="w-4 h-4" />
              </Button>
            </div>
          </div>
          <div className="relative z-10 px-4 pb-4 flex items-center gap-2">
            <Button variant="ghost" size="icon" className="h-6 w-6 text-white/40 hover:text-white" onClick={() => onVolumeChange(volume === 0 ? 1 : 0)}>
              {volume === 0 ? <VolumeX className="w-3 h-3" /> : <Volume2 className="w-3 h-3" />}
            </Button>
            <Slider value={[volume]} max={1} step={0.01} onValueChange={(v) => onVolumeChange(v[0])} className="flex-1 cursor-pointer" />
            {error && <span className="text-[10px] text-red-400 animate-pulse">Offline</span>}
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
