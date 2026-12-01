import { useState } from 'react';
import PanelProductos from '../components/admin/PanelProductos';
import PanelOrdenes from '../components/admin/PanelOrdenes';
import PanelUsuarios from '../components/admin/PanelUsuarios';

/**
 * Panel interno. Lo que se muestra depende del rol:
 *  - ADMIN: productos (CRUD), órdenes y usuarios.
 *  - VENDEDOR: solo ver productos y órdenes (sin botones de edición).
 */
export default function Administrador({ sesion, productos, recargarProductos }) {
  const esAdmin = sesion?.rol === 'ADMIN';
  const pestanas = [['productos', 'Productos'], ['ordenes', 'Órdenes']];
  if (esAdmin) pestanas.push(['usuarios', 'Usuarios']);
  const [activa, setActiva] = useState('productos');

  return (
    <section className="container py-5">
      <h1 className="color-cafe">{esAdmin ? 'Panel administrador' : 'Panel vendedor'}</h1>
      <p className="lead">
        {esAdmin ? 'Acceso total: gestiona productos, órdenes y usuarios.' : 'Puedes consultar productos y órdenes.'}
      </p>
      <ul className="nav nav-tabs mb-4">
        {pestanas.map(([id, nombre]) => (
          <li className="nav-item" key={id}>
            <button className={`nav-link ${activa === id ? 'active' : ''}`} onClick={() => setActiva(id)}>{nombre}</button>
          </li>
        ))}
      </ul>
      {activa === 'productos' && <PanelProductos productos={productos} recargarProductos={recargarProductos} puedeEditar={esAdmin} />}
      {activa === 'ordenes' && <PanelOrdenes />}
      {activa === 'usuarios' && esAdmin && <PanelUsuarios sesion={sesion} />}
    </section>
  );
}
