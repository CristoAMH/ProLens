import type { Vod, CreateVodData, UpdateVodData } from "../models/Vod";
import type { Result } from "@/shared/types/Result";

/**
 * IVodRepository — Port interface for VOD persistence.
 *
 * This is the contract that any infrastructure adapter must implement.
 * The domain and application layers depend only on this interface,
 * never on the concrete implementation (Dependency Inversion Principle).
 */
export interface IVodRepository {
  /**
   * Persist a new VOD record.
   * @param data - VOD creation data (without id and timestamps).
   * @returns The created VOD entity or an error.
   */
  save(data: CreateVodData): Promise<Result<Vod>>;

  /**
   * Update an existing VOD record.
   * @param id - The VOD UUID
   * @param data - Partial VOD data to update
   */
  update(id: string, data: UpdateVodData): Promise<Result<Vod>>;

  /**
   * Find a VOD by its unique identifier.
   * @param id - The VOD UUID.
   * @returns The VOD entity, null if not found, or an error.
   */
  findById(id: string): Promise<Result<Vod | null>>;

  /**
   * Find all VODs submitted by a specific student.
   * @param studentId - The student's UUID.
   * @returns An array of VOD entities or an error.
   */
  findByStudentId(studentId: string): Promise<Result<Vod[]>>;

  /**
   * Find all VODs that are assigned for review.
   * Optional: Can filter by assigned coachId in the implementation.
   * @returns An array of VOD entities.
   */
  findAssignedVods(): Promise<Result<Vod[]>>;

  /**
   * Upload a video file to storage.
   * @param file - The video file to upload.
   * @param studentId - The student's UUID (used for folder organization).
   * @returns The public URL of the uploaded file or an error.
   */
  uploadVideo(file: File, studentId: string): Promise<Result<string>>;

  /**
   * Find all VODs in the entire system (Admin use).
   * @returns An array of VOD entities.
   */
  findAllVods(): Promise<Result<Vod[]>>;

  /**
   * Delete a VOD record from the database.
   * @param id - The VOD UUID.
   */
  deleteVod(id: string): Promise<Result<void>>;

  /**
   * Delete a video file from storage based on its public URL.
   * @param url - The public URL of the video.
   */
  deleteVideoFile(url: string): Promise<Result<void>>;
}
