import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/shared/api/client';
import type { components } from '@/shared/api/generated/schema';

export type Health = components['schemas']['Health'];

export const healthKeys = {
  all: ['health'] as const,
};

function isHealth(value: unknown): value is Health {
  if (typeof value !== 'object' || value === null) return false;
  const body = value as Record<string, unknown>;
  return typeof body.status === 'string' && typeof body.database === 'string';
}

async function fetchHealth(signal: AbortSignal): Promise<Health> {
  const { data, error, response } = await apiClient.GET('/health', { signal });
  if (data !== undefined) {
    return data;
  }
  // 503: the API is up but a dependency (the database) is not. Same body as 200.
  const body: unknown = error;
  if (response.status === 503 && isHealth(body)) {
    return body;
  }
  throw new Error(`La API respondió con error (HTTP ${response.status.toString()})`);
}

export function useHealth() {
  return useQuery({
    queryKey: healthKeys.all,
    queryFn: ({ signal }) => fetchHealth(signal),
    staleTime: 30_000,
    refetchInterval: 60_000,
  });
}
