export interface ReviewAnnotation {
  timestamp: number; // The Exact video time in seconds
  type: "line" | "arrow" | "circle";
  points: number[]; // x,y coordinates
  color: string;
  strokeWidth: number;
}

export interface Review {
  id: string;
  vodId: string;
  coachId: string;
  audioUrl: string | null;
  annotations: ReviewAnnotation[];
  createdAt: Date;
  updatedAt: Date;
}

export type CreateReviewData = Omit<Review, "id" | "createdAt" | "updatedAt">;
