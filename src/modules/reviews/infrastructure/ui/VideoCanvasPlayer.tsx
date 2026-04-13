"use client";

import { useRef, useState, useEffect } from "react";
import { Stage, Layer, Line } from "react-konva";
import type { ReviewAnnotation } from "../../domain/models/Review";

interface VideoCanvasPlayerProps {
  videoUrl: string;
  annotations: ReviewAnnotation[];
  setAnnotations: React.Dispatch<React.SetStateAction<ReviewAnnotation[]>>;
  currentTool: "cursor" | "pencil" | "eraser";
  currentColor: string;
  isInteractive: boolean;
  onVideoPlayPause?: (isPlaying: boolean) => void;
  videoRef: React.RefObject<HTMLVideoElement | null>;
}

export function VideoCanvasPlayer({
  videoUrl,
  annotations,
  setAnnotations,
  currentTool,
  currentColor,
  isInteractive,
  onVideoPlayPause,
  videoRef,
}: VideoCanvasPlayerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 800, height: 450 });
  const [isDrawing, setIsDrawing] = useState(false);
  const [currentLine, setCurrentLine] = useState<number[]>([]);
  const [viewportTime, setViewportTime] = useState(0);

  // Auto-resize canvas to match video container
  useEffect(() => {
    const handleResize = () => {
      if (containerRef.current) {
        setDimensions({
          width: containerRef.current.offsetWidth,
          height: containerRef.current.offsetHeight,
        });
      }
    };
    window.addEventListener("resize", handleResize);
    handleResize();
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Sync video time strictly for rendering annotations during playback
  useEffect(() => {
    if (!videoRef.current) return;
    const interval = setInterval(() => {
      setViewportTime(videoRef.current?.currentTime || 0);
    }, 100);
    return () => clearInterval(interval);
  }, [videoRef]);

  // Handle Drawing Logic
  const handleMouseDown = (e: any) => {
    if (!isInteractive || currentTool !== "pencil") return;

    // Auto-pause video when starting to draw (UX improvement)
    if (videoRef.current && !videoRef.current.paused) {
      videoRef.current.pause();
      if (onVideoPlayPause) onVideoPlayPause(false);
    }

    setIsDrawing(true);
    const pos = e.target.getStage().getPointerPosition();
    setCurrentLine([pos.x, pos.y]);
  };

  const handleMouseMove = (e: any) => {
    if (!isDrawing || !isInteractive || currentTool !== "pencil") return;
    const stage = e.target.getStage();
    const point = stage.getPointerPosition();
    setCurrentLine(prev => [...prev, point.x, point.y]);
  };

  const handleMouseUp = () => {
    if (!isDrawing) return;
    setIsDrawing(false);

    // Save annotation to the master list with the exact video timestamp
    if (currentLine.length > 0 && videoRef.current) {
      const newAnnotation: ReviewAnnotation = {
        timestamp: videoRef.current.currentTime,
        type: "line",
        points: currentLine,
        color: currentColor,
        strokeWidth: 4,
      };
      setAnnotations(prev => [...prev, newAnnotation]);
      setCurrentLine([]); // Reset buffer
    }
  };

  return (
    <div ref={containerRef} className="relative w-full aspect-video bg-black rounded-xl overflow-hidden border border-border">
      <video
        ref={videoRef}
        src={videoUrl}
        className="absolute inset-0 w-full h-full object-contain"
        controls={true} // Always show native controls
        crossOrigin="anonymous"
      />
      
      {/* Konva Overlay Layer */}
      <div 
        className={`absolute top-0 right-0 left-0 bottom-0 z-10 ${(!isInteractive || currentTool === "cursor") ? "pointer-events-none" : ""}`}
      >
        <Stage
          width={dimensions.width}
          height={dimensions.height}
          onMouseDown={handleMouseDown}
          onMousemove={handleMouseMove}
          onMouseup={handleMouseUp}
          onTouchStart={handleMouseDown}
          onTouchMove={handleMouseMove}
          onTouchEnd={handleMouseUp}
          style={{ cursor: isInteractive && currentTool === "pencil" ? "crosshair" : "default" }}
        >
          <Layer>
            {/* Render completed annotations that match the current time interval */}
            {/* For now, we render annotations that were drawn within +/- 2 seconds of viewport time */}
            {annotations.filter(a => Math.abs(a.timestamp - viewportTime) < 3.0).map((ann, i) => (
               <Line
                 key={i}
                 points={ann.points}
                 stroke={ann.color}
                 strokeWidth={ann.strokeWidth}
                 tension={0.5}
                 lineCap="round"
                 lineJoin="round"
                 opacity={1 - (Math.abs(ann.timestamp - viewportTime) / 3.0)} // Fade out effect natively
               />
            ))}

            {/* Render line currently being drawn */}
            {isDrawing && (
              <Line
                points={currentLine}
                stroke={currentColor}
                strokeWidth={4}
                tension={0.5}
                lineCap="round"
                lineJoin="round"
              />
            )}
          </Layer>
        </Stage>
      </div>
    </div>
  );
}
