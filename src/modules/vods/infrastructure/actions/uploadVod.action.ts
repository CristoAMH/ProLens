"use server";

import type { Result } from "@/shared/types/Result";
import { err } from "@/shared/types/Result";
import type { Vod } from "../../domain/models/Vod";
import { UploadVodUseCase } from "../../application/UploadVodUseCase";
import { SupabaseVodRepository } from "../SupabaseVodRepository";
import { createServerClient } from "@/shared/lib/supabase/server";
import Stripe from "stripe";
import { StripePaymentProvider } from "@/modules/payments/infrastructure/StripePaymentProvider";
import { headers } from "next/headers";

/**
 * Serializable VOD response (dates as ISO strings for client transport).
 */
export interface VodResponse {
  id: string;
  studentId: string;
  coachId: string | null;
  videoUrl: string;
  status: string;
  price: number;
  checkoutUrl?: string;
  createdAt: string;
  updatedAt: string;
}

/**
 * Serializable result type for Server Action responses.
 */
export type ActionResult<T> =
  | { success: true; data: T }
  | { success: false; error: string };

/**
 * Convert a Vod domain entity to a serializable response.
 */
function toResponse(vod: Vod, checkoutUrl?: string): VodResponse {
  return {
    id: vod.id,
    studentId: vod.studentId,
    coachId: vod.coachId,
    videoUrl: vod.videoUrl,
    status: vod.status,
    price: vod.price,
    checkoutUrl,
    createdAt: vod.createdAt.toISOString(),
    updatedAt: vod.updatedAt.toISOString(),
  };
}

/**
 * Server Action: Upload a VOD.
 * Note: studentId is currently mocked.
 */
export async function uploadVodAction(
  formData: FormData
): Promise<ActionResult<VodResponse>> {
  try {
    const videoFile = formData.get("video");
    const priceStr = formData.get("price");

    if (!videoFile || !(videoFile instanceof File)) {
      return err("No video file provided.");
    }

    const price = parseFloat(priceStr as string);
    if (isNaN(price)) {
      return err("Invalid price value.");
    }

    // Explicit check for Stripe Keys
    if (!process.env.STRIPE_SECRET_KEY) {
      return err("Sandbox Error: Falta añadir STRIPE_SECRET_KEY en el fichero .env.local");
    }

    const supabase = await createServerClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return err("Unauthorized: Please sign in to upload a VOD.");
    }

    const studentId = user.id;
    const vodRepository = new SupabaseVodRepository(supabase);
    const useCase = new UploadVodUseCase(vodRepository);

    // 1. Execute upload to VOD
    const result = await useCase.execute({
      file: videoFile,
      studentId,
      price,
    });

    if (!result.success) {
      return { 
        success: false, 
        error: `Supabase Error: ${result.error}. (Tip para Sandbox: Desactiva RLS o usa un usuario con Auth válido)` 
      };
    }

    // 2. Initialize Stripe & Provider
    const headerData = await headers();
    const protocol = process.env.NODE_ENV === "development" ? "http" : "https";
    const host = headerData.get("host") || "localhost:3002"; // Fallback to current port
    const origin = `${protocol}://${host}`;

    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
      apiVersion: "2025-02-24.acacia",
    });
    
    const paymentProvider = new StripePaymentProvider(stripe);

    // 3. Create checkout session
    const checkoutResult = await paymentProvider.createCheckoutSession(
      result.data.id,
      price,
      `${origin}/success?session_id={CHECKOUT_SESSION_ID}`,
      `${origin}/dashboard`
    );

    let checkoutUrl;
    if (checkoutResult.success) {
      checkoutUrl = checkoutResult.data.url;
      await vodRepository.update(result.data.id, { stripeSessionId: checkoutResult.data.sessionId });
    } else {
      console.warn("Stripe Checkout Failed:", checkoutResult.error);
      return err(`Stripe Error: ${checkoutResult.error}`);
    }

    // Force TypeScript to know data has checkoutUrl in Server Action return
    return { success: true, data: toResponse(result.data, checkoutUrl) as VodResponse };
  } catch (error) {
    const message = error instanceof Error ? error.message : "An unexpected error occurred.";
    return { success: false, error: message };
  }
}
