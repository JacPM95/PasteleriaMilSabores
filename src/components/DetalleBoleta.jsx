import { formatearPrecio } from '../utils/carrito';

/** Muestra el detalle (productos, cantidades y subtotales) de una boleta. */
export default function DetalleBoleta({ boleta, onCerrar }) {
  return (
    <div className="card shadow-sm p-3 mt-3">
      <div className="d-flex justify-content-between align-items-start">
        <div>
          <h3 className="h5 color-cafe mb-1">Boleta N° {boleta.id}</h3>
          <p className="small mb-2">{new Date(boleta.fecha).toLocaleString('es-CL')} · {boleta.cliente} ({boleta.correo})</p>
        </div>
        {onCerrar && <button className="btn btn-sm btn-outline-secondary" onClick={onCerrar}>Cerrar</button>}
      </div>
      <div className="table-responsive">
        <table className="table table-sm mb-0">
          <thead><tr><th>Producto</th><th>Cantidad</th><th>Precio</th><th>Subtotal</th></tr></thead>
          <tbody>
            {boleta.detalles.map((d) => (
              <tr key={d.productoId}><td>{d.producto}</td><td>{d.cantidad}</td><td>${formatearPrecio(d.precioUnitario)}</td><td>${formatearPrecio(d.subtotal)}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="fw-bold text-end mt-2 mb-0">Total: ${formatearPrecio(boleta.total)} CLP</p>
    </div>
  );
}
