import { useEffect, useState } from 'react';
import DetalleBoleta from '../DetalleBoleta';
import { boletasApi, mensajeError } from '../../services/api';
import { formatearPrecio } from '../../utils/carrito';

export default function PanelOrdenes() {
  const [boletas, setBoletas] = useState([]);
  const [seleccionada, setSeleccionada] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    boletasApi.listar().then(setBoletas).catch((err) => setError(mensajeError(err)));
  }, []);

  return (
    <div>
      {error && <div className="alert alert-danger">{error}</div>}
      {!error && !boletas.length && <div className="alert alert-beige">Todavía no hay órdenes.</div>}
      {boletas.length > 0 && (
        <div className="table-responsive card shadow-sm">
          <table className="table table-striped mb-0">
            <thead><tr><th>N°</th><th>Fecha</th><th>Cliente</th><th>Productos</th><th>Total</th><th></th></tr></thead>
            <tbody>
              {boletas.map((b) => (
                <tr key={b.id}>
                  <td>{b.id}</td>
                  <td>{new Date(b.fecha).toLocaleString('es-CL')}</td>
                  <td>{b.cliente}</td>
                  <td>{b.detalles.reduce((t, d) => t + d.cantidad, 0)}</td>
                  <td>${formatearPrecio(b.total)}</td>
                  <td><button className="btn btn-sm btn-outline-secondary" onClick={() => setSeleccionada(b)}>Ver detalle</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {seleccionada && <DetalleBoleta boleta={seleccionada} onCerrar={() => setSeleccionada(null)} />}
    </div>
  );
}
