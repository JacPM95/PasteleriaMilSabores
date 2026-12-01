import React from 'react';
import { createRoot } from 'react-dom/client';
import { act } from 'react';
import { MemoryRouter } from 'react-router-dom';
import Header from '../components/Header';
import DetalleBoleta from '../components/DetalleBoleta';
import { mapearProducto, mensajeError } from '../services/api';
import { tieneRol, rutaInicialPorRol, guardarSesion, obtenerSesion, borrarSesion } from '../utils/sesion';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

function montar(elemento) {
  const contenedor = document.createElement('div');
  document.body.appendChild(contenedor);
  act(() => createRoot(contenedor).render(elemento));
  return contenedor;
}

describe('Integración con la API y roles', () => {
  afterEach(() => { document.body.innerHTML = ''; borrarSesion(); });

  it('11. guarda y lee la sesión con el token', () => {
    guardarSesion({ token: 'abc', rol: 'CLIENTE', nombre: 'Ana' });
    expect(obtenerSesion().token).toBe('abc');
  });

  it('12. reconoce los roles del usuario', () => {
    const sesion = { rol: 'VENDEDOR' };
    expect(tieneRol(sesion, 'ADMIN', 'VENDEDOR')).toBeTrue();
    expect(tieneRol(sesion, 'ADMIN')).toBeFalse();
    expect(tieneRol(null, 'ADMIN')).toBeFalse();
  });

  it('13. redirige según el rol después del login', () => {
    expect(rutaInicialPorRol('ADMIN')).toBe('/administrador');
    expect(rutaInicialPorRol('VENDEDOR')).toBe('/administrador');
    expect(rutaInicialPorRol('CLIENTE')).toBe('/productos');
  });

  it('14. adapta el producto del backend y pone imagen por defecto', () => {
    const p = mapearProducto({ id: 1, codigo: 'X', nombre: 'Kuchen', categoria: 'Tortas', precio: 100, imagen: null });
    expect(p.imagen).toBe('logo.png');
    expect(p.categoria).toBe('Tortas');
  });

  it('15. muestra mensaje claro si el backend no responde', () => {
    expect(mensajeError({})).toContain('No se pudo conectar');
    expect(mensajeError({ response: { data: { mensaje: 'Stock insuficiente' } } })).toBe('Stock insuficiente');
  });

  it('16. el cliente no ve el enlace al panel', () => {
    const c = montar(<MemoryRouter><Header cantidad={0} sesion={{ nombre: 'Ana', rol: 'CLIENTE' }} /></MemoryRouter>);
    expect(c.textContent).not.toContain('Panel');
    expect(c.textContent).toContain('Mis compras');
  });

  it('17. el vendedor solo ve el panel (sin tienda ni carrito)', () => {
    const c = montar(<MemoryRouter><Header cantidad={0} sesion={{ nombre: 'Vale', rol: 'VENDEDOR' }} /></MemoryRouter>);
    expect(c.textContent).toContain('Panel');
    expect(c.textContent).not.toContain('Carrito');
    expect(c.textContent).not.toContain('Productos');
  });

  it('18. muestra el detalle y total de una boleta', () => {
    const boleta = { id: 7, fecha: '2026-12-01T10:00:00', total: 9000, cliente: 'Ana', correo: 'a@a.cl',
      detalles: [{ productoId: 1, producto: 'Brownie', cantidad: 2, precioUnitario: 4500, subtotal: 9000 }] };
    const c = montar(<DetalleBoleta boleta={boleta} />);
    expect(c.textContent).toContain('Boleta N° 7');
    expect(c.textContent).toContain('Brownie');
    expect(c.textContent).toContain('9.000');
  });
});
