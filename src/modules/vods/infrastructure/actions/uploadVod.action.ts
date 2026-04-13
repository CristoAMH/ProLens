"use server";

import type { Result } from "@/shared/types/Result";
import { err } from "@/shared/types/Result";
import type { Vod } from "../../domain/models/Vod";
import { UploadVodUseCase } from "../../application/UploadVodUseCase";
import { SupabaseVodRepository } from "../SupabaseVodRepository";
import { createServerClient } from "@/shared/lib/supabase/server";

/**
 * Serializable VOD response (dates as ISO strings for client transport).
 */
export interface VodResponse {
  id: string;
  studentId: string;
  coachId: string | null;
  videoUrl: string;
  status: string;
  price: number;
  createdAt: string;
  updatedAt: string;
}

/**
 * Serializable result type for Server Action responses.
 */
export type ActionResult<T> =
  | { success: true; data: T }
  | { success: false; error: string };

/**
 * Convert a Vod domain entity to a serializable response.
 */
function toResponse(vod: Vod): VodResponse {
  return {
    id: vod.id,
    studentId: vod.studentId,
    coachId: vod.coachId,
    videoUrl: vod.videoUrl,
    status: vod.status,
    price: vod.price,
    createdAt: vod.createdAt.toISOString(),
    updatedAt: vod.updatedAt.toISOString(),
  };
}

/**
 * Server Action: Upload a VOD.
 *
 * Receives FormData with:
 * - `video`: File — the video file
 * - `price`: string — the review price
 *
 * Note: studentId is currently mocked. Will be replaced with
 * actual auth when Supabase Auth is integrated.
 */
export async function uploadVodAction(
  formData: FormData
): Promise<ActionResult<VodResponse>> {
  try {
    // Extract fields from FormData
    const videoFile = formData.get("video");
    const priceStr = formData.get("price");

    if (!videoFile || !(videoFile instanceof File)) {
      return err("No video file provided.");
    }

    const price = parseFloat(priceStr as string);
    if (isNaN(price)) {
      return err("Invalid price value.");
    }

    // TODO: Replace with actual authenticated user ID from Supabase Auth
    const studentId = "00000000-0000-0000-0000-000000000001";

    // Wire up: create adapter, inject into use case
    const supabase = createServerClient();
    const vodRepository = new SupabaseVodRepository(supabase);
    const useCase = new UploadVodUseCase(vodRepository);

    // Execute
    const result: Result<Vod> = await useCase.execute({
      file: videoFile,
      studentId,
      price,
    });

    if (!result.success) {
      return { success: false, error: result.error };
    }

    return { success: true, data: toResponse(result.data) };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "An unexpected error occurred.";
    return { success: false, error: message };
  }
}
