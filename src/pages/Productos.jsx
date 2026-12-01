import { useState } from 'react';
import ProductoCard from '../components/ProductoCard';

export default function Productos({ productos, agregarAlCarrito, cargando = false, error = '' }) {
  const [busqueda, setBusqueda] = useState('');
  const [categoria, setCategoria] = useState('');
  const categorias = [...new Set(productos.map((p) => p.categoria))];
  const filtrados = productos.filter((producto) =>
    producto.nombre.toLowerCase().includes(busqueda.toLowerCase()) &&
    (!categoria || producto.categoria === categoria));

  return (
    <section className="container py-5">
      <div className="d-md-flex justify-content-between align-items-center mb-4 gap-2">
        <h1 className="color-cafe">Catálogo de productos</h1>
        <div className="d-md-flex gap-2">
          <select className="form-select buscador mb-2 mb-md-0" value={categoria} onChange={(e) => setCategoria(e.target.value)} aria-label="Filtrar por categoría">
            <option value="">Todas las categorías</option>
            {categorias.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <input className="form-control buscador" value={busqueda} onChange={(e) => setBusqueda(e.target.value)} placeholder="Buscar producto" />
        </div>
      </div>
      {cargando && <div className="alert alert-beige">Cargando productos...</div>}
      {error && <div className="alert alert-danger">{error}</div>}
      {!cargando && !error && !filtrados.length && <div className="alert alert-beige">No hay productos que coincidan.</div>}
      <div className="row g-4">
        {filtrados.map((producto) => (
          <div className="col-12 col-sm-6 col-lg-4" key={producto.codigo}>
            <ProductoCard producto={producto} agregarAlCarrito={agregarAlCarrito} />
          </div>
        ))}
      </div>
    </section>
  );
}
