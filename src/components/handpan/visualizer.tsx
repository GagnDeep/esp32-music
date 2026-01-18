"use client";

import { useEffect, useState } from "react";
import type { HandpanEvent } from "@/hooks/use-digital-handpan";

interface VisualizerProps {
  lastEvent: HandpanEvent | null;
  onSimulateHit?: (note: number, velocity: number) => void;
}

export function Visualizer({ lastEvent, onSimulateHit }: VisualizerProps) {
  // 8 notes (center + 7 around) or just 8 around. Let's do 8 distinct zones.
  const notes = Array.from({ length: 8 }, (_, i) => i);
  const [activeNote, setActiveNote] = useState<number | null>(null);

  useEffect(() => {
    if (lastEvent?.type === "NOTE_ON") {
      setActiveNote(lastEvent.note);
      const timer = setTimeout(() => setActiveNote(null), 200);
      return () => clearTimeout(timer);
    }
  }, [lastEvent]);

  // CSS for positioning notes in a circle
  const getNoteStyle = (index: number) => {
    const angle = (index / 8) * 2 * Math.PI;
    const radius = 120; // px
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius;

    return {
      transform: `translate(${x}px, ${y}px)`,
    };
  };

  return (
    <div className="relative flex items-center justify-center w-[400px] h-[400px] rounded-full bg-slate-900 border-4 border-slate-700 shadow-[0_0_50px_rgba(0,0,0,0.5)]">
       {/* Center Ding */}
       <div className="absolute w-24 h-24 rounded-full bg-slate-800 flex items-center justify-center border border-slate-600">
         <div className="text-slate-500 font-bold">DIGITAL</div>
       </div>

       {notes.map((note) => {
         const isActive = activeNote === note;
         return (
           <button
             key={note}
             onClick={() => onSimulateHit?.(note, 100)}
             style={getNoteStyle(note)}
             className={`absolute w-16 h-16 rounded-full flex items-center justify-center transition-all duration-100 ease-out
               ${isActive
                 ? "bg-cyan-400 scale-125 shadow-[0_0_20px_rgba(34,211,238,0.8)] z-10"
                 : "bg-slate-700 hover:bg-slate-600 border border-slate-500 z-0"
               }`}
           >
             <span className={`font-bold ${isActive ? "text-black" : "text-slate-300"}`}>
               {note}
             </span>
           </button>
         );
       })}
    </div>
  );
}
