import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authApi, mensajeError } from '../services/api';
import { rutaInicialPorRol } from '../utils/sesion';

const USUARIOS_PRUEBA = [
  ['Admin', 'admin@pasteleria.cl', 'admin123'],
  ['Vendedor', 'vendedor@pasteleria.cl', 'vendedor123'],
  ['Cliente', 'cliente@pasteleria.cl', 'cliente123']
];

export default function Login({ onLogin }) {
  const navigate = useNavigate();
  const [modo, setModo] = useState('login');
  const [nombre, setNombre] = useState('');
  const [correo, setCorreo] = useState('');
  const [clave, setClave] = useState('');
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);

  async function enviar(e) {
    e.preventDefault();
    setError('');
    if (modo === 'registro' && clave.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres.');
      return;
    }
    setEnviando(true);
    try {
      const datos = modo === 'login'
        ? await authApi.login(correo, clave)
        : await authApi.registro(nombre, correo, clave);
      onLogin(datos);
      navigate(rutaInicialPorRol(datos.rol));
    } catch (err) {
      setError(mensajeError(err, 'Correo o contraseña incorrectos.'));
    } finally {
      setEnviando(false);
    }
  }

  function cargarPrueba(c, k) {
    setModo('login');
    setCorreo(c);
    setClave(k);
  }

  return (
    <section className="container py-5 formulario-angosto">
      <h1 className="color-cafe text-center">{modo === 'login' ? 'Iniciar sesión' : 'Crear cuenta'}</h1>
      <form onSubmit={enviar} className="card p-4 shadow-sm">
        {error && <div className="alert alert-danger">{error}</div>}
        {modo === 'registro' && (
          <>
            <label className="form-label">Nombre</label>
            <input className="form-control mb-3" value={nombre} onChange={(e) => setNombre(e.target.value)} required />
          </>
        )}
        <label className="form-label">Correo</label>
        <input className="form-control mb-3" type="email" value={correo} onChange={(e) => setCorreo(e.target.value)} required />
        <label className="form-label">Contraseña</label>
        <input className="form-control mb-3" type="password" value={clave} onChange={(e) => setClave(e.target.value)} required />
        <button className="btn btn-cafe mb-2" disabled={enviando}>
          {enviando ? 'Enviando...' : modo === 'login' ? 'Ingresar' : 'Registrarme'}
        </button>
        <button type="button" className="btn btn-link" onClick={() => { setModo(modo === 'login' ? 'registro' : 'login'); setError(''); }}>
          {modo === 'login' ? '¿No tienes cuenta? Regístrate' : '¿Ya tienes cuenta? Inicia sesión'}
        </button>
        {modo === 'login' && (
          <div className="border-top pt-3 mt-2">
            <p className="small text-muted mb-2">Usuarios de prueba:</p>
            <div className="d-flex flex-wrap gap-2">
              {USUARIOS_PRUEBA.map(([etiqueta, c, k]) => (
                <button key={c} type="button" className="btn btn-sm btn-outline-secondary" onClick={() => cargarPrueba(c, k)}>{etiqueta}</button>
              ))}
            </div>
          </div>
        )}
      </form>
    </section>
  );
}
