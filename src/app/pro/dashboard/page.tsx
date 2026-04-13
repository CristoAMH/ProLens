import { createServerClient } from "@/shared/lib/supabase/server";
import { SupabaseVodRepository } from "@/modules/vods/infrastructure/SupabaseVodRepository";
import { VodStatus } from "@/modules/vods/domain/models/Vod";
import { format } from "date-fns"; // Fallback to basic if date-fns is not there.. we'll use native instead
import ProVodClientCard from "./ProVodClientCard";

export const metadata = {
  title: "Pro Dashboard — ProLens",
};

export default async function ProDashboardPage() {
  const supabase = await createServerClient();
  const repository = new SupabaseVodRepository(supabase);

  // Fetch all ASSIGNED and IN_REVIEW VODs (for demo)
  // In a real app, findAssignedVods might return all VODs assigned to THIS pro
  // We'll just fetch all assigned as a general pool.
  const result = await repository.findAssignedVods();
  const assignedVods = result.success ? result.data : [];

  return (
    <div className="relative min-h-screen">
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 right-1/4 h-80 w-80 rounded-full bg-primary/8 blur-[100px]" />
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-6 py-10">
        <div className="mb-10 animate-fade-in flex items-end justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Coach Dashboard</h1>
            <p className="mt-2 text-muted-foreground">
              Manage your assigned VODs and provide top-tier feedback.
            </p>
          </div>
          <div className="rounded-full bg-primary/20 px-4 py-1.5 text-sm font-medium text-primary border border-primary/30">
            Pro Mode Activated
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
          <h2 className="mb-6 text-lg font-semibold border-b border-border pb-4">
            VODs Pending Review
          </h2>

          {assignedVods.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-card border border-border">
                <svg
                  width="28"
                  height="28"
                  viewBox="0 0 24 24"
                  fill="none"
                  className="text-muted-foreground"
                >
                  <path
                    d="M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22Z"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M12 8V12L15 15"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>
              </div>
              <p className="text-sm font-medium text-muted-foreground">
                No VODs assigned currently.
              </p>
              <p className="mt-1 text-xs text-muted">
                When students purchase a review, they will appear here.
              </p>
            </div>
          ) : (
            <div className="grid gap-4">
              {assignedVods.map((vod) => (
                <ProVodClientCard
                  key={vod.id}
                  id={vod.id}
                  studentId={vod.studentId}
                  createdAt={vod.createdAt.toISOString()}
                  status={vod.status}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
