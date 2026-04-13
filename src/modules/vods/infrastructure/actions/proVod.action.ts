"use server";

import type { Result } from "@/shared/types/Result";
import { err } from "@/shared/types/Result";
import { VodStatus } from "../../domain/models/Vod";
import { createServerClient } from "@/shared/lib/supabase/server";
import { SupabaseVodRepository } from "../SupabaseVodRepository";

export async function startReviewAction(vodId: string): Promise<Result<void>> {
  try {
    const supabase = await createServerClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return err("Unauthorized");

    const coachId = user.id;
    const repository = new SupabaseVodRepository(supabase);

    const updateResult = await repository.update(vodId, {
      status: VodStatus.IN_REVIEW,
      coachId,
    });

    if (!updateResult.success) {
      return err(updateResult.error);
    }
    return { success: true, data: undefined };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return err(message);
  }
}

export async function setEstimatedDateAction(vodId: string, dateStr: string): Promise<Result<void>> {
  try {
    const supabase = await createServerClient();
    const repository = new SupabaseVodRepository(supabase);
    
    // Convert string to Date
    const date = new Date(dateStr);

    const updateResult = await repository.update(vodId, {
      estimatedDeliveryDate: date,
    });

    if (!updateResult.success) {
      return err(updateResult.error);
    }
    return { success: true, data: undefined };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return err(message);
  }
}
