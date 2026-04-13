"use client";

import { useEffect, useRef, useState, use } from "react";
import { createBrowserClient } from "@supabase/ssr";
import dynamic from "next/dynamic";

const VideoCanvasPlayer = dynamic(
  () => import("@/modules/reviews/infrastructure/ui/VideoCanvasPlayer").then(mod => mod.VideoCanvasPlayer),
  { ssr: false }
);
import { ReviewToolbar } from "@/modules/reviews/infrastructure/ui/ReviewToolbar";
import { AudioRecorderService } from "@/modules/reviews/infrastructure/services/AudioRecorderService";
import type { ReviewAnnotation } from "@/modules/reviews/domain/models/Review";
import { submitReviewAction } from "@/modules/reviews/infrastructure/actions/review.action";
import { useRouter } from "next/navigation";

export default function ProReviewRoom({ params }: { params: Promise<{ id: string }> }) {
  // Fix Next.js 15 params unwrapping
  const { id: vodId } = use(params);
  const router = useRouter();

  // Loaders and State
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [annotations, setAnnotations] = useState<ReviewAnnotation[]>([]);
  const [currentTool, setCurrentTool] = useState<"cursor" | "pencil" | "eraser">("cursor");
  const [currentColor, setCurrentColor] = useState<string>("#ef4444");

  const handleUndo = () => {
    setAnnotations(prev => prev.slice(0, -1));
  };

  const [isRecording, setIsRecording] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const recorderRef = useRef<AudioRecorderService>(new AudioRecorderService());
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null);

  // Fetch VOD URL securely using the browser client
  useEffect(() => {
    const fetchVod = async () => {
      const supabase = createBrowserClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
      );
      const { data } = await supabase.from("vods").select("video_url").eq("id", vodId).single();
      if (data) {
        setVideoUrl(data.video_url);
      }
    };
    fetchVod();
  }, [vodId]);

  // Audio Recording Handlers
  const toggleRecording = async () => {
    if (isRecording) {
      // Stop logic
      if (videoRef.current) videoRef.current.pause();
      const blob = await recorderRef.current.stopRecording();
      setRecordedBlob(blob);
      setIsRecording(false);
    } else {
      // Start logic
      try {
        await recorderRef.current.startRecording();
        setIsRecording(true);
        if (videoRef.current) {
          // Restart video to 0 to ensure full sync on play
          videoRef.current.currentTime = 0;
          videoRef.current.play();
        }
      } catch (e) {
        alert("Microphone permission denied or unavailable.");
      }
    }
  };

  const handleClearAnnotations = () => {
    if (confirm("Clear all drawings across the entire video?")) {
      setAnnotations([]);
    }
  };

  const handleSubmit = async () => {
    if (!recordedBlob) {
      alert("You need to record an audio track first.");
      return;
    }

    setIsSubmitting(true);
    const result = await submitReviewAction(vodId, JSON.stringify(annotations), recordedBlob);

    if (result && !result.success) {
      alert("Error submitting review: " + result.error);
      setIsSubmitting(false);
    } else {
      // Success, route back to pro dashboard
      router.push("/pro/dashboard");
    }
  };

  if (!videoUrl) return <div className="p-20 text-center animate-pulse">Loading Video Framework...</div>;

  return (
    <div className="min-h-screen bg-black text-white selection:bg-primary/30 relative">
      <div className="absolute inset-0 bg-primary/5 blur-[150px] pointer-events-none" />

      {/* Top Header */}
      <header className="px-6 py-4 flex items-center justify-between border-b border-white/10 glass z-10 relative">
        <div>
          <h1 className="text-xl font-bold tracking-tight">ProLens <span className="font-light text-primary">Master Room</span></h1>
          <p className="text-xs text-muted-foreground mt-0.5">VOD ID: {vodId.split("-")[0]}</p>
        </div>
        
        {isRecording && (
          <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-destructive/20 border border-destructive text-destructive text-xs font-semibold animate-pulse">
            <div className="w-2 h-2 rounded-full bg-destructive" /> RECORDING
          </div>
        )}
      </header>

      <div className="p-6 max-w-[1600px] mx-auto grid lg:grid-cols-4 gap-6 relative z-10">
        <div className="lg:col-span-3">
           <VideoCanvasPlayer
             videoRef={videoRef}
             videoUrl={videoUrl}
             annotations={annotations}
             setAnnotations={setAnnotations}
             currentTool={currentTool}
             currentColor={currentColor}
             isInteractive={true} // Allow coach to draw
           />
           <p className="text-xs text-muted-foreground mt-4 ml-2">Tip: Press Play on the video controls. Drawing on the screen will automatically pause the video to help you detail your feedback.</p>
        </div>

        <div className="lg:col-span-1">
          <ReviewToolbar
            currentTool={currentTool}
            currentColor={currentColor}
            isRecording={isRecording}
            onToolChange={setCurrentTool}
            onColorChange={setCurrentColor}
            onClearAnnotations={handleClearAnnotations}
            onUndoAnnotation={handleUndo}
            onToggleRecording={toggleRecording}
            onSubmitReview={handleSubmit}
            isSubmitting={isSubmitting}
          />
        </div>
      </div>
    </div>
  );
}
