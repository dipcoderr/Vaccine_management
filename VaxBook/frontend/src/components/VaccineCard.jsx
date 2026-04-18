import React, { useContext, useState } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Calendar, MapPin, IndianRupee, Syringe, Clock } from 'lucide-react';
import axios from 'axios';

const VaccineCard = ({ slot, isAlternative, onBooked }) => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const available = slot.capacity - slot.booked;
  const isOutOfStock = available <= 0;

  const handleBook = async () => {
    if (!user) {
      navigate('/login');
      return;
    }
    
    if (user.role !== 'citizen') {
      setError('Only citizens can book slots');
      return;
    }

    try {
      setLoading(true);
      setError('');
      const config = { headers: { Authorization: `Bearer ${user.token}` } };
      await axios.post('http://localhost:5000/api/bookings', { slotId: slot._id }, config);
      setSuccess('Slot booked successfully!');
      if (onBooked) onBooked();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to book slot');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`glass-panel animate-fade-in ${isAlternative ? 'border-warning' : ''}`} style={{ position: 'relative', overflow: 'hidden' }}>
      {isAlternative && (
        <div className="badge badge-warning" style={{ position: 'absolute', top: '16px', right: '16px' }}>
          Alternative Available
        </div>
      )}
      
      <div className="flex items-center gap-4 mb-4">
        <div style={{ background: 'var(--bg-surface-elevated)', padding: '12px', borderRadius: '12px' }}>
          <Syringe className="text-primary" size={32} />
        </div>
        <div>
          <h3 style={{ fontSize: '1.25rem' }}>{slot.vaccine.name}</h3>
          <p className="text-muted flex items-center gap-1" style={{ fontSize: '0.875rem' }}>
            <MapPin size={14} /> {slot.hospital.name}, {slot.hospital.city} - {slot.hospital.pincode}
          </p>
        </div>
      </div>

      <div className="flex justify-between items-center mb-6" style={{ background: 'var(--bg-color)', padding: '12px', borderRadius: '8px' }}>
        <div className="flex flex-col">
          <span className="text-muted" style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Date</span>
          <span className="font-medium flex items-center gap-1"><Calendar size={14} className="text-primary" /> {slot.date}</span>
        </div>
        <div className="flex flex-col">
          <span className="text-muted" style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Price</span>
          <span className="font-medium flex items-center gap-1"><IndianRupee size={14} className="text-success" /> {slot.price}</span>
        </div>
        <div className="flex flex-col">
          <span className="text-muted" style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Availability</span>
          <span className={`font-medium flex items-center gap-1 ${isOutOfStock ? 'text-danger' : 'text-primary'}`}>
            <Clock size={14} /> {isOutOfStock ? 'Full' : `${available} slots`}
          </span>
        </div>
      </div>

      {error && <div className="badge badge-danger mb-4" style={{ display: 'block', padding: '8px' }}>{error}</div>}
      {success && <div className="badge badge-success mb-4" style={{ display: 'block', padding: '8px' }}>{success}</div>}

      <button 
        className={`btn w-full ${isOutOfStock ? 'btn-secondary' : 'btn-primary'}`} 
        style={{ width: '100%', opacity: isOutOfStock ? 0.5 : 1, cursor: isOutOfStock ? 'not-allowed' : 'pointer' }}
        disabled={isOutOfStock || loading || success}
        onClick={handleBook}
      >
        {loading ? 'Booking...' : success ? 'Booked!' : isOutOfStock ? 'Fully Booked' : 'Book Slot'}
      </button>
    </div>
  );
};

export default VaccineCard;
