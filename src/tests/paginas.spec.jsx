import React from 'react';
import { createRoot } from 'react-dom/client';
import { act } from 'react';
import { MemoryRouter } from 'react-router-dom';
import Productos from '../pages/Productos';
import Carrito from '../pages/Carrito';
import Login from '../pages/Login';
import Administrador from '../pages/Administrador';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

function montar(elemento) {
  const contenedor = document.createElement('div');
  document.body.appendChild(contenedor);
  act(() => createRoot(contenedor).render(<MemoryRouter>{elemento}</MemoryRouter>));
  return contenedor;
}

const productos = [
  { id: 1, codigo: 'A1', nombre: 'Torta Chocolate', categoria: 'Tortas', precio: 1000, stock: 3, imagen: 'logo.png', categoriaId: 1 },
  { id: 2, codigo: 'B1', nombre: 'Brownie', categoria: 'Sin Gluten', precio: 500, stock: 0, imagen: 'logo.png', categoriaId: 2 }
];

describe('Páginas conectadas a la API', () => {
  afterEach(() => { document.body.innerHTML = ''; });

  it('19. el catálogo muestra los productos recibidos del backend', () => {
    const c = montar(<Productos productos={productos} agregarAlCarrito={() => {}} />);
    expect(c.textContent).toContain('Torta Chocolate');
    expect(c.textContent).toContain('Brownie');
  });

  it('20. el catálogo muestra el error si el backend falla', () => {
    const c = montar(<Productos productos={[]} error="No se pudo conectar" agregarAlCarrito={() => {}} />);
    expect(c.querySelector('.alert-danger').textContent).toContain('No se pudo conectar');
  });

  it('21. un producto sin stock no se puede agregar', () => {
    const c = montar(<Productos productos={productos} agregarAlCarrito={() => {}} />);
    const botones = c.querySelectorAll('button');
    expect(botones[1].disabled).toBeTrue();
  });

  it('22. sin sesión, el carrito pide iniciar sesión para comprar', () => {
    const carrito = [{ ...productos[0], cantidad: 2 }];
    const c = montar(<Carrito carrito={carrito} sesion={null} cambiarCantidad={() => {}} eliminarProducto={() => {}} vaciarCarrito={() => {}} />);
    expect(c.textContent).toContain('Iniciar sesión para comprar');
    expect(c.textContent).toContain('2.000');
  });

  it('23. el login permite cambiar a registro', () => {
    const c = montar(<Login onLogin={() => {}} />);
    const enlace = [...c.querySelectorAll('button')].find((b) => b.textContent.includes('Regístrate'));
    act(() => enlace.click());
    expect(c.textContent).toContain('Crear cuenta');
  });

  it('24. el vendedor no ve la pestaña de usuarios ni botones de edición', () => {
    const c = montar(<Administrador sesion={{ rol: 'VENDEDOR', nombre: 'V' }} productos={productos} recargarProductos={() => {}} />);
    expect(c.textContent).toContain('Panel vendedor');
    expect(c.textContent).not.toContain('Usuarios');
    expect(c.textContent).not.toContain('Eliminar');
  });
});
