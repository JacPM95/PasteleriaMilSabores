import { useCallback, useEffect, useState } from 'react';
import { Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import Header from './components/Header';
import Footer from './components/Footer';
import Inicio from './pages/Inicio';
import Nosotros from './pages/Nosotros';
import Productos from './pages/Productos';
import Blog from './pages/Blog';
import Contacto from './pages/Contacto';
import Login from './pages/Login';
import Carrito from './pages/Carrito';
import Administrador from './pages/Administrador';
import MisCompras from './pages/MisCompras';
import { productosApi, mensajeError } from './services/api';
import { borrarSesion, guardarSesion, obtenerSesion, tieneRol } from './utils/sesion';

function cargarCarrito() {
  return JSON.parse(localStorage.getItem('carritoReact')) || [];
}

function RutaProtegida({ sesion, roles, children }) {
  if (!sesion) return <Navigate to="/login" replace />;
  if (roles && !tieneRol(sesion, ...roles)) return <Navigate to="/" replace />;
  return children;
}

export default function App() {
  const navigate = useNavigate();
  const [carrito, setCarrito] = useState(cargarCarrito);
  const [productos, setProductos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [errorProductos, setErrorProductos] = useState('');
  const [sesion, setSesion] = useState(obtenerSesion);

  useEffect(() => {
    localStorage.setItem('carritoReact', JSON.stringify(carrito));
  }, [carrito]);

  // Los productos ahora vienen del backend (GET /api/v1/productos)
  const recargarProductos = useCallback(async () => {
    setCargando(true);
    try {
      setProductos(await productosApi.listar());
      setErrorProductos('');
    } catch (error) {
      setErrorProductos(mensajeError(error, 'No se pudieron cargar los productos.'));
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => { recargarProductos(); }, [recargarProductos]);

  function iniciarSesion(datos) {
    guardarSesion(datos);
    setSesion(datos);
  }

  function cerrarSesion() {
    borrarSesion();
    setSesion(null);
    navigate('/login');
  }

  function agregarAlCarrito(producto) {
    const existe = carrito.find((item) => item.codigo === producto.codigo);
    if (existe) {
      setCarrito(carrito.map((item) =>
        item.codigo === producto.codigo
          ? { ...item, cantidad: item.cantidad + 1 }
          : item
      ));
    } else {
      setCarrito([...carrito, { ...producto, cantidad: 1 }]);
    }
  }

  function cambiarCantidad(codigo, cambio) {
    setCarrito(carrito
      .map((item) => item.codigo === codigo
        ? { ...item, cantidad: item.cantidad + cambio }
        : item)
      .filter((item) => item.cantidad > 0));
  }

  function eliminarProducto(codigo) {
    setCarrito(carrito.filter((item) => item.codigo !== codigo));
  }

  return (
    <div className="d-flex flex-column min-vh-100">
      <Header cantidad={carrito.reduce((total, item) => total + item.cantidad, 0)} sesion={sesion} onCerrarSesion={cerrarSesion} />
      <main className="flex-grow-1">
        <Routes>
          <Route path="/" element={<Inicio />} />
          <Route path="/nosotros" element={<Nosotros />} />
          <Route path="/productos" element={<Productos productos={productos} cargando={cargando} error={errorProductos} agregarAlCarrito={agregarAlCarrito} />} />
          <Route path="/blog" element={<Blog />} />
          <Route path="/contacto" element={<Contacto />} />
          <Route path="/login" element={<Login onLogin={iniciarSesion} />} />
          <Route path="/carrito" element={sesion?.rol === 'VENDEDOR' ? <Navigate to="/administrador" replace /> : <Carrito carrito={carrito} sesion={sesion} cambiarCantidad={cambiarCantidad} eliminarProducto={eliminarProducto} vaciarCarrito={() => setCarrito([])} onCompraExitosa={recargarProductos} />} />
          <Route path="/mis-compras" element={<RutaProtegida sesion={sesion}><MisCompras /></RutaProtegida>} />
          <Route path="/administrador" element={<RutaProtegida sesion={sesion} roles={['ADMIN', 'VENDEDOR']}><Administrador sesion={sesion} productos={productos} recargarProductos={recargarProductos} /></RutaProtegida>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}
