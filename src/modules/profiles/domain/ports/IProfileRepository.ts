import type { Result } from "@/shared/types/Result";
import type { Profile, UserRole } from "../models/Profile";

export interface IProfileRepository {
  findAllProfiles(): Promise<Result<Profile[]>>;
  updateRole(userId: string, newRole: UserRole): Promise<Result<void>>;
  findById(userId: string): Promise<Result<Profile | null>>;
}
