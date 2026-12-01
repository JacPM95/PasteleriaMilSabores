import { useEffect, useState } from 'react';
import { categoriasApi, mensajeError, productosApi } from '../../services/api';
import { formatearPrecio } from '../../utils/carrito';

const VACIO = { codigo: '', nombre: '', descripcion: '', precio: '', stock: '', imagen: '', categoriaId: '' };

export default function PanelProductos({ productos, recargarProductos, puedeEditar }) {
  const [categorias, setCategorias] = useState([]);
  const [formulario, setFormulario] = useState(VACIO);
  const [editandoId, setEditandoId] = useState(null);
  const [detalle, setDetalle] = useState(null);
  const [mensaje, setMensaje] = useState({ tipo: '', texto: '' });

  useEffect(() => {
    if (puedeEditar) categoriasApi.listar().then(setCategorias).catch(() => {});
  }, [puedeEditar]);

  function actualizar(e) { setFormulario({ ...formulario, [e.target.name]: e.target.value }); }

  function editar(p) {
    setEditandoId(p.id);
    setFormulario({ codigo: p.codigo, nombre: p.nombre, descripcion: p.descripcion || '', precio: p.precio, stock: p.stock, imagen: p.imagen || '', categoriaId: p.categoriaId });
    setMensaje({ tipo: '', texto: '' });
  }

  function cancelar() { setEditandoId(null); setFormulario(VACIO); }

  async function guardar(e) {
    e.preventDefault();
    const datos = { ...formulario, precio: Number(formulario.precio), stock: Number(formulario.stock), categoriaId: Number(formulario.categoriaId) };
    try {
      if (editandoId) await productosApi.actualizar(editandoId, datos);
      else await productosApi.crear(datos);
      setMensaje({ tipo: 'success', texto: editandoId ? 'Producto actualizado.' : 'Producto creado.' });
      cancelar();
      recargarProductos();
    } catch (err) {
      setMensaje({ tipo: 'danger', texto: mensajeError(err) });
    }
  }

  async function eliminar(p) {
    if (!window.confirm(`¿Eliminar "${p.nombre}"?`)) return;
    try {
      await productosApi.eliminar(p.id);
      setMensaje({ tipo: 'success', texto: 'Producto eliminado.' });
      recargarProductos();
    } catch (err) {
      setMensaje({ tipo: 'danger', texto: mensajeError(err) });
    }
  }

  return (
    <div className="row g-4">
      {puedeEditar && (
        <div className="col-12 col-lg-4">
          <form className="card p-4 shadow-sm" onSubmit={guardar}>
            <h2 className="h5">{editandoId ? 'Editar producto' : 'Nuevo producto'}</h2>
            {mensaje.texto && <div className={`alert alert-${mensaje.tipo}`}>{mensaje.texto}</div>}
            <label className="form-label">Código</label>
            <input className="form-control mb-2" name="codigo" value={formulario.codigo} onChange={actualizar} required />
            <label className="form-label">Nombre</label>
            <input className="form-control mb-2" name="nombre" value={formulario.nombre} onChange={actualizar} required />
            <label className="form-label">Descripción</label>
            <textarea className="form-control mb-2" name="descripcion" value={formulario.descripcion} onChange={actualizar} rows="2" />
            <div className="row g-2">
              <div className="col"><label className="form-label">Precio</label><input className="form-control mb-2" name="precio" type="number" min="1" value={formulario.precio} onChange={actualizar} required /></div>
              <div className="col"><label className="form-label">Stock</label><input className="form-control mb-2" name="stock" type="number" min="0" value={formulario.stock} onChange={actualizar} required /></div>
            </div>
            <label className="form-label">Categoría</label>
            <select className="form-select mb-2" name="categoriaId" value={formulario.categoriaId} onChange={actualizar} required>
              <option value="">Selecciona...</option>
              {categorias.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
            </select>
            <label className="form-label">Imagen (nombre de archivo en /img)</label>
            <input className="form-control mb-3" name="imagen" value={formulario.imagen} onChange={actualizar} placeholder="logo.png" />
            <button className="btn btn-cafe mb-2">{editandoId ? 'Guardar cambios' : 'Crear producto'}</button>
            {editandoId && <button type="button" className="btn btn-outline-secondary" onClick={cancelar}>Cancelar</button>}
          </form>
        </div>
      )}
      <div className={puedeEditar ? 'col-12 col-lg-8' : 'col-12'}>
        {!puedeEditar && mensaje.texto && <div className={`alert alert-${mensaje.tipo}`}>{mensaje.texto}</div>}
        <div className="table-responsive card shadow-sm">
          <table className="table table-striped mb-0">
            <thead><tr><th>Código</th><th>Producto</th><th>Categoría</th><th>Precio</th><th>Stock</th><th></th></tr></thead>
            <tbody>
              {productos.map((p) => (
                <tr key={p.id}>
                  <td>{p.codigo}</td><td>{p.nombre}</td><td>{p.categoria}</td><td>${formatearPrecio(p.precio)}</td><td>{p.stock}</td>
                  <td className="text-nowrap">
                    <button className="btn btn-sm btn-outline-secondary me-1" onClick={() => setDetalle(p)}>Ver</button>
                    {puedeEditar && <>
                      <button className="btn btn-sm btn-outline-primary me-1" onClick={() => editar(p)}>Editar</button>
                      <button className="btn btn-sm btn-outline-danger" onClick={() => eliminar(p)}>Eliminar</button>
                    </>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {detalle && (
          <div className="card shadow-sm p-3 mt-3 d-flex flex-md-row gap-3">
            <img src={`/img/${detalle.imagen}`} alt={detalle.nombre} style={{ width: 160, height: 120, objectFit: 'cover' }} className="rounded" />
            <div className="flex-grow-1">
              <h3 className="h5 color-cafe">{detalle.nombre} <small className="text-muted">({detalle.codigo})</small></h3>
              <p className="mb-1">{detalle.descripcion}</p>
              <p className="mb-0 small">Categoría: {detalle.categoria} · Precio: ${formatearPrecio(detalle.precio)} · Stock: {detalle.stock}</p>
            </div>
            <div><button className="btn btn-sm btn-outline-secondary" onClick={() => setDetalle(null)}>Cerrar</button></div>
          </div>
        )}
      </div>
    </div>
  );
}
