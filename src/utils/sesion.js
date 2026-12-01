// Manejo de la sesión (token JWT + datos del usuario) en localStorage.
const CLAVE = 'sesionPasteleria';

export function obtenerSesion() {
  try {
    return JSON.parse(localStorage.getItem(CLAVE));
  } catch {
    return null;
  }
}

export function guardarSesion(datos) {
  localStorage.setItem(CLAVE, JSON.stringify(datos));
}

export function borrarSesion() {
  localStorage.removeItem(CLAVE);
}

/** true si la sesión tiene alguno de los roles indicados. */
export function tieneRol(sesion, ...roles) {
  return Boolean(sesion && roles.includes(sesion.rol));
}

/** Página a la que se envía al usuario después de iniciar sesión, según su rol. */
export function rutaInicialPorRol(rol) {
  return rol === 'ADMIN' || rol === 'VENDEDOR' ? '/administrador' : '/productos';
}
