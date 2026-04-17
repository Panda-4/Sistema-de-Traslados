import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { UserPlus, UserCog, UserCheck, ShieldAlert } from 'lucide-react';

export default function UserManagement() {
  const { token, user: currentUser } = useAuth();
  const [users, setUsers] = useState<any[]>([]);
  const [formData, setFormData] = useState({ nombre: '', apellidos: '', correo: '', password: '', rol: 'Operador' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fetchUsers = async () => {
    try {
      const res = await fetch('http://localhost:3000/api/usuarios', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) setUsers(data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (token) fetchUsers();
  }, [token]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      const res = await fetch('http://localhost:3000/api/usuarios', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify(formData)
      });
      const data = await res.json();
      
      if (res.ok) {
        setSuccess('Usuario creado correctamente');
        setFormData({ nombre: '', apellidos: '', correo: '', password: '', rol: 'Operador' });
        fetchUsers();
      } else {
        setError(data.error || 'Error al crear usuario');
      }
    } catch (err) {
      setError('Problema de conexión con el servidor.');
    }
  };

  // Solo Super Admin o Administrador
  if (currentUser?.rol === 'Operador') {
    return (
      <div style={{ textAlign: 'center', padding: '4rem' }}>
        <ShieldAlert size={48} color="#dcc0bf" style={{ margin: '0 auto 1rem' }} />
        <h2 style={{ color: 'var(--primary)' }}>Acceso Denegado</h2>
        <p style={{ color: 'var(--on-surface-variant)' }}>No cuentas con los permisos administrativos para ver esta sección.</p>
      </div>
    );
  }

  return (
    <div>
      <h1 style={{ color: 'var(--primary)', marginBottom: '2rem' }}>Gestión de Personal Autorizado</h1>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '2rem' }}>
        
        {/* Formulario de Creación */}
        <div className="card" style={{ alignSelf: 'start' }}>
          <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--primary)', marginBottom: '1.5rem' }}>
            <UserPlus size={20} /> Registrar Nuevo Usuario
          </h3>

          {error && <p style={{ color: '#991b1b', background: '#fee2e2', padding: '0.5rem', borderRadius: '0.25rem', fontSize: '0.85rem' }}>{error}</p>}
          {success && <p style={{ color: '#166534', background: '#dcfce3', padding: '0.5rem', borderRadius: '0.25rem', fontSize: '0.85rem' }}>{success}</p>}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div>
              <label className="label-text">Nombre(s)</label>
              <input required type="text" name="nombre" value={formData.nombre} onChange={handleChange} className="input-field" placeholder="Ej. Ana María" />
            </div>
            <div>
              <label className="label-text">Apellidos</label>
              <input required type="text" name="apellidos" value={formData.apellidos} onChange={handleChange} className="input-field" placeholder="Ej. Lomas" />
            </div>
            <div>
              <label className="label-text">Correo Electrónico Oficial</label>
              <input required type="email" name="correo" value={formData.correo} onChange={handleChange} className="input-field" placeholder="ana@csace.gob.mx" />
            </div>
            <div>
              <label className="label-text">Contraseña Provisional</label>
              <input required type="password" name="password" value={formData.password} onChange={handleChange} className="input-field" placeholder="Min. 6 caracteres" />
            </div>
            <div>
              <label className="label-text">Rol de Permisos</label>
              <select name="rol" value={formData.rol} onChange={handleChange} className="input-field">
                <option value="Operador">Operador (Solo Registra/Ve)</option>
                <option value="Administrador">Administrador (Puede crear usuarios)</option>
                <option value="Super Admin">Super Admin (Control Total)</option>
              </select>
            </div>
            
            <button type="submit" className="button-primary" style={{ marginTop: '0.5rem' }}>Dar de Alta Usuario</button>
          </form>
        </div>

        {/* Tabla de Usuarios Activos */}
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--surface-container)' }}>
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--primary)', margin: 0 }}>
              <UserCog size={20} /> Personal del Sistema
            </h3>
          </div>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead style={{ backgroundColor: 'var(--surface-container-low)', color: 'var(--on-surface-variant)' }}>
              <tr>
                <th style={{ padding: '1rem', fontWeight: 600 }}>Usuario</th>
                <th style={{ padding: '1rem', fontWeight: 600 }}>Correo</th>
                <th style={{ padding: '1rem', fontWeight: 600 }}>Rol</th>
                <th style={{ padding: '1rem', fontWeight: 600 }}>Estado</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} style={{ borderBottom: '1px solid var(--surface-container)' }}>
                  <td style={{ padding: '1rem', fontWeight: 500, color: 'var(--on-surface)' }}>{u.nombre} {u.apellidos}</td>
                  <td style={{ padding: '1rem', color: 'var(--on-surface-variant)' }}>{u.correo}</td>
                  <td style={{ padding: '1rem' }}>
                    <span style={{ 
                      fontSize: '0.75rem', padding: '0.2rem 0.6rem', borderRadius: '1rem', 
                      background: u.rol === 'Super Admin' ? '#410007' : u.rol === 'Administrador' ? '#dcc0bf' : 'var(--surface-container-high)',
                      color: u.rol === 'Super Admin' ? '#fff' : 'var(--on-surface)' 
                    }}>
                      {u.rol}
                    </span>
                  </td>
                  <td style={{ padding: '1rem' }}>
                    {u.activo ? 
                      <span style={{ color: '#16a34a', display: 'flex', gap: '0.25rem', alignItems: 'center' }}><UserCheck size={16} /> Activo</span>
                    : <span style={{ color: '#dc2626' }}>Inactivo</span>
                    }
                  </td>
                </tr>
              ))}
              {users.length === 0 && (
                <tr>
                  <td colSpan={4} style={{ padding: '2rem', textAlign: 'center', color: 'var(--on-surface-variant)' }}>No hay usuarios.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        
      </div>
    </div>
  );
}
