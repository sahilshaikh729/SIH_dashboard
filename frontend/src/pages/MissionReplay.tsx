import React, { useState, useEffect } from 'react';
import { useGCSStore } from '../store/gcsStore';
import { GCSMap } from '../components/map/GCSMap';
import { PlayCircle, Play, Pause, RotateCcw, FastForward, Sliders } from 'lucide-react';

export const MissionReplayPage: React.FC = () => {
  const store = useGCSStore();
  const history = store.telemetryHistory;
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState<number>(1);
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    let timer: any = null;
    if (isPlaying && history.length > 0) {
      timer = setInterval(() => {
        setCurrentIndex((prev) => {
          if (prev >= history.length - 1) {
            setIsPlaying(false);
            return prev;
          }
          return prev + 1;
        });
      }, 1000 / speed);
    }
    return () => clearInterval(timer);
  }, [isPlaying, speed, history]);

  const currentPoint = history[currentIndex] || history[0];

  return (
    <div className="p-4 space-y-4 font-sans text-slate-100 flex-1 overflow-y-auto">
      <div className="flex items-center justify-between bg-slate-900 border border-slate-800 px-4 py-2.5 rounded-lg font-mono text-xs">
        <div className="flex items-center gap-2">
          <PlayCircle className="w-5 h-5 text-sky-400" />
          <span className="font-bold text-sm text-slate-100">BLACK BOX MISSION TIMELINE REPLAY</span>
        </div>

        {/* Speed Controls */}
        <div className="flex items-center gap-2 font-mono">
          <div className="flex items-center bg-slate-950 p-0.5 rounded border border-slate-800 text-[10px]">
            {[1, 2, 4].map((s) => (
              <button
                key={s}
                onClick={() => setSpeed(s)}
                className={`px-2 py-0.5 rounded ${speed === s ? 'bg-sky-600 text-white font-bold' : 'text-slate-400'}`}
              >
                {s}x
              </button>
            ))}
          </div>

          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className="bg-emerald-600 hover:bg-emerald-500 text-white px-3 py-1 rounded font-bold flex items-center gap-1"
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{isPlaying ? 'PAUSE' : 'PLAY'}</span>
          </button>
        </div>
      </div>

      {/* Scrubbing Timeline Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-lg p-3 space-y-2 font-mono text-xs">
        <div className="flex justify-between text-slate-400">
          <span>TIMELINE PROGRESS: {currentIndex + 1} / {history.length || 1} POINTS</span>
          <span>CURRENT STAMP: {currentPoint?.timestamp || 'N/A'}</span>
        </div>
        <input 
          type="range" 
          min={0} 
          max={Math.max(0, history.length - 1)} 
          value={currentIndex}
          onChange={(e) => setCurrentIndex(Number(e.target.value))}
          className="w-full accent-sky-500 cursor-pointer"
        />
      </div>

      {/* Replay Map Display */}
      <div className="bg-slate-900 border border-slate-800 rounded-lg p-2 h-[450px]">
        <GCSMap height="h-full" />
      </div>
    </div>
  );
};
