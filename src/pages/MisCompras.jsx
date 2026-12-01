import { useEffect, useState } from 'react';
import DetalleBoleta from '../components/DetalleBoleta';
import { boletasApi, mensajeError } from '../services/api';

export default function MisCompras() {
  const [boletas, setBoletas] = useState([]);
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    boletasApi.mias()
      .then(setBoletas)
      .catch((err) => setError(mensajeError(err)))
      .finally(() => setCargando(false));
  }, []);

  return (
    <section className="container py-5 contenido-estrecho">
      <h1 className="color-cafe">Mis compras</h1>
      {cargando && <div className="alert alert-beige">Cargando...</div>}
      {error && <div className="alert alert-danger">{error}</div>}
      {!cargando && !error && !boletas.length && <div className="alert alert-beige">Aún no tienes compras.</div>}
      {boletas.map((b) => <DetalleBoleta key={b.id} boleta={b} />)}
    </section>
  );
}
