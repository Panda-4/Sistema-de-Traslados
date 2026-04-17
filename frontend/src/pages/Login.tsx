import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Shield } from 'lucide-react';

export default function Login() {
  const [correo, setCorreo] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login } = useAuth();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    try {
      const res = await fetch('http://localhost:3000/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ correo, password })
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.message || 'Error de autenticación');
        return;
      }
      
      login(data.user, data.token);
    } catch (err) {
      setError('No se pudo conectar con el servidor.');
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'var(--surface)' }}>
      <div className="card" style={{ maxWidth: '400px', width: '100%', margin: '1rem', padding: '3rem 2rem', textAlign: 'center', boxShadow: '0 20px 40px rgba(0,0,0,0.05)' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'var(--surface-container-high)', width: '60px', height: '60px', borderRadius: '50%', marginBottom: '1.5rem', color: 'var(--primary)' }}>
          <Shield size={30} />
        </div>
        <h2 style={{ color: 'var(--primary)', marginBottom: '0.5rem', fontSize: '1.5rem' }}>CSACE</h2>
        <p style={{ color: 'var(--on-surface-variant)', fontSize: '0.875rem', marginBottom: '2rem' }}>Ingreso Seguro • Registro de Traslados</p>
        
        {error && (
          <div style={{ backgroundColor: '#fee2e2', color: '#991b1b', padding: '0.75rem', borderRadius: '0.5rem', marginBottom: '1.5rem', fontSize: '0.875rem', border: '1px solid #f87171' }}>
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} style={{ textAlign: 'left' }}>
          <div style={{ marginBottom: '1.5rem' }}>
            <label className="label-text">Correo Electrónico Oficial</label>
            <input 
              type="email" 
              className="input-field" 
              value={correo}
              onChange={(e) => setCorreo(e.target.value)}
              placeholder="usuario@csace.gob.mx"
              required
            />
          </div>
          <div style={{ marginBottom: '2.5rem' }}>
            <label className="label-text">Contraseña</label>
            <input 
              type="password" 
              className="input-field" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
          </div>
          <button type="submit" className="button-primary" style={{ width: '100%', justifyContent: 'center', padding: '1rem' }}>
            Acceder al Sistema
          </button>
        </form>
        
        <p style={{ marginTop: '2rem', fontSize: '0.75rem', color: 'var(--on-surface-variant)' }}>
          Sistema de uso exclusivo para personal autorizado de la Oficialía Mayor del Estado de México.
        </p>
      </div>
    </div>
  );
}
