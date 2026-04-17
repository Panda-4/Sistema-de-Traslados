import React, { useEffect, useState } from 'react';
import { exportElementToPDF } from '../utils/pdfExport';
import { Download, Activity, Heart, Hospital } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, PieChart, Pie } from 'recharts';

import { useAuth } from '../context/AuthContext';

export default function Dashboard() {
  const [stats, setStats] = useState<any>(null);
  const { token } = useAuth();

  useEffect(() => {
    if (!token) return;
    fetch('http://localhost:3000/api/dashboard', {
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => setStats(data))
      .catch(console.error);
  }, [token]);

  const handleDownloadPDF = () => {
    exportElementToPDF('dashboard-content', 'Reporte_Estadistico_General', true);
  };

  if (!stats) return <p style={{ padding: '2rem' }}>Cargando panel estadístico...</p>;

  // Colores para las gráficas
  const COLORS = ['#630d16', '#a13c3f', '#dcc0bf', '#755b10', '#e6c26f'];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ color: 'var(--primary)' }}>Panel Estadístico</h1>
          <p style={{ color: 'var(--on-surface-variant)', margin: 0, marginTop: '0.25rem' }}>Resumen general del programa de trasplantes CSACE</p>
        </div>
        <button className="button-primary" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }} onClick={handleDownloadPDF}>
          <Download size={18} /> Descargar Reporte PDF
        </button>
      </div>

      <div id="dashboard-content" style={{ padding: '2rem', background: 'var(--surface-container-lowest)', borderRadius: '1rem', border: '1px solid var(--surface-container)' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '2rem' }}>
          
          <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', background: 'var(--surface)' }}>
            <div style={{ background: 'var(--surface-container-high)', padding: '1.25rem', borderRadius: '50%', color: 'var(--primary)' }}>
              <Activity size={36} />
            </div>
            <div>
              <p className="label-text" style={{ margin: 0, fontSize: '1rem' }}>Total Registros</p>
              <h2 style={{ fontSize: '3rem', color: 'var(--on-surface)' }}>{stats.total_traslados}</h2>
            </div>
          </div>

          <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', background: 'var(--surface)' }}>
            <div style={{ background: 'var(--secondary-container)', padding: '1.25rem', borderRadius: '50%', color: 'var(--secondary)' }}>
              <Heart size={36} />
            </div>
            <div>
              <p className="label-text" style={{ margin: 0, fontSize: '1rem' }}>Órgano con mayor flujo</p>
              <h2 style={{ fontSize: '2rem', color: 'var(--on-surface)' }}>
                {stats.por_organo[0]?.origen_organo || 'N/A'}
              </h2>
            </div>
          </div>

        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
          
          {/* Gráfica de Anillo (Pie Chart) para Tipos de Órgano */}
          <div className="card" style={{ background: 'var(--surface)' }}>
            <h3 style={{ marginBottom: '1.5rem', color: 'var(--primary)', textAlign: 'center' }}>Distribución por Órgano</h3>
            <div style={{ height: '300px', width: '100%' }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={stats.por_organo}
                    dataKey="count"
                    nameKey="origen_organo"
                    cx="50%"
                    cy="50%"
                    innerRadius={70}
                    outerRadius={100}
                    paddingAngle={5}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    labelLine={false}
                  >
                    {stats.por_organo.map((entry: any, index: number) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ borderRadius: '0.5rem', border: 'none', boxShadow: '0 10px 25px rgba(0,0,0,0.1)' }} 
                    formatter={(value: any, name: any) => [`${value} Registros`, name]}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Gráfica de Barras para Hospitales de Origen */}
          <div className="card" style={{ background: 'var(--surface)' }}>
            <h3 style={{ marginBottom: '1.5rem', color: 'var(--primary)' }}>Principales Hospitales de Origen</h3>
            <div style={{ height: '300px', width: '100%' }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.top_origen_hospitales} layout="vertical" margin={{ left: 20, right: 30 }}>
                  <XAxis type="number" hide />
                  <YAxis dataKey="origen_hospital" type="category" width={120} tick={{ fontSize: 12, fill: 'var(--on-surface-variant)' }} axisLine={false} tickLine={false} />
                  <Tooltip 
                    cursor={{ fill: 'var(--surface-container-high)' }} 
                    contentStyle={{ borderRadius: '0.5rem', border: 'none', boxShadow: '0 10px 25px rgba(0,0,0,0.1)' }} 
                    formatter={(value: any) => [`${value} Traslados`]}
                  />
                  <Bar dataKey="count" radius={[0, 4, 4, 0]} barSize={25}>
                    {stats.top_origen_hospitales.map((entry: any, index: number) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
