import React from 'react';
import { ChevronDown, User, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import './TopBar.css';

export default function TopBar() {
  const { user, logout } = useAuth();

  return (
    <div className="top-bar-container">
      <div className="top-bar-title">
        <h1 className="system-title">REGISTRO DE TRASLADOS <span>POR ESTADO Y MUNICIPIO</span></h1>
      </div>

      <div className="top-bar-actions">
        {/* User Profile Pill */}
        <div className="user-pill-container" title="Perfil de Usuario">
          <div className="user-avatar">
            <User size={20} color="var(--primary)" />
          </div>
          <div className="user-info">
            <span className="user-name">{user?.nombre} {user?.apellidos}</span>
            <span className="user-role">{user?.rol}</span>
          </div>
          <ChevronDown size={16} className="user-chevron" />
          
          <button 
            onClick={logout} 
            title="Cerrar Sesión"
            style={{ background: 'transparent', border: 'none', marginLeft: '0.5rem', cursor: 'pointer', color: 'var(--on-surface-variant)', display: 'flex', alignItems: 'center' }}
            onMouseOver={(e) => e.currentTarget.style.color = '#dc2626'}
            onMouseOut={(e) => e.currentTarget.style.color = 'var(--on-surface-variant)'}
          >
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
