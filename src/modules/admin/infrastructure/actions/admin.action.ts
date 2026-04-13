"use server";

import { createServerClient } from "@/shared/lib/supabase/server";
import { SupabaseProfileRepository } from "@/modules/profiles/infrastructure/SupabaseProfileRepository";
import { SupabaseVodRepository } from "@/modules/vods/infrastructure/SupabaseVodRepository";
import type { UserRole } from "@/modules/profiles/domain/models/Profile";
import { err, ok } from "@/shared/types/Result";
import { revalidatePath } from "next/cache";

/**
 * Validates that the current caller is an admin.
 * Re-using Server Actions across domain layers requires strict auth checking here.
 */
async function requireAdmin() {
  const supabase = await createServerClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return null;

  const repo = new SupabaseProfileRepository(supabase);
  const profileResult = await repo.findById(user.id);

  if (!profileResult.success || !profileResult.data) return null;

  if (profileResult.data.role !== "admin") {
    return null;
  }

  return { supabase, user };
}

export async function updateRoleAction(userId: string, newRole: UserRole) {
  const adminContext = await requireAdmin();
  if (!adminContext) {
    return err("Unauthorized: Superadmin access required.");
  }

  const repo = new SupabaseProfileRepository(adminContext.supabase);
  const result = await repo.updateRole(userId, newRole);

  if (result.success) {
    revalidatePath("/admin/dashboard");
  }
  return result;
}

export async function deleteVodAction(vodId: string, videoUrl: string) {
  const adminContext = await requireAdmin();
  if (!adminContext) {
    return err("Unauthorized: Superadmin access required.");
  }

  const vodRepo = new SupabaseVodRepository(adminContext.supabase);

  // 1. Delete from storage first to prevent orphaned files
  const storageResult = await vodRepo.deleteVideoFile(videoUrl);
  if (!storageResult.success) {
    // If it fails because file doesn't exist, we might still want to delete DB record,
    // but for now we try strict execution.
    console.warn("Storage deletion failed, but continuing DB deletion", storageResult.error);
  }

  // 2. Delete database record
  const dbResult = await vodRepo.deleteVod(vodId);

  if (dbResult.success) {
    revalidatePath("/admin/dashboard");
  }

  return dbResult;
}

export async function assignCoachAction(vodId: string, coachId: string | null) {
  const adminContext = await requireAdmin();
  if (!adminContext) {
    return err("Unauthorized: Superadmin access required.");
  }

  const vodRepo = new SupabaseVodRepository(adminContext.supabase);
  
  // If we assign a coach and it was PENDING_PAYMENT or ASSIGNED, we make sure it stays ASSIGNED until they Review it.
  const result = await vodRepo.update(vodId, { 
    coachId: coachId,
    status: coachId ? "ASSIGNED" as any : "PENDING_PAYMENT" as any // Fallback logic
  });

  if (result.success) {
    revalidatePath("/admin/dashboard");
    revalidatePath("/pro/dashboard");
  }

  return result;
}
