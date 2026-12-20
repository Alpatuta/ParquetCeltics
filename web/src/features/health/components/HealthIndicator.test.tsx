import { screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { renderWithQuery } from '@/test/renderWithProviders';
import { HealthIndicator } from './HealthIndicator';

const { get } = vi.hoisted(() => ({ get: vi.fn() }));

vi.mock('@/shared/api/client', () => ({ apiClient: { GET: get } }));

describe('HealthIndicator', () => {
  beforeEach(() => {
    get.mockReset();
  });

  it('shows a loading message while the request is in flight', () => {
    get.mockReturnValue(new Promise(() => undefined));
    renderWithQuery(<HealthIndicator />);
    expect(screen.getByRole('status')).toHaveTextContent('Comprobando la API');
  });

  it('shows the healthy state', async () => {
    get.mockResolvedValue({
      data: { status: 'Healthy', database: 'Healthy' },
      response: { status: 200 },
    });
    renderWithQuery(<HealthIndicator />);
    expect(await screen.findByText('API operativa')).toBeInTheDocument();
  });

  it('shows the degraded state', async () => {
    get.mockResolvedValue({
      data: { status: 'Degraded', database: 'Unhealthy' },
      response: { status: 200 },
    });
    renderWithQuery(<HealthIndicator />);
    expect(await screen.findByText('API con fallas parciales')).toBeInTheDocument();
  });

  it('shows an error when the request rejects', async () => {
    get.mockRejectedValue(new TypeError('Failed to fetch'));
    renderWithQuery(<HealthIndicator />);
    expect(await screen.findByText('Sin conexión con la API')).toBeInTheDocument();
  });

  it('shows an error when the API answers with an error body', async () => {
    get.mockResolvedValue({ data: undefined, error: { title: 'boom' }, response: { status: 500 } });
    renderWithQuery(<HealthIndicator />);
    expect(await screen.findByText('Sin conexión con la API')).toBeInTheDocument();
  });

  it('shows "database down" for a 503 with an Unhealthy body, not a connection error', async () => {
    get.mockResolvedValue({
      data: undefined,
      error: { status: 'Unhealthy', database: 'Unhealthy' },
      response: { status: 503 },
    });
    renderWithQuery(<HealthIndicator />);
    expect(await screen.findByText('API operativa, base de datos caída')).toBeInTheDocument();
    expect(screen.queryByText('Sin conexión con la API')).not.toBeInTheDocument();
  });

  it('shows the same state for an Unhealthy body in a 200', async () => {
    get.mockResolvedValue({
      data: { status: 'Unhealthy', database: 'Unhealthy' },
      response: { status: 200 },
    });
    renderWithQuery(<HealthIndicator />);
    expect(await screen.findByText('API operativa, base de datos caída')).toBeInTheDocument();
  });

  it('treats a 503 without a valid body as a connection error', async () => {
    get.mockResolvedValue({ data: undefined, error: undefined, response: { status: 503 } });
    renderWithQuery(<HealthIndicator />);
    expect(await screen.findByText('Sin conexión con la API')).toBeInTheDocument();
  });

  it('shows an unknown state for a status outside the enum', async () => {
    get.mockResolvedValue({
      data: { status: 'Weird', database: 'Healthy' },
      response: { status: 200 },
    });
    renderWithQuery(<HealthIndicator />);
    expect(await screen.findByText('Estado de la API desconocido')).toBeInTheDocument();
  });

  it('calls /health with an abort signal', async () => {
    get.mockResolvedValue({
      data: { status: 'Healthy', database: 'Healthy' },
      response: { status: 200 },
    });
    renderWithQuery(<HealthIndicator />);
    await screen.findByText('API operativa');
    expect(get).toHaveBeenCalledWith('/health', { signal: expect.any(AbortSignal) as AbortSignal });
  });
});
