"use client";

import { Pencil, Square, Eraser, Mic, CircleStop, Trash2, Send, Undo, MousePointer2 } from "lucide-react";

interface ReviewToolbarProps {
  currentTool: "cursor" | "pencil" | "eraser";
  currentColor: string;
  isRecording: boolean;
  onToolChange: (tool: "cursor" | "pencil" | "eraser") => void;
  onColorChange: (color: string) => void;
  onClearAnnotations: () => void;
  onUndoAnnotation: () => void;
  onToggleRecording: () => void;
  onSubmitReview: () => void;
  isSubmitting: boolean;
}

const COLORS = ["#ef4444", "#3b82f6", "#22c55e", "#eab308", "#ffffff"];

export function ReviewToolbar({
  currentTool,
  currentColor,
  isRecording,
  onToolChange,
  onColorChange,
  onClearAnnotations,
  onUndoAnnotation,
  onToggleRecording,
  onSubmitReview,
  isSubmitting
}: ReviewToolbarProps) {
  return (
    <div className="flex flex-col gap-4 p-4 glass rounded-xl border border-border">
      {/* Recording Master Control */}
      <div className="flex items-center justify-between pb-4 border-b border-white/10">
        <div>
          <h3 className="font-semibold">Master Audio Track</h3>
          <p className="text-xs text-muted-foreground mr-4">Speak clearly. Stop recording to finalize.</p>
        </div>
        <button
          onClick={onToggleRecording}
          disabled={isSubmitting}
          className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold transition-all ${
            isRecording 
              ? "bg-destructive text-destructive-foreground animate-pulse border border-destructive" 
              : "bg-card hover:bg-card-hover border border-border text-foreground"
          }`}
        >
          {isRecording ? <CircleStop size={16} /> : <Mic size={16} />}
          {isRecording ? "Stop Recording" : "Start Review"}
        </button>
      </div>

      {/* Canvas Drawing Tools */}
      <h3 className="font-semibold text-sm -mb-2 mt-2">Doodling Tools</h3>
      <div className="flex flex-wrap items-center gap-2 pb-4 border-b border-white/10">
        <button
          onClick={() => onToolChange("cursor")}
          className={`p-2.5 rounded-lg border transition-colors ${currentTool === "cursor" ? "bg-primary/20 border-primary" : "border-transparent hover:bg-card"}`}
          title="Interact with video player"
        >
          <MousePointer2 size={18} />
        </button>

        <div className="w-px h-8 bg-border mx-1" />

        <button
          onClick={() => onToolChange("pencil")}
          className={`p-2.5 rounded-lg border transition-colors ${currentTool === "pencil" ? "bg-primary/20 border-primary" : "border-transparent hover:bg-card"}`}
        >
          <Pencil size={18} />
        </button>
        <button
          onClick={() => onToolChange("eraser")}
          className={`p-2.5 rounded-lg border transition-colors ${currentTool === "eraser" ? "bg-primary/20 border-primary" : "border-transparent hover:bg-card"}`}
        >
          <Eraser size={18} />
        </button>

        <div className="w-px h-8 bg-border mx-2" />

        <div className="flex gap-1.5">
          {COLORS.map(c => (
            <button
              key={c}
              onClick={() => onColorChange(c)}
              className={`w-7 h-7 rounded-full border-2 transition-transform ${currentColor === c ? "scale-110 border-primary" : "border-transparent"}`}
              style={{ backgroundColor: c }}
            />
          ))}
        </div>

        <div className="w-px h-8 bg-border mx-2" />
        
        <div className="flex ml-auto gap-1">
          <button
            onClick={onUndoAnnotation}
            className="p-2.5 rounded-lg hover:bg-secondary text-foreground transition-colors flex items-center gap-2 text-sm"
            title="Undo last stroke"
          >
            <Undo size={16} />
          </button>
          <button
            onClick={onClearAnnotations}
            className="p-2.5 rounded-lg hover:bg-destructive/10 text-destructive transition-colors flex items-center gap-2 text-sm"
            title="Clear all drawings"
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>

      <button
         onClick={onSubmitReview}
         disabled={isSubmitting || isRecording}
         className="mt-2 w-full flex items-center justify-center gap-2 bg-primary hover:bg-primary-hover text-primary-foreground py-3 rounded-xl font-bold transition-all disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <Send size={18} />
        {isSubmitting ? "Uploading Analysis..." : "Publish Review"}
      </button>
    </div>
  );
}
