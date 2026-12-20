import { useHealth, type Health } from '../api';
import styles from './HealthIndicator.module.css';

type Tone = 'ok' | 'warn' | 'bad' | 'pending';

interface View {
  tone: Tone;
  icon: string;
  label: string;
}

function describe(health: Health): View {
  switch (health.status) {
    case 'Healthy':
      return { tone: 'ok', icon: '✓', label: 'API operativa' };
    case 'Degraded':
      return { tone: 'warn', icon: '!', label: 'API con fallas parciales' };
    case 'Unhealthy':
      return { tone: 'bad', icon: '✕', label: 'API operativa, base de datos caída' };
    default:
      return { tone: 'warn', icon: '?', label: 'Estado de la API desconocido' };
  }
}

export function HealthIndicator() {
  const { data, isPending, isError } = useHealth();

  let view: View;
  if (isPending) {
    view = { tone: 'pending', icon: '…', label: 'Comprobando la API' };
  } else if (isError) {
    view = { tone: 'bad', icon: '✕', label: 'Sin conexión con la API' };
  } else {
    view = describe(data);
  }

  return (
    <p className={styles.indicator} data-tone={view.tone} role="status">
      <span className={styles.icon} aria-hidden="true">
        {view.icon}
      </span>
      <span>{view.label}</span>
    </p>
  );
}
