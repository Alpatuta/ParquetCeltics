import type { RouteObject } from 'react-router';
import { GamesPage } from '@/features/games/GamesPage';
import { HomePage } from '@/features/home/HomePage';
import { PlayersPage } from '@/features/players/PlayersPage';
import { StandingsPage } from '@/features/standings/StandingsPage';
import { ErrorPage } from './ErrorPage';
import { Layout } from './Layout';
import { NotFoundPage } from './NotFoundPage';

export const routes: RouteObject[] = [
  {
    path: '/',
    element: <Layout />,
    errorElement: <ErrorPage />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'partidos', element: <GamesPage /> },
      { path: 'tabla', element: <StandingsPage /> },
      { path: 'plantel', element: <PlayersPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
];
