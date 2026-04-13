import { describe, it, expect, vi, beforeEach } from 'vitest';
import { SetEstimatedDateUseCase } from '../SetEstimatedDateUseCase';
import type { IVodRepository } from '../../domain/ports/IVodRepository';
import { VodStatus } from '../../domain/models/Vod';
import { ok } from '@/shared/types/Result';

describe('SetEstimatedDateUseCase', () => {
  let mockVodRepository: vi.Mocked<IVodRepository>;
  let useCase: SetEstimatedDateUseCase;

  beforeEach(() => {
    mockVodRepository = {
      save: vi.fn(),
      update: vi.fn(),
      findById: vi.fn(),
      findByStudentId: vi.fn(),
      findAssignedVods: vi.fn(),
      uploadVideo: vi.fn(),
    };
    useCase = new SetEstimatedDateUseCase(mockVodRepository);
  });

  it('successfully updates the estimated date on a given VOD', async () => {
    const mockDate = new Date('2026-05-01T12:00:00Z');
    
    mockVodRepository.update.mockResolvedValue(ok({
      id: 'vod-123',
      studentId: 'stu-1',
      coachId: 'coach-1',
      videoUrl: 'http://video.com',
      status: VodStatus.ASSIGNED,
      price: 29.99,
      stripeSessionId: null,
      estimatedDeliveryDate: mockDate,
      createdAt: new Date(),
      updatedAt: new Date(),
    }));

    const result = await useCase.execute('vod-123', mockDate);

    expect(result.success).toBe(true);
    expect(mockVodRepository.update).toHaveBeenCalledWith('vod-123', {
      estimatedDeliveryDate: mockDate,
    });
    
    if (result.success) {
      expect(result.data.estimatedDeliveryDate).toBe(mockDate);
    }
  });
});
