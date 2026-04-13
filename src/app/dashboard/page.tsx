import type { Metadata } from "next";
import { UploadVodCard } from "@/modules/vods/infrastructure/ui/UploadVodCard";

export const metadata: Metadata = {
  title: "Dashboard — ProLens",
  description: "Upload and manage your VOD review requests.",
};

export default function DashboardPage() {
  return (
    <div className="relative">
      {/* Background glow effects */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 right-1/4 h-80 w-80 rounded-full bg-primary/8 blur-[100px]" />
        <div className="absolute top-1/2 -left-20 h-60 w-60 rounded-full bg-secondary/6 blur-[80px]" />
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-6 py-10">
        {/* Page Header */}
        <div className="mb-10 animate-fade-in">
          <h1 className="text-3xl font-bold text-foreground">
            Student Dashboard
          </h1>
          <p className="mt-2 text-muted-foreground">
            Upload your gameplay VODs and get professional coaching feedback.
          </p>
        </div>

        {/* Dashboard Grid */}
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Stats Cards */}
          <div className="lg:col-span-2 grid gap-4 sm:grid-cols-3">
            <StatCard
              label="Total VODs"
              value="0"
              icon={
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  className="text-primary"
                >
                  <path
                    d="M15 10L19.5528 7.72361C20.2177 7.39116 21 7.87465 21 8.61803V15.382C21 16.1253 20.2177 16.6088 19.5528 16.2764L15 14"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <rect
                    x="3"
                    y="6"
                    width="12"
                    height="12"
                    rx="2"
                    stroke="currentColor"
                    strokeWidth="2"
                  />
                </svg>
              }
            />
            <StatCard
              label="In Review"
              value="0"
              icon={
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  className="text-warning"
                >
                  <circle
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="2"
                  />
                  <path
                    d="M12 6V12L16 14"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>
              }
            />
            <StatCard
              label="Completed"
              value="0"
              icon={
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  className="text-success"
                >
                  <path
                    d="M20 6L9 17L4 12"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              }
            />
          </div>

          {/* Upload Card — Spans 1 column on large, full width on small */}
          <div className="lg:row-span-2">
            <UploadVodCard />
          </div>

          {/* Recent VODs — Empty State */}
          <div className="lg:col-span-2 rounded-2xl border border-border bg-card p-6 animate-slide-up">
            <h2 className="mb-4 text-lg font-semibold text-foreground">
              Recent VODs
            </h2>
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-card border border-border">
                <svg
                  width="28"
                  height="28"
                  viewBox="0 0 24 24"
                  fill="none"
                  className="text-muted"
                >
                  <path
                    d="M15 10L19.5528 7.72361C20.2177 7.39116 21 7.87465 21 8.61803V15.382C21 16.1253 20.2177 16.6088 19.5528 16.2764L15 14"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <rect
                    x="3"
                    y="6"
                    width="12"
                    height="12"
                    rx="2"
                    stroke="currentColor"
                    strokeWidth="2"
                  />
                </svg>
              </div>
              <p className="text-sm font-medium text-muted-foreground">
                No VODs uploaded yet
              </p>
              <p className="mt-1 text-xs text-muted">
                Upload your first gameplay video to get started
              </p>
            </div>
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
