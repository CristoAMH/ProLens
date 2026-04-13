import type { Result } from "@/shared/types/Result";

/**
 * IPaymentProvider — Port for processing payments.
 */
export interface IPaymentProvider {
  /**
   * Generates a checkout session URL for payment.
   * @param vodId - The VOD uuid to track this payment
   * @param price - The price in USD format (e.g. 29.99)
   * @param successUrl - URL to redirect upon successful payment
   * @param cancelUrl - URL to redirect upon cancelled payment
   * @returns The checkout session URL or an error
   */
  createCheckoutSession(
    vodId: string,
    price: number,
    successUrl: string,
    cancelUrl: string
  ): Promise<Result<{ url: string; sessionId: string }>>;
}
