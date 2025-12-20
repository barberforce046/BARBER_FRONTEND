import { useEffect, useState } from 'react';
import { apiGet, apiPost } from '../api';

function BarberDashboard() {
  const [clients, setClients] = useState([]);
  const [searchName, setSearchName] = useState('');
  const [selectedClientId, setSelectedClientId] = useState('');
  const [newClient, setNewClient] = useState({ firstName: '', lastName: '' });

  const [cutForm, setCutForm] = useState({ price: '', paymentMethod: 'efectivo', observations: '' });
  const [todayCuts, setTodayCuts] = useState([]);
  const [date, setDate] = useState('');
  const [filteredCuts, setFilteredCuts] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    loadToday();
  }, []);

  async function loadToday() {
    try {
      const cuts = await apiGet('/barber/cuts/today');
      setTodayCuts(cuts);
    } catch (e) {
      setError('No se pudo cargar cortes de hoy');
    }
  }

  async function searchClients() {
    try {
      const result = await apiGet(`/barber/client?name=${encodeURIComponent(searchName)}`);
      setClients(result);
    } catch (e) {
      setError('No se pudo buscar clientes');
    }
  }

  async function createClient() {
    try {
      const client = await apiPost('/barber/client', newClient);
      setSelectedClientId(client._id);
      setClients([client, ...clients]);
    } catch (e) {
      setError('No se pudo crear cliente');
    }
  }

  async function createCut() {
    try {
      const payload = { ...cutForm, clientId: selectedClientId };
      await apiPost('/barber/cuts', payload);
      setCutForm({ price: '', paymentMethod: 'efectivo', observations: '' });
      loadToday();
    } catch (e) {
      setError('No se pudo registrar corte');
    }
  }

  async function filterByDate() {
    try {
      const cuts = await apiGet(`/barber/cuts?date=${encodeURIComponent(date)}`);
      setFilteredCuts(cuts);
    } catch (e) {
      setError('No se pudo filtrar por fecha');
    }
  }

  function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    window.location.href = '/login';
  }

  return (
    <div style={{ maxWidth: 900, margin: '20px auto' }}>
      <h2>Panel del Barbero</h2>
      <button onClick={logout}>Salir</button>
      {error && <p style={{ color: 'red' }}>{error}</p>}

      <section>
        <h3>Seleccionar cliente</h3>
        <input placeholder="Buscar nombre" value={searchName} onChange={e => setSearchName(e.target.value)} />
        <button onClick={searchClients}>Buscar</button>
        <ul>
          {clients.map(c => (
            <li key={c._id}>
              <label>
                <input type="radio" name="client" value={c._id} onChange={() => setSelectedClientId(c._id)} />
                {c.firstName} {c.lastName}
              </label>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h3>Crear nuevo cliente</h3>
        <input placeholder="Nombre" value={newClient.firstName} onChange={e => setNewClient({ ...newClient, firstName: e.target.value })} />
        <input placeholder="Apellido" value={newClient.lastName} onChange={e => setNewClient({ ...newClient, lastName: e.target.value })} />
        <button onClick={createClient}>Crear</button>
      </section>

      <section>
        <h3>Registrar corte</h3>
        <div>
          <label>Precio</label>
          <input type="number" value={cutForm.price} onChange={e => setCutForm({ ...cutForm, price: e.target.value })} />
        </div>
        <div>
          <label>Método de pago</label>
          <select value={cutForm.paymentMethod} onChange={e => setCutForm({ ...cutForm, paymentMethod: e.target.value })}>
            <option value="efectivo">efectivo</option>
            <option value="transferencia">transferencia</option>
            <option value="tarjeta">tarjeta</option>
          </select>
        </div>
        <div>
          <label>Observaciones</label>
          <input value={cutForm.observations} onChange={e => setCutForm({ ...cutForm, observations: e.target.value })} />
        </div>
        <button disabled={!selectedClientId || !cutForm.price} onClick={createCut}>Registrar</button>
      </section>

      <section>
        <h3>Cortes de hoy</h3>
        <ul>
          {todayCuts.map((cut) => (
            <li key={cut._id}>
              {cut?.clientId?.firstName} {cut?.clientId?.lastName} - ${cut.price} - {cut.paymentMethod}
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h3>Filtrar por fecha</h3>
        <input type="date" value={date} onChange={e => setDate(e.target.value)} />
        <button onClick={filterByDate}>Filtrar</button>
        <ul>
          {filteredCuts.map((cut) => (
            <li key={cut._id}>
              {new Date(cut.createdAt).toLocaleString()} - ${cut.price}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

export default BarberDashboard;