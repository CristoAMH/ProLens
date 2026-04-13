import type { Result } from "@/shared/types/Result";

export interface IAuthRepository {
  signIn(email: string, password: string): Promise<Result<void>>;
  signUp(email: string, password: string, username: string): Promise<Result<void>>;
  signOut(): Promise<Result<void>>;
  getCurrentUserId(): Promise<Result<string | null>>;
}
