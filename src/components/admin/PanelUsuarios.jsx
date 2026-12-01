import { useEffect, useState } from 'react';
import { mensajeError, usuariosApi } from '../../services/api';

const VACIO = { nombre: '', correo: '', password: '', rol: 'CLIENTE', activo: true };

export default function PanelUsuarios({ sesion }) {
  const [usuarios, setUsuarios] = useState([]);
  const [formulario, setFormulario] = useState(VACIO);
  const [editandoId, setEditandoId] = useState(null);
  const [mensaje, setMensaje] = useState({ tipo: '', texto: '' });

  function cargar() {
    usuariosApi.listar().then(setUsuarios).catch((err) => setMensaje({ tipo: 'danger', texto: mensajeError(err) }));
  }
  useEffect(cargar, []);

  function actualizar(e) {
    const valor = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setFormulario({ ...formulario, [e.target.name]: valor });
  }

  function editar(u) {
    setEditandoId(u.id);
    setFormulario({ nombre: u.nombre, correo: u.correo, password: '', rol: u.rol, activo: u.activo });
  }

  function cancelar() { setEditandoId(null); setFormulario(VACIO); }

  async function guardar(e) {
    e.preventDefault();
    try {
      if (editandoId) await usuariosApi.actualizar(editandoId, formulario);
      else await usuariosApi.crear(formulario);
      setMensaje({ tipo: 'success', texto: editandoId ? 'Usuario actualizado.' : 'Usuario creado.' });
      cancelar();
      cargar();
    } catch (err) {
      setMensaje({ tipo: 'danger', texto: mensajeError(err) });
    }
  }

  async function desactivar(u) {
    if (!window.confirm(`¿Desactivar a ${u.nombre}?`)) return;
    try {
      await usuariosApi.eliminar(u.id);
      cargar();
    } catch (err) {
      setMensaje({ tipo: 'danger', texto: mensajeError(err) });
    }
  }

  return (
    <div className="row g-4">
      <div className="col-12 col-lg-4">
        <form className="card p-4 shadow-sm" onSubmit={guardar}>
          <h2 className="h5">{editandoId ? 'Editar usuario' : 'Nuevo usuario'}</h2>
          {mensaje.texto && <div className={`alert alert-${mensaje.tipo}`}>{mensaje.texto}</div>}
          <label className="form-label">Nombre</label>
          <input className="form-control mb-2" name="nombre" value={formulario.nombre} onChange={actualizar} required />
          <label className="form-label">Correo</label>
          <input className="form-control mb-2" name="correo" type="email" value={formulario.correo} onChange={actualizar} required />
          <label className="form-label">Contraseña {editandoId && <small className="text-muted">(vacía = no cambiar)</small>}</label>
          <input className="form-control mb-2" name="password" type="password" value={formulario.password} onChange={actualizar} required={!editandoId} minLength={6} />
          <label className="form-label">Rol</label>
          <select className="form-select mb-2" name="rol" value={formulario.rol} onChange={actualizar}>
            <option value="ADMIN">ADMIN</option>
            <option value="VENDEDOR">VENDEDOR</option>
            <option value="CLIENTE">CLIENTE</option>
          </select>
          <div className="form-check mb-3">
            <input className="form-check-input" type="checkbox" id="activo" name="activo" checked={formulario.activo} onChange={actualizar} />
            <label className="form-check-label" htmlFor="activo">Activo</label>
          </div>
          <button className="btn btn-cafe mb-2">{editandoId ? 'Guardar cambios' : 'Crear usuario'}</button>
          {editandoId && <button type="button" className="btn btn-outline-secondary" onClick={cancelar}>Cancelar</button>}
        </form>
      </div>
      <div className="col-12 col-lg-8">
        <div className="table-responsive card shadow-sm">
          <table className="table table-striped mb-0">
            <thead><tr><th>Nombre</th><th>Correo</th><th>Rol</th><th>Estado</th><th></th></tr></thead>
            <tbody>
              {usuarios.map((u) => (
                <tr key={u.id}>
                  <td>{u.nombre}</td><td>{u.correo}</td><td>{u.rol}</td>
                  <td>{u.activo ? 'Activo' : 'Inactivo'}</td>
                  <td className="text-nowrap">
                    <button className="btn btn-sm btn-outline-primary me-1" onClick={() => editar(u)}>Editar</button>
                    {u.activo && u.correo !== sesion.correo && <button className="btn btn-sm btn-outline-danger" onClick={() => desactivar(u)}>Desactivar</button>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
