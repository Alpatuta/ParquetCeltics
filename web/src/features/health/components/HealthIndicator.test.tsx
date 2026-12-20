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
    get.mockResolvedValue({ data: { status: 'Healthy', database: 'Healthy' } });
    renderWithQuery(<HealthIndicator />);
    expect(await screen.findByText('API operativa')).toBeInTheDocument();
  });

  it('shows the degraded state', async () => {
    get.mockResolvedValue({ data: { status: 'Degraded', database: 'Unhealthy' } });
    renderWithQuery(<HealthIndicator />);
    expect(await screen.findByText('API con fallas parciales')).toBeInTheDocument();
  });

  it('shows an error when the request rejects', async () => {
    get.mockRejectedValue(new TypeError('Failed to fetch'));
    renderWithQuery(<HealthIndicator />);
    expect(await screen.findByText('Sin conexión con la API')).toBeInTheDocument();
  });

  it('shows an error when the API answers with an error body', async () => {
    get.mockResolvedValue({ data: undefined, error: { title: 'boom' } });
    renderWithQuery(<HealthIndicator />);
    expect(await screen.findByText('Sin conexión con la API')).toBeInTheDocument();
  });
});
