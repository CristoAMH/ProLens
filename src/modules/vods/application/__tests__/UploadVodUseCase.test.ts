import { describe, it, expect, vi, beforeEach } from 'vitest';
import { UploadVodUseCase } from '../UploadVodUseCase';
import type { IVodRepository } from '../../domain/ports/IVodRepository';
import { VodStatus } from '../../domain/models/Vod';
import { ok, err } from '@/shared/types/Result';

describe('UploadVodUseCase', () => {
  let mockVodRepository: vi.Mocked<IVodRepository>;
  let useCase: UploadVodUseCase;

  beforeEach(() => {
    mockVodRepository = {
      save: vi.fn(),
      update: vi.fn(),
      findById: vi.fn(),
      findByStudentId: vi.fn(),
      findAssignedVods: vi.fn(),
      uploadVideo: vi.fn(),
    };
    useCase = new UploadVodUseCase(mockVodRepository);
  });

  it('fails if video file is missing or empty', async () => {
    const file = new File([''], 'empty.mp4', { type: 'video/mp4' });
    const result = await useCase.execute({
      file: file as any, // It would be empty
      studentId: '123',
      price: 29.99,
    });
    
    // In node test env, File constructor with empty array might evaluate to size 0
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error).toMatch(/No video file provided|0/i);
    }
  });

  it('fails if video file has invalid type', async () => {
    const file = new File(['content'], 'test.pdf', { type: 'application/pdf' });
    Object.defineProperty(file, 'size', { value: 1024 });

    const result = await useCase.execute({
      file,
      studentId: '123',
      price: 29.99,
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error).toContain('Invalid file type');
    }
  });

  it('successfully uploads and stores the VOD with PENDING_PAYMENT status', async () => {
    const file = new File(['fake-video-content'], 'gameplay.mp4', { type: 'video/mp4' });
    Object.defineProperty(file, 'size', { value: 1024 * 1024 }); // 1MB

    const mockVod = {
      id: 'vod-123',
      studentId: '123',
      coachId: null,
      videoUrl: 'https://fake-url.com/vod.mp4',
      status: VodStatus.PENDING_PAYMENT,
      price: 29.99,
      stripeSessionId: null,
      estimatedDeliveryDate: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    mockVodRepository.uploadVideo.mockResolvedValue(ok('https://fake-url.com/vod.mp4'));
    mockVodRepository.save.mockResolvedValue(ok(mockVod));

    const result = await useCase.execute({
      file,
      studentId: '123',
      price: 29.99,
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.status).toBe(VodStatus.PENDING_PAYMENT);
      expect(mockVodRepository.uploadVideo).toHaveBeenCalledWith(file, '123');
      expect(mockVodRepository.save).toHaveBeenCalledWith(expect.objectContaining({
        studentId: '123',
        status: VodStatus.PENDING_PAYMENT,
        price: 29.99,
      }));
    }
  });
});
