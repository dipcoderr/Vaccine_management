import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { Stethoscope, CalendarPlus, Users } from 'lucide-react';

const AdminDashboard = () => {
  const { user } = useContext(AuthContext);
  const [slots, setSlots] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [vaccines, setVaccines] = useState([]);
  const [hospitals, setHospitals] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filter state
  const [selectedHospital, setSelectedHospital] = useState('');

  // New Slot Form State
  const [vaccineId, setVaccineId] = useState('');
  const [date, setDate] = useState('');
  const [price, setPrice] = useState('');
  const [capacity, setCapacity] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchData();
    fetchVaccines();
  }, []);

  const fetchData = async () => {
    try {
      const config = { headers: { Authorization: `Bearer ${user.token}` } };
      const [slotsRes, bookingsRes, hospitalsRes] = await Promise.all([
        axios.get('http://localhost:5000/api/slots/admin', config),
        axios.get('http://localhost:5000/api/bookings/admin', config),
        axios.get('http://localhost:5000/api/hospitals')
      ]);
      setSlots(slotsRes.data);
      setBookings(bookingsRes.data);
      setHospitals(hospitalsRes.data);
      
      // Default select the hospital the admin was assigned to
      if (hospitalsRes.data.length > 0) {
        setSelectedHospital(user.hospital || hospitalsRes.data[0]._id);
      }
    } catch (error) {
      console.error('Failed to fetch admin data', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchVaccines = async () => {
    try {
      const { data } = await axios.get('http://localhost:5000/api/vaccines');
      setVaccines(data);
      if (data.length > 0) setVaccineId(data[0]._id);
    } catch (error) {
      console.error('Failed to fetch vaccines', error);
    }
  };

  const handleCreateSlot = async (e) => {
    e.preventDefault();
    try {
      const config = { headers: { Authorization: `Bearer ${user.token}` } };
      await axios.post('http://localhost:5000/api/slots', {
        hospitalId: selectedHospital, vaccineId, date, price: Number(price), capacity: Number(capacity)
      }, config);
      setMessage('Slot created successfully!');
      fetchData(); // refresh slots
      setPrice('');
      setCapacity('');
    } catch (error) {
      setMessage(error.response?.data?.message || 'Failed to create slot');
    }
    setTimeout(() => setMessage(''), 3000);
  };

  if (loading) return <div className="container py-12 text-center">Loading...</div>;

  const filteredSlots = selectedHospital ? slots.filter(s => s.hospital?._id === selectedHospital) : slots;
  const filteredBookings = selectedHospital ? bookings.filter(b => b.slot?.hospital?._id === selectedHospital) : bookings;

  return (
    <div className="container py-12">
      <div className="flex items-center gap-4 mb-8">
        <Stethoscope size={40} className="text-primary" />
        <div>
          <h1 className="mb-1">Hospital Admin Dashboard</h1>
          <p className="text-muted">Manage your daily capacities, vaccine pricing, and view bookings.</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '32px' }}>
        {/* Create Slot Form */}
        <div className="glass-panel" style={{ alignSelf: 'start' }}>
          <h2 className="flex items-center gap-2 mb-6"><CalendarPlus size={24} className="text-secondary" /> Add Daily Capacity</h2>
          {message && <div className={`badge mb-4 ${message.includes('success') ? 'badge-success' : 'badge-danger'}`} style={{ display: 'block', padding: '10px' }}>{message}</div>}
          <form onSubmit={handleCreateSlot} className="flex flex-col gap-4">
            <div>
              <label className="text-muted mb-2 block" style={{ fontSize: '0.875rem' }}>Hospital</label>
              <select value={selectedHospital} onChange={e => setSelectedHospital(e.target.value)} required style={{ width: '100%' }}>
                <option value="" disabled style={{ background: 'var(--bg-surface)' }}>Select Hospital</option>
                {hospitals.map(h => <option key={h._id} value={h._id} style={{ background: 'var(--bg-surface)' }}>{h.name}</option>)}
              </select>
            </div>
            <div>
              <label className="text-muted mb-2 block" style={{ fontSize: '0.875rem' }}>Vaccine</label>
              <select value={vaccineId} onChange={e => setVaccineId(e.target.value)} required style={{ width: '100%' }}>
                {vaccines.map(v => <option key={v._id} value={v._id} style={{ background: 'var(--bg-surface)' }}>{v.name}</option>)}
              </select>
            </div>
            <div>
              <label className="text-muted mb-2 block" style={{ fontSize: '0.875rem' }}>Date</label>
              <input type="date" value={date} onChange={e => setDate(e.target.value)} required style={{ width: '100%', colorScheme: 'dark' }} />
            </div>
            <div>
              <label className="text-muted mb-2 block" style={{ fontSize: '0.875rem' }}>Price (INR)</label>
              <input type="number" value={price} onChange={e => setPrice(e.target.value)} placeholder="e.g. 780" required min="0" style={{ width: '100%' }} />
            </div>
            <div>
              <label className="text-muted mb-2 block" style={{ fontSize: '0.875rem' }}>Daily Capacity</label>
              <input type="number" value={capacity} onChange={e => setCapacity(e.target.value)} placeholder="e.g. 100" required min="1" style={{ width: '100%' }} />
            </div>
            <button type="submit" className="btn btn-primary mt-2">Create Slot</button>
          </form>
        </div>

        <div>
          {/* Active Slots Table */}
          <div className="glass-panel mb-8">
            <h2 className="mb-6">Managed Slots Overview</h2>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', textAlign: 'left', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--glass-border)' }}>
                    <th className="py-3 text-muted">Date</th>
                    <th className="py-3 text-muted">Hospital</th>
                    <th className="py-3 text-muted">Vaccine</th>
                    <th className="py-3 text-muted">Price</th>
                    <th className="py-3 text-muted">Capacity</th>
                    <th className="py-3 text-muted">Booked</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredSlots.length === 0 ? (
                    <tr><td colSpan="6" className="py-4 text-center text-muted">No slots defined yet.</td></tr>
                  ) : (
                    filteredSlots.map(slot => (
                      <tr key={slot._id} style={{ borderBottom: '1px solid var(--glass-border)' }}>
                        <td className="py-3">{slot.date}</td>
                        <td className="py-3 text-muted">{slot.hospital?.name}</td>
                        <td className="py-3 font-medium">{slot.vaccine?.name}</td>
                        <td className="py-3 text-success">₹{slot.price}</td>
                        <td className="py-3">{slot.capacity}</td>
                        <td className="py-3">
                          <span className={slot.booked >= slot.capacity ? 'text-danger font-bold' : ''}>
                            {slot.booked}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Recent Bookings */}
          <div className="glass-panel">
            <h2 className="mb-6 flex items-center gap-2"><Users size={24} className="text-primary" /> Recent Bookings</h2>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', textAlign: 'left', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--glass-border)' }}>
                    <th className="py-3 text-muted">Citizen</th>
                    <th className="py-3 text-muted">Hospital</th>
                    <th className="py-3 text-muted">Vaccine</th>
                    <th className="py-3 text-muted">Date</th>
                    <th className="py-3 text-muted">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredBookings.length === 0 ? (
                    <tr><td colSpan="5" className="py-4 text-center text-muted">No bookings yet.</td></tr>
                  ) : (
                    filteredBookings.slice(0, 10).map(b => (
                      <tr key={b._id} style={{ borderBottom: '1px solid var(--glass-border)' }}>
                        <td className="py-3">{b.user?.name} <br/><span className="text-muted" style={{ fontSize: '0.8rem' }}>{b.user?.email}</span></td>
                        <td className="py-3 text-muted">{b.slot?.hospital?.name}</td>
                        <td className="py-3">{b.slot?.vaccine?.name}</td>
                        <td className="py-3">{b.slot?.date}</td>
                        <td className="py-3">
                          <span className={`badge ${b.status === 'Confirmed' ? 'badge-success' : 'badge-danger'}`}>
                            {b.status}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
