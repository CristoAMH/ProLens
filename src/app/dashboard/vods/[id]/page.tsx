"use client";

import { useEffect, useRef, useState, use } from "react";
import { createBrowserClient } from "@supabase/ssr";
import type { ReviewAnnotation } from "@/modules/reviews/domain/models/Review";
import dynamic from "next/dynamic";

const VideoCanvasPlayer = dynamic(
  () => import("@/modules/reviews/infrastructure/ui/VideoCanvasPlayer").then(mod => mod.VideoCanvasPlayer),
  { ssr: false }
);

export default function StudentReviewViewer({ params }: { params: Promise<{ id: string }> }) {
  const { id: vodId } = use(params);
  
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [annotations, setAnnotations] = useState<ReviewAnnotation[]>([]);
  const [isReady, setIsReady] = useState(false);

  // We need refs to synchronize playback natively
  const videoRef = useRef<HTMLVideoElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);

  // Fetch the original VOD and the attached Review
  useEffect(() => {
    const fetchFullContext = async () => {
      const supabase = createBrowserClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
      );

      // 1. Fetch original video
      const { data: vodData } = await supabase.from("vods").select("video_url, status").eq("id", vodId).single();
      if (vodData) setVideoUrl(vodData.video_url);

      // 2. Fetch completed review
      if (vodData?.status === "COMPLETED") {
        const { data: reviewData } = await supabase.from("reviews").select("*").eq("vod_id", vodId).single();
        if (reviewData) {
          setAudioUrl(reviewData.audio_url);
          setAnnotations(reviewData.annotations || []);
        }
      }

      setIsReady(true);
    };

    fetchFullContext();
  }, [vodId]);

  // Dual Playback Sync Hooks
  useEffect(() => {
    const video = videoRef.current;
    const audio = audioRef.current;

    if (!video || !audio) return;

    // When the video plays, play the audio
    const handlePlay = () => audio.play();
    // When the video pauses, pause the audio
    const handlePause = () => audio.pause();
    // When video is seeked, seek the audio to match (Wait, master audio may be longer. 
    // Actually, tying them 1:1 works if they were recorded synchronously from time=0)
    const handleSeek = () => { audio.currentTime = video.currentTime; };

    video.addEventListener("play", handlePlay);
    video.addEventListener("pause", handlePause);
    video.addEventListener("seeked", handleSeek);

    return () => {
      video.removeEventListener("play", handlePlay);
      video.removeEventListener("pause", handlePause);
      video.removeEventListener("seeked", handleSeek);
    };
  }, [isReady]);

  if (!isReady) return <div className="p-20 text-center animate-pulse">Loading Coach Feedback...</div>;

  return (
    <div className="min-h-screen p-8 max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Your Coach Review</h1>
        <p className="text-muted-foreground mt-2">Watch the VOD while listening to your Coach. Drawings will appear automatically.</p>
      </div>

      <div className="rounded-2xl border border-primary/20 bg-card p-6 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-primary/10 rounded-full blur-[100px] pointer-events-none" />
        
        {/* Hidden Audio track tied to the video */}
        {audioUrl && <audio ref={audioRef} src={audioUrl} preload="auto" />}
        
        <div className="relative z-10 rounded-xl overflow-hidden shadow-black/50 shadow-2xl">
           <VideoCanvasPlayer
             videoRef={videoRef}
             videoUrl={videoUrl!}
             annotations={annotations}
             setAnnotations={() => {}} // Read-only for student
             currentTool="pencil" // Doesn't matter
             currentColor="#000" // Doesn't matter
             isInteractive={false} // READ. ONLY. Very important.
           />
        </div>

        {!audioUrl ? (
          <div className="mt-6 rounded-lg bg-secondary/50 border border-border p-4 text-center">
             <p className="font-medium text-muted-foreground">The coach has not submitted the final review yet. You are watching the raw VOD.</p>
          </div>
        ) : (
          <div className="mt-6 flex items-center justify-between px-4 py-3 bg-secondary/30 rounded-xl border border-primary/20">
             <div className="flex items-center gap-3">
               <div className="w-10 h-10 rounded-full bg-primary/20 flex flex-center items-center justify-center">
                 🎤
               </div>
               <div>
                  <h3 className="font-semibold text-sm">Dual Playback Active</h3>
                  <p className="text-xs text-muted-foreground">The coach's voice and annotations are synced magically.</p>
               </div>
             </div>
          </div>
        )}
      </div>
    </div>
  );
}
