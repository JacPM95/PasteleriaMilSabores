import { NavLink } from 'react-router-dom';

export default function Header({ cantidad, sesion = null, onCerrarSesion = () => {} }) {
  // Según la pauta, el VENDEDOR solo ve su panel (productos y órdenes); el resto de accesos no aparece.
  const esVendedor = sesion?.rol === 'VENDEDOR';
  const enlaces = esVendedor ? [] : [
    ['/', 'Inicio'], ['/nosotros', 'Nosotros'], ['/productos', 'Productos'],
    ['/blog', 'Blog'], ['/contacto', 'Contacto']
  ];
  if (sesion && !esVendedor) enlaces.push(['/mis-compras', 'Mis compras']);
  if (sesion && (sesion.rol === 'ADMIN' || esVendedor)) enlaces.push(['/administrador', 'Panel']);
  if (!sesion) enlaces.push(['/login', 'Registro / Login']);

  return (
    <header className="bg-white border-bottom border-2 border-rosa">
      <nav className="navbar navbar-expand-lg container py-2">
        <NavLink className="navbar-brand" to="/">
          <img src="/img/logo.png" alt="Pastelería 1000 Sabores" className="logo" />
        </NavLink>
        <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#menuPrincipal" aria-label="Abrir menú">
          <span className="navbar-toggler-icon" />
        </button>
        <div className="collapse navbar-collapse" id="menuPrincipal">
          <div className="navbar-nav mx-auto gap-lg-2">
            {enlaces.map(([ruta, nombre]) => (
              <NavLink key={ruta} to={ruta} className={({ isActive }) => `nav-link fw-semibold text-nowrap ${isActive ? 'active' : ''}`}>
                {nombre}
              </NavLink>
            ))}
          </div>
          <div className="d-flex align-items-center gap-2 flex-wrap">
            {sesion && (
              <>
                <span className="small text-muted text-nowrap">Hola, <strong>{sesion.nombre}</strong> <span className="badge text-bg-light border">{sesion.rol}</span></span>
                <button type="button" className="btn btn-sm btn-outline-secondary rounded-pill" onClick={onCerrarSesion}>Salir</button>
              </>
            )}
            {!esVendedor && (
              <NavLink to="/carrito" className="btn btn-cafe rounded-pill px-4 text-nowrap">
                🛒 Carrito ({cantidad})
              </NavLink>
            )}
          </div>
        </div>
      </nav>
    </header>
  );
}
