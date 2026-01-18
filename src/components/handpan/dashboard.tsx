"use client";

import { useDigitalHandpan } from "@/hooks/use-digital-handpan";
import { ConnectionStatus } from "./connection-status";
import { Visualizer } from "./visualizer";
import { RecorderControls } from "./recorder-controls";
import { api } from "@/trpc/react";
import { useState } from "react";
import { toast } from "sonner";

export function HandpanDashboard() {
  const {
    status,
    lastEvent,
    isRecording,
    recordedEvents,
    startRecording,
    stopRecording,
    simulateHit
  } = useDigitalHandpan();

  const [hasUnsavedRecording, setHasUnsavedRecording] = useState(false);
  const saveMutation = api.recording.save.useMutation();
  const utils = api.useUtils();

  const handleStart = () => {
    startRecording();
    setHasUnsavedRecording(false);
  };

  const handleStop = () => {
    stopRecording();
    if (recordedEvents.length > 0 || isRecording) {
       // Note: recordedEvents might not be fully updated here due to closure,
       // but typically stopRecording returns the events or we rely on the state update.
       // However, we set the flag to allow saving.
       setHasUnsavedRecording(true);
    }
  };

  const handleSave = async () => {
    const name = prompt("Enter a name for this recording:", `Session ${new Date().toLocaleString()}`);
    if (!name) return;

    try {
      await saveMutation.mutateAsync({
        name,
        events: recordedEvents,
      });
      toast.success("Recording saved successfully!");
      setHasUnsavedRecording(false);
      void utils.recording.getAll.invalidate();
    } catch (error) {
      toast.error("Failed to save recording.");
      console.error(error);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center justify-center p-8 font-sans">
      <ConnectionStatus status={status} />

      <div className="flex flex-col items-center gap-12 z-10">
        <div className="text-center space-y-2">
            <h1 className="text-4xl font-extralight tracking-[0.2em] text-cyan-400">DIGITAL HANDPAN</h1>
            <p className="text-slate-500 tracking-widest text-sm">HYBRID INSTRUMENT INTERFACE</p>
        </div>

        <Visualizer lastEvent={lastEvent} onSimulateHit={simulateHit} />

        <div className="flex flex-col items-center gap-4">
            <RecorderControls
                isRecording={isRecording}
                onStart={handleStart}
                onStop={handleStop}
                onSave={handleSave}
                hasRecording={hasUnsavedRecording || recordedEvents.length > 0}
            />
            {isRecording && (
                <div className="text-red-500 animate-pulse text-sm font-mono">
                    RECORDING • {recordedEvents.length} EVENTS
                </div>
            )}
        </div>
      </div>

      {/* Background Ambience */}
      <div className="fixed inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-slate-900 via-slate-950 to-black z-0 pointer-events-none" />
    </div>
  );
}
