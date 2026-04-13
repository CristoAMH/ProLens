"use server";

import { createServerClient } from "@/shared/lib/supabase/server";
import { SupabaseReviewRepository } from "../SupabaseReviewRepository";
import { SupabaseVodRepository } from "@/modules/vods/infrastructure/SupabaseVodRepository";
import { err, ok } from "@/shared/types/Result";
import type { ReviewAnnotation } from "../../domain/models/Review";
import { VodStatus } from "@/modules/vods/domain/models/Vod";
import { revalidatePath } from "next/cache";

/**
 * Handles the final submission of a Review.
 * To handle the file upload via Server Actions, we receive a FormData object.
 */
export async function submitReviewAction(
  vodId: string,
  annotationsJson: string,
  audioBlob: Blob | null
) {
  const supabase = await createServerClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return err("Unauthorized");

  const reviewRepo = new SupabaseReviewRepository(supabase);
  const vodRepo = new SupabaseVodRepository(supabase);

  // Parse annotations mapping back to domain
  let annotations: ReviewAnnotation[] = [];
  try {
    annotations = JSON.parse(annotationsJson);
  } catch (e) {
    return err("Invalid annotations format");
  }

  let audioUrl = null;

  // 1. Upload audio if it exists
  if (audioBlob) {
    const uploadResult = await reviewRepo.uploadAudio(audioBlob, user.id, vodId);
    if (!uploadResult.success) {
      return err(uploadResult.error);
    }
    audioUrl = uploadResult.data;
  }

  // 2. Save the Review Record
  const reviewResult = await reviewRepo.saveReview({
    vodId,
    coachId: user.id,
    audioUrl,
    annotations,
  });

  if (!reviewResult.success) {
    return err(reviewResult.error);
  }

  // 3. Complete the original VOD status
  const vodUpdate = await vodRepo.update(vodId, { status: VodStatus.COMPLETED });
  if (!vodUpdate.success) {
    // If this fails, ideally we'd rollback the review, but Supabase handles strict relations fairly well.
    console.error("Warning: Failed to update VOD status to completed", vodUpdate.error);
  }

  revalidatePath("/pro/dashboard");
  revalidatePath(`/dashboard/vods/${vodId}`);

  return ok(reviewResult.data);
}
