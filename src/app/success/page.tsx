"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import confetti from "canvas-confetti";
import { useSearchParams } from "next/navigation";
import { confirmSandboxSessionAction } from "@/modules/payments/infrastructure/actions/sandbox.action";

function SuccessContent() {
  const [isReady, setIsReady] = useState(false);
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");

  useEffect(() => {
    // 0. Auto-fulfill for local sandboxes without Webhook setup
    if (sessionId) {
      confirmSandboxSessionAction(sessionId).catch(console.error);
    }

    // 1. Mark ready
    setIsReady(true);
    
    // Fire confetti cascade
    const duration = 3000;
    const animationEnd = Date.now() + duration;

    const interval: any = setInterval(function () {
      const timeLeft = animationEnd - Date.now();

      if (timeLeft <= 0) {
        return clearInterval(interval);
      }

      const particleCount = 50 * (timeLeft / duration);
      confetti({
        particleCount,
        spread: 80,
        origin: { y: 0.6 },
        colors: ["#2563eb", "#3b82f6", "#60a5fa", "#ffffff"],
      });
    }, 250);

    return () => clearInterval(interval);
  }, []);

  if (!isReady) return null;

  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-6 text-center animate-fade-in relative overflow-hidden">
      <div className="absolute inset-0 z-0 bg-primary/5">
        <div className="absolute left-1/4 top-1/4 h-96 w-96 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/20 blur-[120px]" />
        <div className="absolute right-1/4 bottom-1/4 h-96 w-96 translate-x-1/2 translate-y-1/2 rounded-full bg-secondary/20 blur-[120px]" />
      </div>

      <div className="z-10 max-w-md rounded-3xl border border-border bg-card/60 p-10 backdrop-blur-xl shadow-2xl shadow-primary/10">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-success/20 mb-8 border border-success/30 scale-100 animate-pulse-slow">
          <svg
            width="36"
            height="36"
            viewBox="0 0 24 24"
            fill="none"
            className="text-success"
          >
            <path
              d="M20 6L9 17L4 12"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        <h1 className="mb-4 text-3xl font-extrabold text-foreground tracking-tight">
          Payment Successful!
        </h1>
        <p className="mb-8 text-neutral-400 leading-relaxed">
          Your VOD has been successfully uploaded and the payment was processed.
          Our professional coaches will begin reviewing it shortly.
        </p>

        <Link
          href="/dashboard"
          className="inline-flex w-full items-center justify-center rounded-xl bg-primary px-5 py-3.5 text-sm font-semibold text-primary-foreground transition-all hover:bg-primary-hover hover:scale-[1.02] active:scale-[0.98] shadow-lg shadow-primary/20"
        >
          Return to Dashboard
        </Link>
      </div>
    </div>
  );
}

export default function SuccessPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-black" />}>
      <SuccessContent />
    </Suspense>
  );
}
