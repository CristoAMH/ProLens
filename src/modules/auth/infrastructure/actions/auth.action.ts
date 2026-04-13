"use server";

import { createServerClient } from "@/shared/lib/supabase/server";
import { SupabaseAuthRepository } from "../SupabaseAuthRepository";
import { LoginUseCase, SignUpUseCase, SignOutUseCase } from "../../application/AuthUseCases";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

export async function loginAction(formData: FormData) {
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;

  const supabase = await createServerClient();
  const repo = new SupabaseAuthRepository(supabase);
  const useCase = new LoginUseCase(repo);

  const result = await useCase.execute(email, password);

  if (!result.success) {
    return { success: false, error: result.error };
  }

  // Check role to redirect to pro dashboard or student dashboard
  const { data: profile } = await supabase.from('profiles').select('role').eq('email', email).single();
  const isPro = profile?.role === 'pro';

  revalidatePath("/", "layout");
  if (isPro) {
    redirect("/pro/dashboard");
  } else {
    redirect("/dashboard");
  }
}

export async function signupAction(formData: FormData) {
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;
  const username = formData.get("username") as string;

  const supabase = await createServerClient();
  const repo = new SupabaseAuthRepository(supabase);
  const useCase = new SignUpUseCase(repo);

  const result = await useCase.execute(email, password, username);

  if (!result.success) {
    return { success: false, error: result.error };
  }

  revalidatePath("/", "layout");
  redirect("/dashboard");
}

export async function signoutAction() {
  const supabase = await createServerClient();
  const repo = new SupabaseAuthRepository(supabase);
  const useCase = new SignOutUseCase(repo);

  await useCase.execute();

  revalidatePath("/", "layout");
  redirect("/login");
}
