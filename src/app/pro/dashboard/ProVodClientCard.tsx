"use client";

import { useState } from "react";
import { startReviewAction, setEstimatedDateAction } from "@/modules/vods/infrastructure/actions/proVod.action";

import { useRouter } from "next/navigation";

interface ProVodClientCardProps {
  id: string;
  studentId: string;
  createdAt: string;
  status: string;
}

export default function ProVodClientCard({ id, studentId, createdAt, status: initialStatus }: ProVodClientCardProps) {
  const [status, setStatus] = useState(initialStatus);
  const [date, setDate] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleStartReview = async () => {
    setIsLoading(true);
    const result = await startReviewAction(id);
    setIsLoading(false);
    
    if (result.success) {
      setStatus("IN_REVIEW");
      router.push(`/pro/review/${id}`);
    } else {
      alert(`Error: ${result.error}`);
    }
  };

  const handleSetDate = async () => {
    if (!date) return;
    setIsLoading(true);
    const result = await setEstimatedDateAction(id, date);
    setIsLoading(false);

    if (result.success) {
      alert("Estimated date successfully set!");
      setDate("");
    } else {
      alert(`Error: ${result.error}`);
    }
  };

  return (
    <div className="flex flex-col md:flex-row items-start md:items-center justify-between rounded-xl border border-border bg-card-hover p-4 transition-all">
      <div className="mb-4 md:mb-0">
        <p className="text-sm font-semibold text-foreground">VOD: {id.split("-")[0]}...</p>
        <p className="text-xs text-muted-foreground mt-1">Student: {studentId.split("-")[0]}...</p>
        <p className="text-xs text-muted mt-1">Uploaded: {new Date(createdAt).toLocaleDateString()}</p>
        <span className={`mt-3 inline-block rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
          status === "ASSIGNED" ? "bg-warning/15 text-warning" : "bg-primary/15 text-primary"
        }`}>
          {status.replace("_", " ")}
        </span>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
        <div className="flex gap-2">
           <input 
             type="date" 
             value={date}
             onChange={(e) => setDate(e.target.value)}
             className="rounded-lg border border-border bg-background px-3 py-1.5 text-sm w-full md:w-auto"
           />
           <button 
             onClick={handleSetDate}
             disabled={isLoading || !date}
             className="whitespace-nowrap rounded-lg bg-secondary px-4 py-2 text-sm font-medium text-secondary-foreground hover:bg-secondary/80 disabled:opacity-50"
           >
             Set Date
           </button>
        </div>

        {status === "ASSIGNED" && (
          <button
            onClick={handleStartReview}
            disabled={isLoading}
            className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary-hover shadow-lg shadow-primary/20 disabled:opacity-50"
          >
            Start Review
          </button>
        )}
        
        {status === "IN_REVIEW" && (
           <button
            onClick={() => router.push(`/pro/review/${id}`)}
            className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary-hover shadow-lg shadow-primary/20"
          >
            Enter Room
          </button>
        )}
      </div>
    </div>
  );
}
