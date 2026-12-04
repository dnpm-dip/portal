export const pageMeta: Record<string, unknown> = {};
export const definePageMeta = (meta: Record<string, unknown>) => Object.assign(pageMeta, meta);
export const useRoute = () => ({ params: { id: 'q-1', patientId: 'RD-Q1' } });
export const navigateTo = async () => {};
export const createError = () => new Error('Navigation failed');
