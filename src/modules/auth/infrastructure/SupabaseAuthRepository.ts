import type { SupabaseClient } from "@supabase/supabase-js";
import type { IAuthRepository } from "../domain/ports/IAuthRepository";
import type { Result } from "@/shared/types/Result";
import { ok, err } from "@/shared/types/Result";

export class SupabaseAuthRepository implements IAuthRepository {
  constructor(private supabase: SupabaseClient) {}

  async signIn(email: string, password: string): Promise<Result<void>> {
    try {
      const { error } = await this.supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        return err(error.message);
      }
      return ok(undefined);
    } catch (error) {
      return err(error instanceof Error ? error.message : "Unknown error");
    }
  }

  async signUp(email: string, password: string, username: string): Promise<Result<void>> {
    try {
      const { error } = await this.supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            username,
          },
        },
      });

      if (error) {
        return err(error.message);
      }
      return ok(undefined);
    } catch (error) {
      return err(error instanceof Error ? error.message : "Unknown error");
    }
  }

  async signOut(): Promise<Result<void>> {
    try {
      const { error } = await this.supabase.auth.signOut();
      if (error) {
        return err(error.message);
      }
      return ok(undefined);
    } catch (error) {
      return err(error instanceof Error ? error.message : "Unknown error");
    }
  }

  async getCurrentUserId(): Promise<Result<string | null>> {
    try {
      const { data, error } = await this.supabase.auth.getUser();
      if (error) {
         return err(error.message);
      }
      return ok(data.user?.id || null);
    } catch (error) {
      return err(error instanceof Error ? error.message : "Unknown error");
    }
  }
}
