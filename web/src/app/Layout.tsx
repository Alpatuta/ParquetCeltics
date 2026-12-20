import { useRef } from 'react';
import { NavLink, Outlet } from 'react-router';
import { HealthIndicator } from '@/features/health/components/HealthIndicator';
import styles from './Layout.module.css';
import { useRouteAnnouncer } from './useRouteAnnouncer';

const NAV_ITEMS = [
  { to: '/', label: 'Inicio', end: true },
  { to: '/partidos', label: 'Partidos', end: false },
  { to: '/tabla', label: 'Tabla', end: false },
  { to: '/plantel', label: 'Plantel', end: false },
] as const;

export function Layout() {
  const mainRef = useRef<HTMLElement>(null);
  useRouteAnnouncer(mainRef);

  return (
    <div className={styles.shell}>
      <a className={styles.skipLink} href="#contenido">
        Saltar al contenido
      </a>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <p className={styles.brand}>Parquet</p>
          <nav aria-label="Principal">
            <ul className={styles.navList}>
              {NAV_ITEMS.map((item) => (
                <li key={item.to}>
                  <NavLink to={item.to} end={item.end} className={styles.navLink}>
                    {item.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </header>
      <main id="contenido" ref={mainRef} className={styles.main} tabIndex={-1}>
        <Outlet />
      </main>
      <footer className={styles.footer}>
        <div className={styles.footerInner}>
          <p>Parquet, un hub de los Boston Celtics.</p>
          <HealthIndicator />
        </div>
      </footer>
    </div>
  );
}
