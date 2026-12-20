import { useEffect, useRef, type RefObject } from 'react';
import { useLocation } from 'react-router';

const SITE_NAME = 'Parquet';

const TITLES: Record<string, string> = {
  '/': 'Inicio',
  '/partidos': 'Partidos',
  '/tabla': 'Tabla',
  '/plantel': 'Plantel',
};

export function titleFor(pathname: string): string {
  const page = TITLES[pathname] ?? 'Página no encontrada';
  return page === 'Inicio' ? SITE_NAME : `${page} · ${SITE_NAME}`;
}

/** Updates the document title per route and moves focus to <main> on client-side navigation. */
export function useRouteAnnouncer(mainRef: RefObject<HTMLElement | null>): void {
  const { pathname } = useLocation();
  const previous = useRef<string | null>(null);

  useEffect(() => {
    document.title = titleFor(pathname);
    if (previous.current !== null && previous.current !== pathname) {
      mainRef.current?.focus();
    }
    previous.current = pathname;
  }, [pathname, mainRef]);
}
