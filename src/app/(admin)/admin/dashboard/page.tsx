import { createServerClient } from "@/shared/lib/supabase/server";
import { SupabaseProfileRepository } from "@/modules/profiles/infrastructure/SupabaseProfileRepository";
import { SupabaseVodRepository } from "@/modules/vods/infrastructure/SupabaseVodRepository";
import AdminClientPanel from "./AdminClientPanel";
import { redirect } from "next/navigation";

export const metadata = {
  title: "Admin Dashboard — ProLens",
};

export default async function AdminDashboardPage() {
  const supabase = await createServerClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const profileRepo = new SupabaseProfileRepository(supabase);
  const vodRepo = new SupabaseVodRepository(supabase);

  // Verify Admin strictly before fetching sensitive catalog data
  const myProfileResult = await profileRepo.findById(user.id);
  if (!myProfileResult.success || myProfileResult.data?.role !== "admin") {
    redirect("/dashboard");
  }

  // Fetch all users and all VODs for the Master Dashboard
  const profilesResult = await profileRepo.findAllProfiles();
  const vodsResult = await vodRepo.findAllVods();

  const profiles = profilesResult.success ? profilesResult.data : [];
  const vods = vodsResult.success ? vodsResult.data : [];

  return (
    <div className="relative min-h-screen">
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 right-1/4 h-80 w-80 rounded-full bg-destructive/10 blur-[120px]" />
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-6 py-10">
        <div className="mb-10 flex items-end justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-destructive">Superadmin Hub</h1>
            <p className="mt-2 text-muted-foreground">
              God mode activated. Manage users and destroy VODs.
            </p>
          </div>
          <div className="rounded-full bg-destructive/20 px-4 py-1.5 text-sm font-medium text-destructive border border-destructive/30">
            RESTRICTED AREA
          </div>
        </div>

        <AdminClientPanel initialProfiles={profiles} initialVods={vods} />
      </div>
    </div>
  );
}
