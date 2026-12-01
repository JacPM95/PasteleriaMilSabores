import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import CarritoItem from '../components/CarritoItem';
import { calcularTotal, formatearPrecio } from '../utils/carrito';
import { boletasApi, mensajeError } from '../services/api';

export default function Carrito({ carrito, sesion = null, cambiarCantidad, eliminarProducto, vaciarCarrito, onCompraExitosa = () => {} }) {
  const navigate = useNavigate();
  const [boleta, setBoleta] = useState(null);
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);

  async function confirmar() {
    if (!carrito.length) return;
    if (!sesion) {
      navigate('/login');
      return;
    }
    setEnviando(true);
    setError('');
    try {
      // POST /api/v1/boletas: el backend valida stock, calcula el total y guarda la boleta
      const nueva = await boletasApi.comprar(carrito);
      setBoleta(nueva);
      vaciarCarrito();
      onCompraExitosa();
    } catch (err) {
      setError(mensajeError(err, 'No se pudo completar la compra.'));
    } finally {
      setEnviando(false);
    }
  }

  return (
    <section className="container py-5 contenido-estrecho">
      <h1 className="color-cafe">Carrito de compras</h1>
      {boleta && (
        <div className="alert alert-success">
          ¡Gracias por tu compra! Boleta N° <strong>{boleta.id}</strong> por ${formatearPrecio(boleta.total)} CLP.{' '}
          <Link to="/mis-compras">Ver mis compras</Link>
        </div>
      )}
      {error && <div className="alert alert-danger">{error}</div>}
      {!carrito.length ? <div className="alert alert-beige">Tu carrito está vacío.</div> : carrito.map((item) => (
        <CarritoItem key={item.codigo} item={item} cambiarCantidad={cambiarCantidad} eliminarProducto={eliminarProducto} />
      ))}
      <div className="card p-4 mt-4">
        <h2 className="h4">Total: ${formatearPrecio(calcularTotal(carrito))} CLP</h2>
        {!sesion && carrito.length > 0 && <p className="small text-muted">Debes iniciar sesión para confirmar la compra.</p>}
        <div className="d-flex flex-wrap gap-2">
          <button className="btn btn-cafe" onClick={confirmar} disabled={enviando || !carrito.length}>
            {enviando ? 'Procesando...' : sesion ? 'Confirmar compra' : 'Iniciar sesión para comprar'}
          </button>
          <button className="btn btn-outline-danger" onClick={vaciarCarrito}>Vaciar carrito</button>
        </div>
      </div>
    </section>
  );
}
