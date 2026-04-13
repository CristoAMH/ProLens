import type { SupabaseClient } from "@supabase/supabase-js";
import type { IReviewRepository } from "../domain/ports/IReviewRepository";
import type { Review, CreateReviewData } from "../domain/models/Review";
import type { Result } from "@/shared/types/Result";
import { ok, err } from "@/shared/types/Result";

export class SupabaseReviewRepository implements IReviewRepository {
  constructor(private readonly supabase: SupabaseClient) {}

  private mapToDomain(row: any): Review {
    return {
      id: row.id,
      vodId: row.vod_id,
      coachId: row.coach_id,
      audioUrl: row.audio_url,
      annotations: row.annotations || [],
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at),
    };
  }

  async saveReview(data: CreateReviewData): Promise<Result<Review>> {
    const { data: row, error } = await this.supabase
      .from("reviews")
      .insert({
        vod_id: data.vodId,
        coach_id: data.coachId,
        audio_url: data.audioUrl,
        annotations: data.annotations,
      })
      .select()
      .single();

    if (error) {
      return err(`Failed to save review: ${error.message}`);
    }

    return ok(this.mapToDomain(row));
  }

  async findByVodId(vodId: string): Promise<Result<Review | null>> {
    const { data: row, error } = await this.supabase
      .from("reviews")
      .select("*")
      .eq("vod_id", vodId)
      .maybeSingle();

    if (error) {
      return err(`Failed to fetch review: ${error.message}`);
    }

    if (!row) return ok(null);

    return ok(this.mapToDomain(row));
  }

  async uploadAudio(file: Blob, coachId: string, vodId: string): Promise<Result<string>> {
    const fileName = `${coachId}/${vodId}-${Date.now()}.webm`;

    const { error: uploadError } = await this.supabase.storage
      .from("reviews_audio")
      .upload(fileName, file, {
        contentType: "audio/webm",
        cacheControl: "3600",
        upsert: false,
      });

    if (uploadError) {
      return err(`Failed to upload audio: ${uploadError.message}`);
    }

    const { data: urlData } = this.supabase.storage
      .from("reviews_audio")
      .getPublicUrl(fileName);

    return ok(urlData.publicUrl);
  }
}
