import React from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { LayoutDashboard, FileText, PlusCircle, Users } from 'lucide-react';
import TopBar from './TopBar';
import { useAuth } from '../context/AuthContext';

export default function Layout() {
  const { user } = useAuth();
  const isAdmin = user?.rol === 'Super Admin' || user?.rol === 'Administrador';

  return (
    <div>
      <aside className="sidebar">
        <div style={{ padding: '0 0.75rem', marginBottom: '2rem' }}>
          <h2 style={{ color: 'var(--primary)', margin: 0, fontSize: '1.25rem' }}>CSACE</h2>
          <p style={{ margin: 0, color: 'var(--secondary)', fontSize: '0.875rem' }}>Traslado de Órganos</p>
        </div>
        
        <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <NavLink to="/" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} end>
            <LayoutDashboard size={20} />
            Dashboard
          </NavLink>
          <NavLink to="/registros" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            <FileText size={20} />
            Registros
          </NavLink>
          <NavLink to="/nuevo" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            <PlusCircle size={20} />
            Nuevo Traslado
          </NavLink>
          
          {isAdmin && (
            <NavLink to="/usuarios" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} style={{ marginTop: '1rem', borderTop: '1px solid var(--surface-container-high)', paddingTop: '1.5rem' }}>
              <Users size={20} />
              Personal CSACE
            </NavLink>
          )}
        </nav>
      </aside>

      
      <main className="main-content">
        <TopBar />
        <Outlet />
      </main>
    </div>
  );
}
