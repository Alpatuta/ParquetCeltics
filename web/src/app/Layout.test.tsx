import { act, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { renderRoutes } from '@/test/renderWithProviders';
import { routes } from './routes';

vi.mock('@/shared/api/client', () => ({
  apiClient: {
    GET: vi.fn().mockResolvedValue({
      data: { status: 'Healthy', database: 'Healthy' },
      response: { status: 200 },
    }),
  },
}));

async function renderAt(path: string) {
  const utils = renderRoutes(routes, path);
  // Wait for the health query so state updates settle inside act.
  await screen.findByText('API operativa');
  return utils;
}

describe('Layout', () => {
  it('renders the brand, the main navigation and the main landmark', async () => {
    await renderAt('/');
    expect(screen.getByRole('banner')).toHaveTextContent('Parquet');
    const nav = screen.getByRole('navigation', { name: 'Principal' });
    const labels = within(nav)
      .getAllByRole('link')
      .map((link) => link.textContent);
    expect(labels).toEqual(['Inicio', 'Partidos', 'Tabla', 'Plantel']);
    expect(screen.getByRole('main')).toBeInTheDocument();
  });

  it('marks only the active route with aria-current', async () => {
    await renderAt('/partidos');
    const nav = screen.getByRole('navigation', { name: 'Principal' });
    expect(within(nav).getByRole('link', { name: 'Partidos' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(within(nav).getByRole('link', { name: 'Inicio' })).not.toHaveAttribute('aria-current');
    expect(screen.getByRole('heading', { level: 1, name: 'Partidos' })).toBeInTheDocument();
  });

  it('sets the document title per route', async () => {
    await renderAt('/tabla');
    expect(document.title).toBe('Tabla · Parquet');
    const nav = screen.getByRole('navigation', { name: 'Principal' });
    await userEvent.click(within(nav).getByRole('link', { name: 'Plantel' }));
    expect(document.title).toBe('Plantel · Parquet');
  });

  it('does not steal focus on first load but focuses main after navigating', async () => {
    await renderAt('/');
    expect(screen.getByRole('main')).not.toHaveFocus();
    const nav = screen.getByRole('navigation', { name: 'Principal' });
    await userEvent.click(within(nav).getByRole('link', { name: 'Plantel' }));
    expect(screen.getByRole('main')).toHaveFocus();
  });

  it('navigates between pages and updates the active link', async () => {
    await renderAt('/');
    const nav = screen.getByRole('navigation', { name: 'Principal' });
    await userEvent.click(within(nav).getByRole('link', { name: 'Plantel' }));
    expect(within(nav).getByRole('link', { name: 'Plantel' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(within(nav).getByRole('link', { name: 'Inicio' })).not.toHaveAttribute('aria-current');
  });

  it('renders the 404 page for unknown routes', async () => {
    await renderAt('/no-existe');
    expect(screen.getByRole('heading', { level: 1, name: 'Página no encontrada' })).toBeVisible();
    expect(document.title).toBe('Página no encontrada · Parquet');
  });

  it('renders an accessible error page when a route throws', async () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    function Boom(): never {
      throw new Error('kaboom secreto');
    }
    renderRoutes([{ path: '/', element: <Boom />, errorElement: routes[0]?.errorElement }], '/');
    expect(await screen.findByRole('heading', { level: 1, name: 'Algo salió mal' })).toBeVisible();
    expect(screen.getByRole('link', { name: 'Volver al inicio' })).toHaveAttribute('href', '/');
    expect(screen.queryByText(/kaboom/)).not.toBeInTheDocument();
    spy.mockRestore();
    await act(() => Promise.resolve());
  });
});
