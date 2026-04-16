import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function AdminLogin() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [email, setEmail] = useState('admin@test.com');
  const [password, setPassword] = useState('admin123');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await login(email, password);
      // Accept only admin role
      const roleName = user?.role_name || (user?.role === 1 ? 'Admin' : null);
      if (roleName !== 'Admin') {
        setError('Account is not an admin');
        return;
      }
      navigate('/admin/home');
    } catch (err) {
      setError(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-wrapper">
      <div className="card">
        <div className="card-header">
          <div>
            <div className="card-title">Admin Login</div>
            <div className="card-subtitle">Sign in with your admin account to manage the platform.</div>
          </div>
          <span className="pill">Admin Tool</span>
        </div>
        <form onSubmit={handleSubmit}>
          {error && (
            <div style={{ padding: '0.6rem', background: '#fee2e2', color: '#991b1b', borderRadius: 6, marginBottom: '0.75rem' }}>
              {error}
            </div>
          )}
          <div className="input-group">
            <label className="input-label" htmlFor="admin-email">Email</label>
            <input id="admin-email" className="input-control" placeholder="admin@classflow.edu" value={email} onChange={(e)=>setEmail(e.target.value)} />
          </div>
          <div className="input-group">
            <label className="input-label" htmlFor="admin-password">Password</label>
            <input id="admin-password" type="password" className="input-control" value={password} onChange={(e)=>setPassword(e.target.value)} />
          </div>
          <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: 8 }} disabled={loading}>
            {loading ? 'Signing in…' : 'Enter admin console'}
          </button>
        </form>
      </div>
    </div>
  );
}


