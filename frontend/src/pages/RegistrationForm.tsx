import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Heart, Wind, Eye, Droplet, Activity } from 'lucide-react';

import { useAuth } from '../context/AuthContext';

const ORGANOS = [
  { name: 'Hígado', icon: <Activity size={16} /> },
  { name: 'Corazón', icon: <Heart size={16} /> },
  { name: 'Riñón', icon: <Droplet size={16} /> },
  { name: 'Pulmón', icon: <Wind size={16} /> },
  { name: 'Córneas', icon: <Eye size={16} /> }
];

export default function RegistrationForm() {
  const navigate = useNavigate();
  const { token } = useAuth();
  const [formData, setFormData] = useState({
    servidor_nombre: '', servidor_apellidos: '',
    origen_estado: '', origen_municipio: '', origen_hospital: '', origen_pacientes: 1, origen_organo: 'Riñón',
    destino_estado: '', destino_municipio: '', destino_hospital: ''
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const setOrgano = (organo: string) => {
    setFormData({ ...formData, origen_organo: organo });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('http://localhost:3000/api/traslados', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });
      if (res.ok) {
        navigate('/registros');
      } else {
        alert('Error al registrar');
      }
    } catch (err) {
      console.error(err);
      alert('Error de conexión con el backend.');
    }
  };

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto' }}>
      <h1 style={{ marginBottom: '2rem' }}>Registro de Traslado</h1>
      
      <form onSubmit={handleSubmit}>
        <div className="card" style={{ marginBottom: '2rem' }}>
          <h3 style={{ marginBottom: '1.5rem', color: 'var(--primary)' }}>1. Datos de la CSACE</h3>
          <div className="row">
            <div className="col">
              <label className="label-text">Nombre(s) del Servidor</label>
              <input required type="text" name="servidor_nombre" value={formData.servidor_nombre} onChange={handleChange} className="input-field" placeholder="Ej. Juan" />
            </div>
            <div className="col">
              <label className="label-text">Apellidos</label>
              <input required type="text" name="servidor_apellidos" value={formData.servidor_apellidos} onChange={handleChange} className="input-field" placeholder="Ej. Pérez" />
            </div>
          </div>
        </div>

        <div className="card" style={{ marginBottom: '2rem' }}>
          <h3 style={{ marginBottom: '1.5rem', color: 'var(--primary)' }}>2. Origen del Servicio</h3>
          <div className="row">
             <div className="col">
               <label className="label-text">2.1 Estado</label>
               <input required type="text" name="origen_estado" value={formData.origen_estado} onChange={handleChange} className="input-field" />
             </div>
             <div className="col">
               <label className="label-text">2.2 Municipio</label>
               <input required type="text" name="origen_municipio" value={formData.origen_municipio} onChange={handleChange} className="input-field" />
             </div>
          </div>
          <div className="row">
             <div className="col">
               <label className="label-text">2.3 Hospital o Dependencia</label>
               <input required type="text" name="origen_hospital" value={formData.origen_hospital} onChange={handleChange} className="input-field" />
             </div>
             <div className="col">
               <label className="label-text">2.4 Total de Pacientes</label>
               <input required type="number" min="1" name="origen_pacientes" value={formData.origen_pacientes} onChange={handleChange} className="input-field" />
             </div>
          </div>
          
          <div style={{ marginTop: '1rem' }}>
            <label className="label-text">2.5 Tipo de Órgano</label>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              {ORGANOS.map(org => (
                <button 
                  type="button" 
                  key={org.name}
                  onClick={() => setOrgano(org.name)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.4rem',
                    padding: '0.5rem 1rem',
                    borderRadius: '2rem',
                    border: '1px solid var(--outline-variant)',
                    background: formData.origen_organo === org.name ? 'var(--primary)' : 'var(--surface)',
                    color: formData.origen_organo === org.name ? 'var(--on-primary)' : 'var(--on-surface)',
                    cursor: 'pointer',
                    fontFamily: 'var(--font-body)',
                    fontWeight: 500,
                    transition: 'all 0.2s'
                  }}
                >
                  {org.icon}
                  {org.name}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="card" style={{ marginBottom: '2rem' }}>
          <h3 style={{ marginBottom: '1.5rem', color: 'var(--primary)' }}>3. Destino del Servicio</h3>
          <div className="row">
             <div className="col">
               <label className="label-text">3.1 Estado</label>
               <input required type="text" name="destino_estado" value={formData.destino_estado} onChange={handleChange} className="input-field" />
             </div>
             <div className="col">
               <label className="label-text">3.2 Municipio</label>
               <input required type="text" name="destino_municipio" value={formData.destino_municipio} onChange={handleChange} className="input-field" />
             </div>
          </div>
          <div className="row">
             <div className="col">
               <label className="label-text">3.3 Hospital o Dependencia</label>
               <input required type="text" name="destino_hospital" value={formData.destino_hospital} onChange={handleChange} className="input-field" />
             </div>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button type="submit" className="button-primary">Registrar Traslado</button>
        </div>
      </form>
    </div>
  );
}
