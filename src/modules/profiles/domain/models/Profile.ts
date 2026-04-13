export type UserRole = "student" | "pro" | "admin";

export interface Profile {
  id: string;
  email: string;
  username: string;
  role: UserRole;
  createdAt: Date;
  updatedAt: Date;
}
