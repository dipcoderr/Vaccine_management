import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { Ticket, MapPin, Calendar, CheckCircle, XCircle } from 'lucide-react';

const MyBookings = () => {
  const { user } = useContext(AuthContext);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      const config = { headers: { Authorization: `Bearer ${user.token}` } };
      const { data } = await axios.get('http://localhost:5000/api/bookings/mybookings', config);
      setBookings(data);
    } catch (error) {
      console.error('Failed to fetch bookings', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async (id) => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) return;
    
    try {
      const config = { headers: { Authorization: `Bearer ${user.token}` } };
      await axios.put(`http://localhost:5000/api/bookings/${id}/cancel`, {}, config);
      fetchBookings(); // refresh
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to cancel booking');
    }
  };

  if (loading) return <div className="container py-12 text-center">Loading...</div>;

  return (
    <div className="container py-12">
      <h1 className="mb-8 flex items-center gap-3">
        <Ticket size={36} className="text-primary" /> My Vaccine Bookings
      </h1>

      {bookings.length === 0 ? (
        <div className="glass-panel text-center py-12">
          <p className="text-muted text-lg">You have no bookings yet.</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '24px' }}>
          {bookings.map(booking => (
            <div key={booking._id} className="glass-panel" style={{ position: 'relative' }}>
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-xl mb-1">{booking.slot?.vaccine?.name}</h3>
                  <div className={`badge ${booking.status === 'Confirmed' ? 'badge-success' : 'badge-danger'}`}>
                    {booking.status}
                  </div>
                </div>
                {booking.status === 'Confirmed' ? (
                  <CheckCircle size={32} className="text-success opacity-50" />
                ) : (
                  <XCircle size={32} className="text-danger opacity-50" />
                )}
              </div>

              <div className="mb-6 flex flex-col gap-2">
                <p className="flex items-center gap-2 text-muted">
                  <Calendar size={16} /> <span className="font-medium text-main">{booking.slot?.date}</span>
                </p>
                <p className="flex items-center gap-2 text-muted">
                  <MapPin size={16} /> 
                  <span>
                    {booking.slot?.hospital?.name}, <br/>
                    {booking.slot?.hospital?.city} - {booking.slot?.hospital?.pincode}
                  </span>
                </p>
                <p className="text-muted mt-2">
                  Amount Paid: <span className="text-success font-medium">₹{booking.pricePaid}</span>
                </p>
              </div>

              {booking.status === 'Confirmed' && (
                <button 
                  className="btn btn-secondary w-full" 
                  style={{ width: '100%' }}
                  onClick={() => handleCancel(booking._id)}
                >
                  Cancel Booking
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyBookings;
