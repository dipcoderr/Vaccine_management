import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Shield, User as UserIcon, LogOut } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <div className="container flex justify-between items-center">
        <Link to="/" className="flex items-center gap-2" style={{ fontSize: '1.25rem', fontWeight: 'bold' }}>
          <Shield className="text-primary" size={28} />
          <span>Vax<span style={{ color: 'var(--primary)' }}>Book</span></span>
        </Link>
        <div className="flex items-center gap-4">
          {user ? (
            <>
              <span className="badge badge-success">{user.role}</span>
              {user.role === 'admin' && (
                <Link to="/admin" className="btn btn-secondary" style={{ padding: '6px 12px', fontSize: '0.9rem' }}>Dashboard</Link>
              )}
              {user.role === 'citizen' && (
                <Link to="/my-bookings" className="btn btn-secondary" style={{ padding: '6px 12px', fontSize: '0.9rem' }}>My Bookings</Link>
              )}
              <button onClick={handleLogout} className="btn btn-danger" style={{ padding: '6px 12px', fontSize: '0.9rem' }}>
                <LogOut size={16} /> Logout
              </button>
            </>
          ) : (
            <Link to="/login" className="btn btn-primary">
              <UserIcon size={18} /> Login
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
