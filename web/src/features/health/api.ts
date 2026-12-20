import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/shared/api/client';
import type { components } from '@/shared/api/generated/schema';

export type Health = components['schemas']['Health'];

export const healthKeys = {
  all: ['health'] as const,
};

async function fetchHealth(signal: AbortSignal): Promise<Health> {
  const { data } = await apiClient.GET('/health', { signal });
  if (data === undefined) {
    throw new Error('La API respondió con error');
  }
  return data;
}

export function useHealth() {
  return useQuery({
    queryKey: healthKeys.all,
    queryFn: ({ signal }) => fetchHealth(signal),
    staleTime: 30_000,
    refetchInterval: 60_000,
  });
}
