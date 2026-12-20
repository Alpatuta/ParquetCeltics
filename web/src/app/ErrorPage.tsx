import { Link } from 'react-router';

export function ErrorPage() {
  return (
    <main style={{ padding: '2.5rem 1rem', maxWidth: '40rem', marginInline: 'auto' }}>
      <h1>Algo salió mal</h1>
      <p>Ocurrió un error inesperado. Probá recargar la página o volver al inicio.</p>
      <p>
        <Link to="/">Volver al inicio</Link>
      </p>
    </main>
  );
}
