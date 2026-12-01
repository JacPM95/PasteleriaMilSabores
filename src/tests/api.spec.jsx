import React from 'react';
import { createRoot } from 'react-dom/client';
import { act } from 'react';
import { MemoryRouter } from 'react-router-dom';
import api, { authApi, productosApi, categoriasApi, boletasApi, usuariosApi } from '../services/api';
import { guardarSesion, borrarSesion } from '../utils/sesion';
import PanelOrdenes from '../components/admin/PanelOrdenes';
import PanelUsuarios from '../components/admin/PanelUsuarios';
import PanelProductos from '../components/admin/PanelProductos';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

// Backend simulado (mock): responde según método y URL, y guarda las peticiones recibidas.
let peticiones = [];
const respuestas = {
  'post /auth/login': { token: 't1', id: 1, nombre: 'Admin', correo: 'admin@pasteleria.cl', rol: 'ADMIN' },
  'post /auth/registro': { token: 't2', id: 9, nombre: 'Ana', correo: 'ana@a.cl', rol: 'CLIENTE' },
  'get /productos': [{ id: 1, codigo: 'A1', nombre: 'Torta', categoria: 'Tortas', precio: 1000, stock: 2, imagen: null, categoriaId: 1 }],
  'get /categorias': [{ id: 1, nombre: 'Tortas' }],
  'post /boletas': { id: 5, total: 2000, detalles: [] },
  'get /boletas': [{ id: 5, fecha: '2026-12-01T10:00:00', total: 2000, cliente: 'Ana', correo: 'ana@a.cl',
    detalles: [{ productoId: 1, producto: 'Torta', cantidad: 2, precioUnitario: 1000, subtotal: 2000 }] }],
  'get /usuarios': [{ id: 1, nombre: 'Admin', correo: 'admin@pasteleria.cl', rol: 'ADMIN', activo: true },
    { id: 2, nombre: 'Vale', correo: 'vale@a.cl', rol: 'VENDEDOR', activo: true }]
};

async function adaptadorFalso(config) {
  peticiones.push(config);
  const clave = `${config.method} ${config.url}`;
  return { data: respuestas[clave] ?? {}, status: 200, statusText: 'OK', headers: {}, config };
}

async function esperar() {
  await act(async () => { await new Promise((r) => setTimeout(r, 0)); });
}

async function montar(elemento) {
  const contenedor = document.createElement('div');
  document.body.appendChild(contenedor);
  await act(async () => createRoot(contenedor).render(<MemoryRouter>{elemento}</MemoryRouter>));
  await esperar();
  return contenedor;
}

describe('Servicios de API (backend simulado)', () => {
  let adaptadorOriginal;
  beforeEach(() => { peticiones = []; adaptadorOriginal = api.defaults.adapter; api.defaults.adapter = adaptadorFalso; });
  afterEach(() => { api.defaults.adapter = adaptadorOriginal; borrarSesion(); document.body.innerHTML = ''; });

  it('25. login envía correo y contraseña y devuelve el token', async () => {
    const r = await authApi.login('admin@pasteleria.cl', 'admin123');
    expect(r.token).toBe('t1');
    expect(JSON.parse(peticiones[0].data)).toEqual({ correo: 'admin@pasteleria.cl', password: 'admin123' });
  });

  it('26. registro crea un cliente', async () => {
    const r = await authApi.registro('Ana', 'ana@a.cl', 'secreto');
    expect(r.rol).toBe('CLIENTE');
  });

  it('27. agrega el token JWT en el header Authorization', async () => {
    guardarSesion({ token: 'mi-token', rol: 'CLIENTE' });
    await productosApi.listar();
    expect(peticiones[0].headers.Authorization).toBe('Bearer mi-token');
  });

  it('28. lista productos y categorías', async () => {
    const productos = await productosApi.listar();
    expect(productos[0].imagen).toBe('logo.png');
    expect((await categoriasApi.listar())[0].nombre).toBe('Tortas');
  });

  it('29. la compra envía id y cantidad de cada producto', async () => {
    await boletasApi.comprar([{ id: 1, codigo: 'A1', cantidad: 2, precio: 1000 }]);
    expect(JSON.parse(peticiones[0].data)).toEqual({ items: [{ productoId: 1, cantidad: 2 }] });
  });

  it('30. CRUD de productos y usuarios usa los métodos HTTP correctos', async () => {
    await productosApi.crear({ codigo: 'X' });
    await productosApi.actualizar(3, { codigo: 'X' });
    await productosApi.eliminar(3);
    await productosApi.obtener(1);
    await usuariosApi.crear({ nombre: 'U' });
    await usuariosApi.actualizar(2, { nombre: 'U' });
    await usuariosApi.eliminar(2);
    await boletasApi.mias();
    await boletasApi.obtener(5);
    expect(peticiones.map((p) => `${p.method} ${p.url}`)).toEqual([
      'post /productos', 'put /productos/3', 'delete /productos/3', 'get /productos/1',
      'post /usuarios', 'put /usuarios/2', 'delete /usuarios/2', 'get /boletas/mias', 'get /boletas/5'
    ]);
  });

  it('31. el panel de órdenes lista las boletas y muestra su detalle', async () => {
    const c = await montar(<PanelOrdenes />);
    expect(c.textContent).toContain('Ana');
    await act(async () => c.querySelector('button').click());
    expect(c.textContent).toContain('Boleta N° 5');
  });

  it('32. el panel de usuarios lista usuarios y permite editar', async () => {
    const c = await montar(<PanelUsuarios sesion={{ correo: 'admin@pasteleria.cl' }} />);
    expect(c.textContent).toContain('vale@a.cl');
    const editar = [...c.querySelectorAll('button')].find((b) => b.textContent === 'Editar');
    await act(async () => editar.click());
    expect(c.textContent).toContain('Editar usuario');
  });

  it('33. el admin ve el formulario de productos con categorías', async () => {
    const productos = await productosApi.listar();
    const c = await montar(<PanelProductos productos={productos} recargarProductos={() => {}} puedeEditar />);
    expect(c.textContent).toContain('Nuevo producto');
    expect(c.querySelector('select').textContent).toContain('Tortas');
    const editar = [...c.querySelectorAll('button')].find((b) => b.textContent === 'Editar');
    await act(async () => editar.click());
    expect(c.textContent).toContain('Editar producto');
  });
});
