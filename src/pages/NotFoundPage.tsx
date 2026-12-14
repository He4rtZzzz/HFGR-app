import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <div className="notfound">
      <p className="eyebrow">Ruta no encontrada</p>
      <h1 className="page-title">Esta página no existe</h1>
      <p className="page-summary" style={{ marginBottom: 24 }}>La ruta solicitada no forma parte de la aplicación. Vuelve al resumen para continuar.</p>
      <Link className="btn btn-filled" to="/dashboard">Ir al resumen</Link>
    </div>
  );
}
