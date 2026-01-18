import { Button } from "@/components/ui/button";
import { Circle, Square, Save } from "lucide-react";

interface RecorderControlsProps {
  isRecording: boolean;
  onStart: () => void;
  onStop: () => void;
  onSave: () => void;
  hasRecording: boolean;
}

export function RecorderControls({
  isRecording,
  onStart,
  onStop,
  onSave,
  hasRecording,
}: RecorderControlsProps) {
  return (
    <div className="flex gap-4 p-4 bg-slate-900/50 rounded-lg backdrop-blur-sm border border-slate-800">
      {!isRecording ? (
        <Button
            onClick={onStart}
            variant="destructive"
            className="w-32 flex gap-2"
        >
          <Circle className="fill-current w-3 h-3" /> Record
        </Button>
      ) : (
        <Button
            onClick={onStop}
            variant="secondary"
            className="w-32 flex gap-2 animate-pulse"
        >
          <Square className="fill-current w-3 h-3" /> Stop
        </Button>
      )}

      <Button
        onClick={onSave}
        disabled={isRecording || !hasRecording}
        variant="outline"
        className="w-32 flex gap-2"
      >
        <Save className="w-4 h-4" /> Save
      </Button>
    </div>
  );
}
