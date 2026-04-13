import type { Result } from "@/shared/types/Result";
import type { Review, CreateReviewData } from "../models/Review";

export interface IReviewRepository {
  /**
   * Persist a completed review to the database
   */
  saveReview(data: CreateReviewData): Promise<Result<Review>>;

  /**
   * Find a review by its original VOD ID
   */
  findByVodId(vodId: string): Promise<Result<Review | null>>;

  /**
   * Upload the recorded audio file to the storage bucket
   */
  uploadAudio(file: Blob, coachId: string, vodId: string): Promise<Result<string>>;
}
