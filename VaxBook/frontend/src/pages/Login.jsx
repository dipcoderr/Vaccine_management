import React, { useContext, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldAlert, UserCheck, Stethoscope } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import axios from 'axios';

const Login = () => {
  const { login, user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      navigate(user.role === 'admin' ? '/admin' : '/');
    }
  }, [user, navigate]);

  const handleLogin = async (email, password) => {
    try {
      setLoading(true);
      setError('');
      await login(email, password);
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container flex justify-center items-center" style={{ minHeight: '80vh' }}>
      <div className="glass-panel animate-fade-in" style={{ maxWidth: '400px', width: '100%', textAlign: 'center' }}>
        <ShieldAlert size={48} className="text-primary mx-auto mb-4" />
        <h2 className="mb-6">Welcome to VaxBook</h2>
        {error && <div className="badge badge-danger mb-4" style={{ display: 'block', padding: '10px' }}>{error}</div>}
        
        <p className="text-muted mb-6">For demo purposes, use these quick logins:</p>
        
        <div className="flex flex-col gap-4">
          <button 
            className="btn btn-primary" 
            onClick={() => handleLogin('citizen@example.com', 'password123')}
            disabled={loading}
          >
            <UserCheck size={20} /> Login as Citizen
          </button>
          <button 
            className="btn btn-secondary" 
            onClick={() => handleLogin('admin@hospital.com', 'password123')}
            disabled={loading}
          >
            <Stethoscope size={20} /> Login as Hospital Admin
          </button>
        </div>
      </div>
    </div>
  );
};

export default Login;
