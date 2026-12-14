import { NavLink, Outlet, useLocation } from 'react-router-dom';

const navItems = [
  { to: '/dashboard', label: 'Resumen', icon: 'dashboard' },
  { to: '/inspeccion', label: 'Inspección', icon: 'video_search' },
  { to: '/revisiones', label: 'Revisiones', icon: 'fact_check' },
  { to: '/historial', label: 'Historial', icon: 'history' },
];

function TileMark() {
  return (
    <svg className="brand-mark" viewBox="0 0 24 24" aria-hidden="true" fill="none">
      <rect x="2.5" y="2.5" width="19" height="19" rx="5" stroke="currentColor" strokeWidth="1.5"/>
      <path d="M8 8h8v8H8z" stroke="currentColor" strokeWidth="1.2" opacity="0.8"/>
      <path d="M12 2.5v19M2.5 12h19" stroke="currentColor" strokeWidth="1" opacity="0.35"/>
      <circle cx="12" cy="12" r="1.8" fill="var(--md-sys-color-clay)" opacity="0.75"/>
    </svg>
  );
}

export function AppLayout() {
  const location = useLocation();
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <TileMark />
          <div>
            <span className="brand-name">Inspección cerámica</span>
            <span className="brand-sub">Archivo de taller · apoyo humano</span>
          </div>
        </div>
        <nav aria-label="Navegación principal">
          <ul className="nav-list">
            {navItems.map((item) => (
              <li key={item.to}>
                <NavLink to={item.to} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                  <span className="material-symbols-outlined nav-icon" aria-hidden="true">{item.icon}</span>
                  <span>{item.label}</span>
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <div className="sidebar-foot">
          <strong>IA como apoyo</strong>
          <p>Las detecciones son sugerencias. La decisión final sobre la pieza siempre la toma una persona inspectora.</p>
        </div>
      </aside>
      <main className="main-area">
        <div key={location.pathname} className="page-shell animate__animated animate__fadeIn route-enter" style={{ ['--animate-duration' as any]: 'var(--motion-route)' }}>
          <Outlet />
        </div>
      </main>
    </div>
  );
}
