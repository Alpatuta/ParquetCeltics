import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { RouterProvider, createMemoryRouter } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import { routes } from './routes';

vi.mock('@/shared/api/client', () => ({
  apiClient: {
    GET: vi.fn().mockResolvedValue({ data: { status: 'Healthy', database: 'Healthy' } }),
  },
}));

function renderAt(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  );
}

describe('Layout', () => {
  it('renders the brand, the main navigation and the main landmark', () => {
    renderAt('/');
    expect(screen.getByRole('banner')).toHaveTextContent('Parquet');
    const nav = screen.getByRole('navigation', { name: 'Principal' });
    const labels = within(nav)
      .getAllByRole('link')
      .map((link) => link.textContent);
    expect(labels).toEqual(['Inicio', 'Partidos', 'Tabla', 'Plantel']);
    expect(screen.getByRole('main')).toBeInTheDocument();
  });

  it('marks only the active route with aria-current', () => {
    renderAt('/partidos');
    const nav = screen.getByRole('navigation', { name: 'Principal' });
    expect(within(nav).getByRole('link', { name: 'Partidos' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(within(nav).getByRole('link', { name: 'Inicio' })).not.toHaveAttribute('aria-current');
    expect(screen.getByRole('heading', { level: 1, name: 'Partidos' })).toBeInTheDocument();
  });

  it('navigates between pages and updates the active link', async () => {
    renderAt('/');
    const nav = screen.getByRole('navigation', { name: 'Principal' });
    await userEvent.click(within(nav).getByRole('link', { name: 'Plantel' }));
    expect(within(nav).getByRole('link', { name: 'Plantel' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(within(nav).getByRole('link', { name: 'Inicio' })).not.toHaveAttribute('aria-current');
  });

  it('renders the 404 page for unknown routes', () => {
    renderAt('/no-existe');
    expect(screen.getByRole('heading', { level: 1, name: 'Página no encontrada' })).toBeVisible();
  });
});
