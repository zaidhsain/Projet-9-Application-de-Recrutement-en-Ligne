import { useState, useEffect } from 'react';
import { analyticsApi } from '../services/api';

function StatCard({ value, label, color = 'var(--primary)' }) {
  return (
    <div className="stat-card">
      <div className="stat-value" style={{ color }}>{value ?? '—'}</div>
      <div className="stat-label">{label}</div>
    </div>
  );
}

function BarChart({ data, max }) {
  if (!data?.length) return <p style={{ color: 'var(--text-light)', fontSize: '0.875rem' }}>Pas de données</p>;
  return (
    <div className="bar-chart">
      {data.map(item => (
        <div key={item._id} className="bar-row">
          <span className="bar-label">{item._id}</span>
          <div className="bar-track">
            <div className="bar-fill" style={{ width: max ? `${(item.count / max) * 100}%` : '0%' }} />
          </div>
          <span className="bar-count">{item.count}</span>
        </div>
      ))}
    </div>
  );
}

export default function AnalyticsPage() {
  const [report, setReport]   = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState('');

  useEffect(() => {
    analyticsApi.getFullReport()
      .then(r => setReport(r.data))
      .catch(() => setError('Impossible de charger les statistiques'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading-page"><div className="spinner" /></div>;

  const { users, jobs, applications } = report || {};
  const maxByType = jobs?.byType ? Math.max(...jobs.byType.map(d => d.count), 1) : 1;

  const appStatusData = applications ? [
    { _id: 'En attente',  count: applications.pending   || 0 },
    { _id: 'En examen',   count: applications.reviewing || 0 },
    { _id: 'Acceptées',   count: applications.accepted  || 0 },
    { _id: 'Refusées',    count: applications.rejected  || 0 },
  ] : [];
  const maxAppStatus = Math.max(...appStatusData.map(d => d.count), 1);

  return (
    <div className="analytics-page">
      <div className="page-header">
        <h1 className="page-title">📊 Statistiques & Rapports</h1>
        <button className="btn btn-outline btn-sm" onClick={() => window.location.reload()}>
          ↻ Actualiser
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <h2 style={{ fontWeight: 700, marginBottom: '1rem', fontSize: '1.1rem' }}>Utilisateurs</h2>
      <div className="stats-grid" style={{ marginBottom: '2.5rem' }}>
        <StatCard value={users?.total}      label="Total utilisateurs" />
        <StatCard value={users?.candidates} label="Candidats"   color="#16a34a" />
        <StatCard value={users?.employers}  label="Recruteurs"  color="#d97706" />
      </div>

      <h2 style={{ fontWeight: 700, marginBottom: '1rem', fontSize: '1.1rem' }}>Offres d'emploi</h2>
      <div className="stats-grid" style={{ marginBottom: '1.5rem' }}>
        <StatCard value={jobs?.total}  label="Total offres" />
        <StatCard value={jobs?.active} label="Offres actives"  color="#16a34a" />
        <StatCard value={jobs?.closed} label="Offres fermées"  color="#dc2626" />
      </div>

      <div className="card" style={{ marginBottom: '2.5rem' }}>
        <div className="card-body">
          <h3 style={{ fontWeight: 700, marginBottom: '1rem', fontSize: '1rem' }}>
            Répartition par type de contrat
          </h3>
          <BarChart data={jobs?.byType} max={maxByType} />
        </div>
      </div>

      <h2 style={{ fontWeight: 700, marginBottom: '1rem', fontSize: '1.1rem' }}>Candidatures</h2>
      <div className="stats-grid" style={{ marginBottom: '1.5rem' }}>
        <StatCard value={applications?.total}     label="Total candidatures" />
        <StatCard value={applications?.pending}   label="En attente"  color="#d97706" />
        <StatCard value={applications?.reviewing} label="En examen"   color="#2563eb" />
        <StatCard value={applications?.accepted}  label="Acceptées"   color="#16a34a" />
        <StatCard value={applications?.rejected}  label="Refusées"    color="#dc2626" />
      </div>

      <div className="card">
        <div className="card-body">
          <h3 style={{ fontWeight: 700, marginBottom: '1rem', fontSize: '1rem' }}>
            Répartition par statut
          </h3>
          <BarChart data={appStatusData} max={maxAppStatus} />
        </div>
      </div>

      <p style={{ marginTop: '1.5rem', fontSize: '0.8rem', color: 'var(--text-light)', textAlign: 'right' }}>
        Rapport généré le {new Date(report?.generatedAt).toLocaleString('fr-FR')}
      </p>
    </div>
  );
}
