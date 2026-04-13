import type { IVodRepository } from "../../vods/domain/ports/IVodRepository";
import { VodStatus } from "../../vods/domain/models/Vod";
import type { Result } from "@/shared/types/Result";
import { err } from "@/shared/types/Result";

export class ConfirmVodPaymentUseCase {
  constructor(private readonly vodRepository: IVodRepository) {}

  async execute(vodId: string): Promise<Result<void>> {
    const vodResult = await this.vodRepository.findById(vodId);

    if (!vodResult.success) {
      return err(vodResult.error);
    }
    const vod = vodResult.data;

    if (!vod) {
      return err("VOD not found.");
    }

    // Only update if it's currently PENDING_PAYMENT
    if (vod.status === VodStatus.PENDING_PAYMENT) {
      const updateResult = await this.vodRepository.update(vodId, {
        status: VodStatus.ASSIGNED,
      });

      if (!updateResult.success) {
        return err(updateResult.error);
      }
    }

    return { success: true, data: undefined };
  }
}
