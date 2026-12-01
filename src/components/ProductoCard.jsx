import { formatearPrecio } from '../utils/carrito';

export default function ProductoCard({ producto, agregarAlCarrito }) {
  const agotado = producto.stock === 0;
  return (
    <article className="card producto-card h-100 shadow-sm">
      <img src={`/img/${producto.imagen}`} className="card-img-top producto-img" alt={producto.nombre} />
      <div className="card-body d-flex flex-column">
        <small className="text-muted">{producto.categoria}</small>
        <h2 className="h5 color-cafe mt-2">{producto.nombre}</h2>
        {producto.descripcion && <p className="small mb-2">{producto.descripcion}</p>}
        <p className="fs-5 fw-bold mt-auto mb-1">${formatearPrecio(producto.precio)} CLP</p>
        {producto.stock !== undefined && <small className="text-muted mb-2">{agotado ? 'Sin stock' : `Stock: ${producto.stock}`}</small>}
        <button className="btn btn-cafe" disabled={agotado} onClick={() => agregarAlCarrito(producto)}>Agregar al carrito</button>
      </div>
    </article>
  );
}
