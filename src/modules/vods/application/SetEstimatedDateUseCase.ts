import type { IVodRepository } from "../domain/ports/IVodRepository";
import type { Vod } from "../domain/models/Vod";
import type { Result } from "@/shared/types/Result";

export class SetEstimatedDateUseCase {
  constructor(private readonly vodRepository: IVodRepository) {}

  async execute(vodId: string, date: Date): Promise<Result<Vod>> {
    return await this.vodRepository.update(vodId, {
      estimatedDeliveryDate: date,
    });
  }
}
