import { describe, it, expect, vi, beforeEach } from 'vitest';
import { ConfirmVodPaymentUseCase } from '../ConfirmVodPaymentUseCase';
import type { IVodRepository } from '../../../vods/domain/ports/IVodRepository';
import { VodStatus } from '../../../vods/domain/models/Vod';
import { ok, err } from '@/shared/types/Result';

describe('ConfirmVodPaymentUseCase', () => {
  let mockVodRepository: vi.Mocked<IVodRepository>;
  let useCase: ConfirmVodPaymentUseCase;

  beforeEach(() => {
    mockVodRepository = {
      save: vi.fn(),
      update: vi.fn(),
      findById: vi.fn(),
      findByStudentId: vi.fn(),
      findAssignedVods: vi.fn(),
      uploadVideo: vi.fn(),
    };
    useCase = new ConfirmVodPaymentUseCase(mockVodRepository);
  });

  it('updates VOD status to ASSIGNED if currently PENDING_PAYMENT', async () => {
    const mockVod = {
      id: 'vod-123',
      studentId: 'stu-1',
      coachId: null,
      videoUrl: 'http://video.com',
      status: VodStatus.PENDING_PAYMENT,
      price: 10,
      stripeSessionId: 'sess_1',
      estimatedDeliveryDate: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    mockVodRepository.findById.mockResolvedValue(ok(mockVod));
    mockVodRepository.update.mockResolvedValue(ok({ ...mockVod, status: VodStatus.ASSIGNED }));

    const result = await useCase.execute('vod-123');

    expect(result.success).toBe(true);
    expect(mockVodRepository.update).toHaveBeenCalledWith('vod-123', {
      status: VodStatus.ASSIGNED,
    });
  });

  it('does not update status if VOD is not PENDING_PAYMENT', async () => {
    const mockVod = {
      id: 'vod-123',
      studentId: 'stu-1',
      coachId: null,
      videoUrl: 'http://video.com',
      status: VodStatus.IN_REVIEW, // Already reviewed or assigned
      price: 10,
      stripeSessionId: 'sess_1',
      estimatedDeliveryDate: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    mockVodRepository.findById.mockResolvedValue(ok(mockVod));

    const result = await useCase.execute('vod-123');

    expect(result.success).toBe(true); // Should gracefully pass or ignore
    expect(mockVodRepository.update).not.toHaveBeenCalled();
  });

  it('returns error if VOD does not exist', async () => {
    mockVodRepository.findById.mockResolvedValue(ok(null));

    const result = await useCase.execute('vod-missing');

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error).toContain('not found');
    }
  });
});
