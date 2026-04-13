import Stripe from "stripe";
import type { IPaymentProvider } from "../domain/IPaymentProvider";
import type { Result } from "@/shared/types/Result";
import { ok, err } from "@/shared/types/Result";

export class StripePaymentProvider implements IPaymentProvider {
  constructor(private readonly stripe: Stripe) {}

  async createCheckoutSession(
    vodId: string,
    price: number,
    successUrl: string,
    cancelUrl: string
  ): Promise<Result<{ url: string; sessionId: string }>> {
    try {
      const session = await this.stripe.checkout.sessions.create({
        payment_method_types: ["card"],
        mode: "payment",
        client_reference_id: vodId,
        metadata: {
          vodId,
        },
        line_items: [
          {
            price_data: {
              currency: "usd",
              product_data: {
                name: "ProLens VOD Review",
                description: `Professional coaching review for VOD ${vodId}`,
              },
              unit_amount: Math.round(price * 100), // Stripe expects cents
            },
            quantity: 1,
          },
        ],
        success_url: successUrl,
        cancel_url: cancelUrl,
      });

      if (!session.url) {
        return err("Failed to create Stripe session URL.");
      }

      return ok({ url: session.url, sessionId: session.id });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown Stripe error";
      return err(`Stripe payment error: ${message}`);
    }
  }
}
