import { useEffect, useState } from 'react';
import { apiGet } from '../api';

function AdminDashboard() {
  const [cuts, setCuts] = useState([]);
  const [stats, setStats] = useState({ totalIngresosDia: 0, numeroCortesDia: 0, totalPorBarbero: [] });
  const [filters, setFilters] = useState({ barber: '', date: '', paymentMethod: '' });
  const [barbers, setBarbers] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    loadCuts();
    loadStats();
    loadBarbers();
  }, []);

  async function loadBarbers() {
    try {
      // Traer todos los usuarios barberos para filtros (simple)
      const res = await fetch('http://localhost:5000/api/admin/cuts'); // obtener barberIds presentes
      const data = await res.json();
      const uniq = Array.from(new Set(data.map(c => c.barberId?._id))).filter(Boolean);
      // no endpoint de usuarios; construimos lista por cortes
      const names = [];
      uniq.forEach(id => {
        const item = data.find(c => c.barberId?._id === id);
        if (item) names.push({ id, name: item.barberId?.name || 'Barber' });
      });
      setBarbers(names);
    } catch (e) {}
  }

  async function loadCuts() {
    try {
      const qs = new URLSearchParams(Object.fromEntries(Object.entries(filters).filter(([,v]) => v))).toString();
      const data = await apiGet(`/admin/cuts${qs ? `?${qs}` : ''}`);
      setCuts(data);
    } catch (e) {
      setError('No se pudo cargar cortes');
    }
  }

  async function loadStats() {
    try {
      const data = await apiGet('/admin/stats');
      setStats(data);
    } catch (e) {
      setError('No se pudo cargar estadísticas');
    }
  }

  function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    window.location.href = '/login';
  }

  return (
    <div style={{ maxWidth: 1000, margin: '20px auto' }}>
      <h2>Panel del Administrador</h2>
      <button onClick={logout}>Salir</button>
      {error && <p style={{ color: 'red' }}>{error}</p>}

      <section>
        <h3>Filtros</h3>
        <div>
          <label>Barbero</label>
          <select value={filters.barber} onChange={e => setFilters({ ...filters, barber: e.target.value })}>
            <option value="">Todos</option>
            {barbers.map(b => (
              <option key={b.id} value={b.id}>{b.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label>Fecha</label>
          <input type="date" value={filters.date} onChange={e => setFilters({ ...filters, date: e.target.value })} />
        </div>
        <div>
          <label>Método de pago</label>
          <select value={filters.paymentMethod} onChange={e => setFilters({ ...filters, paymentMethod: e.target.value })}>
            <option value="">Todos</option>
            <option value="efectivo">efectivo</option>
            <option value="transferencia">transferencia</option>
            <option value="tarjeta">tarjeta</option>
          </select>
        </div>
        <button onClick={loadCuts}>Aplicar filtros</button>
      </section>

      <section>
        <h3>Estadísticas de hoy</h3>
        <p>Total ingresos: ${stats.totalIngresosDia}</p>
        <p>Número cortes: {stats.numeroCortesDia}</p>
        <ul>
          {stats.totalPorBarbero.map(s => (
            <li key={s.barberId}>{s.barberName}: ${s.total} ({s.cortes} cortes)</li>
          ))}
        </ul>
      </section>

      <section>
        <h3>Todos los cortes</h3>
        <ul>
          {cuts.map(c => (
            <li key={c._id}>
              {new Date(c.createdAt).toLocaleString()} - {c?.barberId?.name} - {c?.clientId?.firstName} {c?.clientId?.lastName} - ${c.price} - {c.paymentMethod}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

export default AdminDashboard;