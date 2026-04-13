"use server";

import { createServerClient } from "@/shared/lib/supabase/server";

export async function confirmSandboxSessionAction(sessionId: string) {
  if (process.env.NODE_ENV !== "development") return; // Security limit
  
  const supabase = await createServerClient();
  const { data: vod } = await supabase.from("vods").select("*").eq("stripe_session_id", sessionId).single();
  
  if (vod && vod.status === "PENDING_PAYMENT") {
    await supabase.from("vods").update({ status: "ASSIGNED" }).eq("id", vod.id);
  }
}
