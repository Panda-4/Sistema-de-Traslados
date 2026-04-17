import React, { useEffect, useState } from 'react';
import { exportElementToPDF } from '../utils/pdfExport';
import { Download, PlaneTakeoff, MapPin, Navigation, Users, User, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function RecordsList() {
  const [records, setRecords] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const { token } = useAuth();

  useEffect(() => {
    if (!token) return;
    
    fetch('http://localhost:3000/api/traslados', {
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => {
        setRecords(data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, [token]);

  const handleDownloadPDF = async (record: any) => {
    const el = document.createElement('div');
    el.id = 'temp-pdf-container';
    el.style.width = '800px';
    el.style.padding = '40px';
    el.style.background = '#ffffff';
    el.style.fontFamily = 'Inter, sans-serif';
    el.style.position = 'absolute';
    el.style.left = '-9999px';
    
    el.innerHTML = `
      <h1 style="color: #410007; margin-bottom: 20px;">Reporte Oficial de Traslado #${record.id}</h1>
      <hr style="border: 1px solid #dcc0bf; margin-bottom: 30px;" />
      <h3 style="color: #755b10;">1. Personal a Cargo</h3>
      <p><b>Nombre:</b> ${record.servidor_nombre} ${record.servidor_apellidos}</p>
      <h3 style="color: #755b10; margin-top: 20px;">2. Origen</h3>
      <p><b>Estado/Municipio:</b> ${record.origen_estado}, ${record.origen_municipio}</p>
      <p><b>Hospital:</b> ${record.origen_hospital}</p>
      <p><b>Órgano:</b> ${record.origen_organo} (${record.origen_pacientes} paciente/s)</p>
      <h3 style="color: #755b10; margin-top: 20px;">3. Destino</h3>
      <p><b>Estado/Municipio:</b> ${record.destino_estado}, ${record.destino_municipio}</p>
      <p><b>Hospital:</b> ${record.destino_hospital}</p>
      <p style="margin-top: 50px; font-size: 12px; color: #564241;">Generado el: ${new Date().toLocaleString()}</p>
    `;
    document.body.appendChild(el);
    await exportElementToPDF('temp-pdf-container', `Traslado_Oficial_${record.id}`);
    document.body.removeChild(el);
  };

  if (loading) return <p style={{ padding: '2rem' }}>Cargando registros...</p>;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1 style={{ color: 'var(--primary)' }}>Historial de Traslados</h1>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        {records.length === 0 && (
          <p style={{ textAlign: 'center', color: 'var(--on-surface-variant)' }}>No hay traslados registrados.</p>
        )}
        
        {records.map((r) => {
          const dateObj = new Date(r.creado_en);
          return (
            <div key={r.id} className="card" style={{ padding: '1.5rem', background: 'var(--surface-container-lowest)', border: '1px solid var(--surface-container)', borderRadius: '1rem' }}>
              
              {/* Card Header */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
                <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                  <div style={{ background: 'var(--surface-container-low)', padding: '0.75rem', borderRadius: '0.75rem', color: 'var(--primary)' }}>
                    <PlaneTakeoff size={24} />
                  </div>
                  <div>
                    <h3 style={{ margin: 0, fontSize: '1.1rem', color: 'var(--on-surface)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      Traslado de Órgano: {r.origen_organo} 
                      <span style={{ fontSize: '0.85rem', color: 'var(--on-surface-variant)', fontWeight: 'normal' }}>
                         • #{r.id}
                      </span>
                    </h3>
                    <p style={{ margin: '0.25rem 0 0 0', color: 'var(--on-surface-variant)', fontSize: '0.875rem' }}>
                      Registrado el {dateObj.toLocaleDateString()} a las {dateObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                    
                    {/* Tags (Origen -> Destino) */}
                    <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.75rem', alignItems: 'center' }}>
                      <span style={{ background: 'var(--surface-container)', padding: '0.25rem 0.75rem', borderRadius: '1rem', fontSize: '0.75rem', color: 'var(--on-surface)' }}>
                        {r.origen_estado}
                      </span>
                      <ArrowRight size={14} color="var(--on-surface-variant)" />
                      <span style={{ background: 'var(--surface-container)', padding: '0.25rem 0.75rem', borderRadius: '1rem', fontSize: '0.75rem', color: 'var(--on-surface)' }}>
                        {r.destino_estado}
                      </span>
                    </div>

                  </div>
                </div>

                {/* Actions */}
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button 
                    onClick={() => handleDownloadPDF(r)}
                    style={{ background: 'transparent', border: '1px solid var(--outline-variant)', borderRadius: '0.5rem', padding: '0.5rem 0.75rem', cursor: 'pointer', color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                    title="Exportar PDF"
                  >
                    <Download size={16} /> <span style={{ fontSize: '0.875rem', fontWeight: 500 }}>Exportar PDF Oficial</span>
                  </button>
                </div>
              </div>

              {/* Data Grid Mini-Stats */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem' }}>
                
                <div style={{ background: 'var(--surface-container-low)', padding: '1rem', borderRadius: '0.75rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', color: 'var(--on-surface-variant)' }}>
                    <MapPin size={16} />
                    <span style={{ fontSize: '0.8rem', fontWeight: 500 }}>Hospital Origen</span>
                  </div>
                  <p style={{ margin: 0, fontWeight: 600, color: 'var(--on-surface)', fontSize: '0.9rem' }}>{r.origen_hospital}</p>
                </div>

                <div style={{ background: 'var(--surface-container-low)', padding: '1rem', borderRadius: '0.75rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', color: 'var(--on-surface-variant)' }}>
                    <Navigation size={16} />
                    <span style={{ fontSize: '0.8rem', fontWeight: 500 }}>Hospital Destino</span>
                  </div>
                  <p style={{ margin: 0, fontWeight: 600, color: 'var(--on-surface)', fontSize: '0.9rem' }}>{r.destino_hospital}</p>
                </div>

                <div style={{ background: 'var(--surface-container-low)', padding: '1rem', borderRadius: '0.75rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', color: 'var(--on-surface-variant)' }}>
                    <Users size={16} />
                    <span style={{ fontSize: '0.8rem', fontWeight: 500 }}>Pacientes / Órgano</span>
                  </div>
                  <p style={{ margin: 0, fontWeight: 600, color: 'var(--on-surface)', fontSize: '0.9rem' }}>
                    {r.origen_pacientes} <span style={{ fontWeight: 'normal', color: 'var(--on-surface-variant)' }}>({r.origen_organo})</span>
                  </p>
                </div>

                <div style={{ background: 'var(--surface-container-low)', padding: '1rem', borderRadius: '0.75rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', color: 'var(--on-surface-variant)' }}>
                    <User size={16} />
                    <span style={{ fontSize: '0.8rem', fontWeight: 500 }}>Servidor (CSACE)</span>
                  </div>
                  <p style={{ margin: 0, fontWeight: 600, color: 'var(--on-surface)', fontSize: '0.9rem' }}>{r.servidor_nombre} {r.servidor_apellidos}</p>
                </div>

              </div>

            </div>
          );
        })}
      </div>
    </div>
  );
}
