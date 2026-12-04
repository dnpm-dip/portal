import { vi } from 'vitest';

export const definePageMeta = vi.fn();
export const useRoute = () => ({ params: { patientId: 'MTB-Q1' } });
export const navigateTo = vi.fn();
export const createError = () => new Error('Route error');
