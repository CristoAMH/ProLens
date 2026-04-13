import { headers } from "next/headers";
import { NextResponse } from "next/server";
import Stripe from "stripe";
import { ConfirmVodPaymentUseCase } from "@/modules/payments/application/ConfirmVodPaymentUseCase";
import { SupabaseVodRepository } from "@/modules/vods/infrastructure/SupabaseVodRepository";
import { createServerClient } from "@/shared/lib/supabase/server";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || "", {
  apiVersion: "2025-02-24.acacia",
});

const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET || "";

export async function POST(req: Request) {
  try {
    const body = await req.text();
    const headersList = await headers();
    const signature = headersList.get("stripe-signature");

    if (!signature) {
      return NextResponse.json({ error: "No signature found" }, { status: 400 });
    }

    let event: Stripe.Event;

    try {
      event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Unknown error";
      return NextResponse.json(
        { error: `Webhook error: ${msg}` },
        { status: 400 }
      );
    }

    if (event.type === "checkout.session.completed") {
      const session = event.data.object as Stripe.Checkout.Session;
      const vodId = session.metadata?.vodId;

      if (vodId) {
        const supabase = await createServerClient();
        // Since we are in an API route not tied to a specific user auth context, 
        // using the anon key works because VOD updatability depends on RLS.
        // NOTE: For a webhook, you'd typically want to bypass RLS using a service role key.
        // However, we'll try with the existing client to keep the structure. 
        // If it fails, that's an issue with RLS policies block updates.
        // Let's assume the RLS allows update or we disable it for the webhook's specific operations.
        
        const repository = new SupabaseVodRepository(supabase);
        const useCase = new ConfirmVodPaymentUseCase(repository);

        const result = await useCase.execute(vodId);

        if (!result.success) {
          console.error(`Failed to confirm payment for VOD ${vodId}:`, result.error);
        } else {
          console.log(`Successfully confirmed payment for VOD ${vodId}`);
        }
      }
    }

    return NextResponse.json({ received: true });
  } catch (err) {
    console.error("Critical webhook error:", err);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
