/**
 * VOD Status enum.
 * Represents the lifecycle stages of a VOD review request.
 *
 * PENDING_PAYMENT → Student uploaded, awaiting payment confirmation.
 * ASSIGNED        → Paid and assigned to a coach for review.
 * IN_REVIEW       → Coach is actively reviewing the VOD.
 * COMPLETED       → Review is complete and feedback delivered.
 */
export enum VodStatus {
  PENDING_PAYMENT = "PENDING_PAYMENT",
  ASSIGNED = "ASSIGNED",
  IN_REVIEW = "IN_REVIEW",
  COMPLETED = "COMPLETED",
}

/**
 * VOD Domain Entity.
 * Represents a video-on-demand submission by a student for coaching review.
 * This is a pure domain model — no framework dependencies.
 */
export interface Vod {
  /** Unique identifier (UUID) */
  readonly id: string;

  /** ID of the student who uploaded the VOD */
  readonly studentId: string;

  /** ID of the assigned coach (null until assigned) */
  readonly coachId: string | null;

  /** URL to the video file in Supabase Storage */
  readonly videoUrl: string;

  /** Current status in the review lifecycle */
  readonly status: VodStatus;

  /** Price for the VOD review (in cents to avoid floating point issues) */
  readonly price: number;

  /** Stripe checkout session ID for tracking payments */
  readonly stripeSessionId: string | null;

  /** Estimated date when the review will be finished by the pro */
  readonly estimatedDeliveryDate: Date | null;

  /** Timestamp when the VOD was created */
  readonly createdAt: Date;

  /** Timestamp when the VOD was last updated */
  readonly updatedAt: Date;
}

/**
 * Data required to create a new VOD.
 * Excludes auto-generated fields (id, timestamps).
 */
export type CreateVodData = Omit<Vod, "id" | "createdAt" | "updatedAt">;

/**
 * Data for updating an existing VOD part by part.
 */
export type UpdateVodData = Partial<Omit<Vod, "id" | "createdAt" | "updatedAt" | "studentId" | "videoUrl">>;
