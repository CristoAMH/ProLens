import type { SupabaseClient } from "@supabase/supabase-js";
import type { IProfileRepository } from "../domain/ports/IProfileRepository";
import type { Profile, UserRole } from "../domain/models/Profile";
import type { Result } from "@/shared/types/Result";
import { ok, err } from "@/shared/types/Result";

export class SupabaseProfileRepository implements IProfileRepository {
  constructor(private supabase: SupabaseClient) {}

  private mapToDomain(row: any): Profile {
    return {
      id: row.id,
      email: row.email,
      username: row.username,
      role: row.role as UserRole,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at),
    };
  }

  async findAllProfiles(): Promise<Result<Profile[]>> {
    try {
      const { data, error } = await this.supabase
        .from("profiles")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) return err(error.message);
      return ok(data.map(this.mapToDomain));
    } catch (error) {
      return err(error instanceof Error ? error.message : "Unknown error");
    }
  }

  async updateRole(userId: string, newRole: UserRole): Promise<Result<void>> {
    try {
      const { error } = await this.supabase
        .from("profiles")
        .update({ role: newRole })
        .eq("id", userId);

      if (error) return err(error.message);
      return ok(undefined);
    } catch (error) {
      return err(error instanceof Error ? error.message : "Unknown error");
    }
  }

  async findById(userId: string): Promise<Result<Profile | null>> {
    try {
      const { data, error } = await this.supabase
        .from("profiles")
        .select("*")
        .eq("id", userId)
        .maybeSingle();

      if (error) return err(error.message);
      if (!data) return ok(null);

      return ok(this.mapToDomain(data));
    } catch (error) {
      return err(error instanceof Error ? error.message : "Unknown error");
    }
  }
}
