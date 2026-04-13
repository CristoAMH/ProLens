import type { SupabaseClient } from "@supabase/supabase-js";
import type { IVodRepository } from "../domain/ports/IVodRepository";
import type { Vod, CreateVodData } from "../domain/models/Vod";
import { VodStatus } from "../domain/models/Vod";
import type { Result } from "@/shared/types/Result";
import { ok, err } from "@/shared/types/Result";

/**
 * Database row shape for the `vods` table (snake_case convention).
 */
interface VodRow {
  id: string;
  student_id: string;
  coach_id: string | null;
  video_url: string;
  status: string;
  price: number;
  stripe_session_id: string | null;
  estimated_delivery_date: string | null;
  created_at: string;
  updated_at: string;
}

/**
 * Maps a database row (snake_case) to a domain entity (camelCase).
 */
function toDomain(row: VodRow): Vod {
  return {
    id: row.id,
    studentId: row.student_id,
    coachId: row.coach_id,
    videoUrl: row.video_url,
    status: row.status as VodStatus,
    price: row.price,
    stripeSessionId: row.stripe_session_id,
    estimatedDeliveryDate: row.estimated_delivery_date ? new Date(row.estimated_delivery_date) : null,
    createdAt: new Date(row.created_at),
    updatedAt: new Date(row.updated_at),
  };
}

/**
 * SupabaseVodRepository — Adapter implementing IVodRepository.
 *
 * This is the concrete infrastructure implementation that talks to Supabase.
 * It maps between the database schema (snake_case) and the domain model (camelCase).
 */
export class SupabaseVodRepository implements IVodRepository {
  constructor(private readonly supabase: SupabaseClient) {}

  async save(data: import("../domain/models/Vod").CreateVodData): Promise<Result<Vod>> {
    const { data: row, error } = await this.supabase
      .from("vods")
      .insert({
        student_id: data.studentId,
        coach_id: data.coachId,
        video_url: data.videoUrl,
        status: data.status,
        price: data.price,
      })
      .select()
      .single();

    if (error) {
      return err(`Failed to save VOD: ${error.message}`);
    }

    return ok(toDomain(row as VodRow));
  }

  async update(id: string, data: import("../domain/models/Vod").UpdateVodData): Promise<Result<Vod>> {
    // Map domain camelCase to DB snake_case dynamically
    const updatePayload: Record<string, any> = {};
    if (data.coachId !== undefined) updatePayload.coach_id = data.coachId;
    if (data.status !== undefined) updatePayload.status = data.status;
    if (data.price !== undefined) updatePayload.price = data.price;
    if (data.stripeSessionId !== undefined) updatePayload.stripe_session_id = data.stripeSessionId;
    if (data.estimatedDeliveryDate !== undefined) {
      updatePayload.estimated_delivery_date = data.estimatedDeliveryDate?.toISOString() ?? null;
    }

    const { data: row, error } = await this.supabase
      .from("vods")
      .update(updatePayload)
      .eq("id", id)
      .select()
      .single();

    if (error) {
      return err(`Failed to update VOD: ${error.message}`);
    }

    return ok(toDomain(row as VodRow));
  }

  async findById(id: string): Promise<Result<Vod | null>> {
    const { data: row, error } = await this.supabase
      .from("vods")
      .select("*")
      .eq("id", id)
      .single();

    if (error) {
      if (error.code === "PGRST116") {
        // No rows returned
        return ok(null);
      }
      return err(`Failed to find VOD: ${error.message}`);
    }

    return ok(toDomain(row as VodRow));
  }

  async findByStudentId(studentId: string): Promise<Result<Vod[]>> {
    const { data: rows, error } = await this.supabase
      .from("vods")
      .select("*")
      .eq("student_id", studentId)
      .order("created_at", { ascending: false });

    if (error) {
      return err(`Failed to find VODs: ${error.message}`);
    }

    return ok((rows as VodRow[]).map(toDomain));
  }

  async findAssignedVods(): Promise<Result<Vod[]>> {
    const { data: rows, error } = await this.supabase
      .from("vods")
      .select("*")
      .eq("status", VodStatus.ASSIGNED)
      .order("created_at", { ascending: false });

    if (error) {
      return err(`Failed to find assigned VODs: ${error.message}`);
    }

    return ok((rows as VodRow[]).map(toDomain));
  }

  async uploadVideo(file: File, studentId: string): Promise<Result<string>> {
    const fileExt = file.name.split(".").pop() ?? "mp4";
    const fileName = `${studentId}/${Date.now()}-${crypto.randomUUID()}.${fileExt}`;

    const { error: uploadError } = await this.supabase.storage
      .from("vods")
      .upload(fileName, file, {
        cacheControl: "3600",
        upsert: false,
      });

    if (uploadError) {
      return err(`Failed to upload video: ${uploadError.message}`);
    }

    const { data: urlData } = this.supabase.storage
      .from("vods")
      .getPublicUrl(fileName);

    return ok(urlData.publicUrl);
  }
  async findAllVods(): Promise<Result<Vod[]>> {
    const { data: rows, error } = await this.supabase
      .from("vods")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      return err(`Failed to find all VODs: ${error.message}`);
    }

    return ok((rows as VodRow[]).map(toDomain));
  }

  async deleteVod(id: string): Promise<Result<void>> {
    const { error } = await this.supabase
      .from("vods")
      .delete()
      .eq("id", id);

    if (error) {
       return err(`Failed to delete VOD: ${error.message}`);
    }
    return ok(undefined);
  }

  async deleteVideoFile(publicUrl: string): Promise<Result<void>> {
    try {
       // Extract the file path from the public URL
       // Supabase public URL format: https://[project].supabase.co/storage/v1/object/public/vods/studentId/filename.mp4
       const urlParts = publicUrl.split("/public/vods/");
       if (urlParts.length !== 2) {
         return err("Invalid public URL format");
       }
       const filePath = urlParts[1];

       const { error } = await this.supabase.storage
         .from("vods")
         .remove([filePath]);

       if (error) {
         return err(`Failed to delete video file: ${error.message}`);
       }
       return ok(undefined);
    } catch (e) {
       return err("Error parsing public URL for deletion");
    }
  }
}
