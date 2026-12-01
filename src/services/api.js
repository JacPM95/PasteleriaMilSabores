import axios from 'axios';
import { obtenerSesion, borrarSesion } from '../utils/sesion';

// URL del backend. En desarrollo: http://localhost:8080/api/v1.
// En Docker se usa "/api/v1" y Nginx la redirige al contenedor del backend.
export const API_URL = import.meta.env?.VITE_API_URL || 'http://localhost:8080/api/v1';

const api = axios.create({ baseURL: API_URL, timeout: 10000 });

// Agrega el token JWT a cada petición si hay sesión iniciada.
api.interceptors.request.use((config) => {
  const sesion = obtenerSesion();
  if (sesion?.token) config.headers.Authorization = `Bearer ${sesion.token}`;
  return config;
});

// Si el token expiró o es inválido (401), se cierra la sesión local.
api.interceptors.response.use(
  (respuesta) => respuesta,
  (error) => {
    if (error.response?.status === 401 && obtenerSesion()) {
      borrarSesion();
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

/** Devuelve un mensaje de error legible a partir de la respuesta del backend. */
export function mensajeError(error, porDefecto = 'Ocurrió un error. Intenta nuevamente.') {
  if (!error.response) return 'No se pudo conectar con el servidor. ¿Está encendido el backend?';
  const data = error.response.data;
  if (data?.errores) return `${data.mensaje}: ${Object.entries(data.errores).map(([c, m]) => `${c} ${m}`).join(', ')}`;
  return data?.mensaje || porDefecto;
}

/** Adapta el producto del backend al formato que usan los componentes (categoria como texto). */
export function mapearProducto(p) {
  return { ...p, categoria: p.categoria, imagen: p.imagen || 'logo.png' };
}

// ---- Autenticación ----
export const authApi = {
  login: (correo, password) => api.post('/auth/login', { correo, password }).then((r) => r.data),
  registro: (nombre, correo, password) => api.post('/auth/registro', { nombre, correo, password }).then((r) => r.data)
};

// ---- Productos y categorías ----
export const productosApi = {
  listar: () => api.get('/productos').then((r) => r.data.map(mapearProducto)),
  obtener: (id) => api.get(`/productos/${id}`).then((r) => mapearProducto(r.data)),
  crear: (producto) => api.post('/productos', producto).then((r) => mapearProducto(r.data)),
  actualizar: (id, producto) => api.put(`/productos/${id}`, producto).then((r) => mapearProducto(r.data)),
  eliminar: (id) => api.delete(`/productos/${id}`)
};

export const categoriasApi = {
  listar: () => api.get('/categorias').then((r) => r.data)
};

// ---- Boletas (órdenes de compra) ----
export const boletasApi = {
  comprar: (carrito) => api.post('/boletas', {
    items: carrito.map((item) => ({ productoId: item.id, cantidad: item.cantidad }))
  }).then((r) => r.data),
  listar: () => api.get('/boletas').then((r) => r.data),
  mias: () => api.get('/boletas/mias').then((r) => r.data),
  obtener: (id) => api.get(`/boletas/${id}`).then((r) => r.data)
};

// ---- Usuarios (solo ADMIN) ----
export const usuariosApi = {
  listar: () => api.get('/usuarios').then((r) => r.data),
  crear: (usuario) => api.post('/usuarios', usuario).then((r) => r.data),
  actualizar: (id, usuario) => api.put(`/usuarios/${id}`, usuario).then((r) => r.data),
  eliminar: (id) => api.delete(`/usuarios/${id}`)
};

export default api;
