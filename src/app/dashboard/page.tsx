import type { Metadata } from "next";
import { UploadVodCard } from "@/modules/vods/infrastructure/ui/UploadVodCard";

import { createServerClient } from "@/shared/lib/supabase/server";
import { SupabaseVodRepository } from "@/modules/vods/infrastructure/SupabaseVodRepository";
import Link from "next/link";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
  title: "Dashboard — ProLens",
  description: "Upload and manage your VOD review requests.",
};

export default async function DashboardPage() {
  const supabase = await createServerClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const vodRepo = new SupabaseVodRepository(supabase);
  const result = await vodRepo.findByStudentId(user.id);
  const vods = result.success ? result.data : [];

  const totalVods = vods.length;
  const inReview = vods.filter(v => v.status === "ASSIGNED" || v.status === "IN_REVIEW").length;
  const completed = vods.filter(v => v.status === "COMPLETED").length;

  return (
    <div className="relative">
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 right-1/4 h-80 w-80 rounded-full bg-primary/8 blur-[100px]" />
        <div className="absolute top-1/2 -left-20 h-60 w-60 rounded-full bg-secondary/6 blur-[80px]" />
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-6 py-10">
        <div className="mb-10 animate-fade-in">
          <h1 className="text-3xl font-bold text-foreground">
            Student Dashboard
          </h1>
          <p className="mt-2 text-muted-foreground">
            Upload your gameplay VODs and get professional coaching feedback.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 grid gap-4 sm:grid-cols-3">
            <StatCard label="Total VODs" value={totalVods.toString()} icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" className="text-primary"><path d="M15 10L19.5528 7.72361C20.2177 7.39116 21 7.87465 21 8.61803V15.382C21 16.1253 20.2177 16.6088 19.5528 16.2764L15 14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/><rect x="3" y="6" width="12" height="12" rx="2" stroke="currentColor" strokeWidth="2"/></svg>} />
            <StatCard label="In Logic" value={inReview.toString()} icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" className="text-warning"><circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2"/><path d="M12 6V12L16 14" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>} />
            <StatCard label="Completed" value={completed.toString()} icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" className="text-success"><path d="M20 6L9 17L4 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>} />
          </div>

          <div className="lg:row-span-2">
            <UploadVodCard />
          </div>

          <div className="lg:col-span-2 rounded-2xl border border-border bg-card p-6 min-h-[300px]">
            <h2 className="mb-4 text-lg font-semibold text-foreground border-b border-white/5 pb-3">My VODs</h2>
            
            {vods.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                 <p className="text-sm font-medium text-muted-foreground">No VODs uploaded yet</p>
                 <p className="mt-1 text-xs text-muted">Upload your first gameplay video to get started</p>
              </div>
            ) : (
              <div className="grid gap-3">
                {vods.map(vod => (
                  <Link key={vod.id} href={`/dashboard/vods/${vod.id}`} className="block">
                    <div className="flex items-center justify-between rounded-xl border border-border bg-background p-4 hover:border-primary transition-colors cursor-pointer group">
                      <div>
                        <h3 className="font-medium text-sm">VOD: {vod.id.split("-")[0]}</h3>
                        <p className="text-xs text-muted-foreground mt-1">{vod.createdAt.toLocaleDateString()}</p>
                      </div>
                      <div className="flex items-center gap-4">
                        <span className={`px-2 py-1 rounded text-[10px] font-bold ${
                          vod.status === "COMPLETED" ? "bg-success/20 text-success" : 
                          vod.status === "PENDING_PAYMENT" ? "bg-destructive/20 text-destructive" : "bg-warning/20 text-warning"
                        }`}>
                          {vod.status}
                        </span>
                        <div className="text-primary opacity-0 group-hover:opacity-100 transition-opacity">
                          →
                        </div>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/** Stat card component */
function StatCard({
  label,
  value,
  icon,
}: {
  label: string;
  value: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5 transition-all duration-300 hover:border-border-hover animate-slide-up">
      <div className="mb-3 flex items-center gap-2.5">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-card border border-border">
          {icon}
        </div>
        <span className="text-sm text-muted-foreground">{label}</span>
      </div>
      <p className="text-2xl font-bold text-foreground">{value}</p>
    </div>
  );
}
