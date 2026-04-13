import type { IVodRepository } from "../domain/ports/IVodRepository";
import type { Vod } from "../domain/models/Vod";
import { VodStatus } from "../domain/models/Vod";
import type { Result } from "@/shared/types/Result";
import { err } from "@/shared/types/Result";

/** Input DTO for the UploadVod use case */
export interface UploadVodInput {
  /** The video file to upload */
  file: File;
  /** The student's UUID */
  studentId: string;
  /** The price for the VOD review (in monetary units, e.g., 29.99) */
  price: number;
}

/** Allowed video MIME types */
const ALLOWED_VIDEO_TYPES = [
  "video/mp4",
  "video/webm",
  "video/quicktime",
  "video/x-msvideo",
  "video/x-matroska",
];

/** Maximum file size: 500 MB */
const MAX_FILE_SIZE = 500 * 1024 * 1024;

/**
 * UploadVodUseCase — Orchestrates the VOD upload flow.
 *
 * Steps:
 * 1. Validate the video file (type and size).
 * 2. Upload the video to storage via the repository.
 * 3. Create a VOD record with PENDING_PAYMENT status.
 *
 * Dependencies are injected via constructor (Dependency Inversion).
 */
export class UploadVodUseCase {
  constructor(private readonly vodRepository: IVodRepository) {}

  async execute(input: UploadVodInput): Promise<Result<Vod>> {
    // ── Step 1: Validate file ──
    if (!input.file || input.file.size === 0) {
      return err("No video file provided.");
    }

    if (!ALLOWED_VIDEO_TYPES.includes(input.file.type)) {
      return err(
        `Invalid file type "${input.file.type}". Allowed types: MP4, WebM, MOV, AVI, MKV.`
      );
    }

    if (input.file.size > MAX_FILE_SIZE) {
      const sizeMB = Math.round(input.file.size / (1024 * 1024));
      return err(
        `File too large (${sizeMB} MB). Maximum allowed size is 500 MB.`
      );
    }

    if (input.price < 0) {
      return err("Price cannot be negative.");
    }

    // ── Step 2: Upload video to storage ──
    const uploadResult = await this.vodRepository.uploadVideo(
      input.file,
      input.studentId
    );

    if (!uploadResult.success) {
      return err(uploadResult.error);
    }

    // ── Step 3: Create VOD record ──
    const saveResult = await this.vodRepository.save({
      studentId: input.studentId,
      coachId: null,
      videoUrl: uploadResult.data,
      status: VodStatus.PENDING_PAYMENT,
      price: input.price,
    });

    return saveResult;
  }
}
