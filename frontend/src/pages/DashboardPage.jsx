import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { applicationApi, jobApi } from '../services/api';
import { useAuth } from '../contexts/AuthContext';

const STATUS_LABELS = {
  pending:   { label: 'En attente',  cls: 'badge-warning' },
  reviewing: { label: 'En examen',   cls: 'badge-blue' },
  accepted:  { label: 'Acceptée',    cls: 'badge-success' },
  rejected:  { label: 'Refusée',     cls: 'badge-danger' },
};

function CandidateDashboard() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    applicationApi.getMyApplications()
      .then(r => setApplications(r.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading-page"><div className="spinner" /></div>;

  return (
    <div>
      <div className="card">
        <div className="card-body">
          <h2 style={{ marginBottom: '1.25rem', fontSize: '1.1rem', fontWeight: 700 }}>
            Mes candidatures ({applications.length})
          </h2>
          {applications.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">📋</div>
              <h3>Aucune candidature</h3>
              <p>Vous n'avez pas encore postulé à une offre.</p>
            </div>
          ) : (
            <div className="app-table-wrap">
              <table className="app-table">
                <thead>
                  <tr>
                    <th>Poste</th><th>Entreprise</th><th>Date</th><th>Statut</th>
                  </tr>
                </thead>
                <tbody>
                  {applications.map(app => {
                    const s = STATUS_LABELS[app.status] || { label: app.status, cls: 'badge-gray' };
                    return (
                      <tr key={app._id}>
                        <td style={{ fontWeight: 600 }}>{app.jobTitle || '—'}</td>
                        <td>{app.company || '—'}</td>
                        <td>{new Date(app.createdAt).toLocaleDateString('fr-FR')}</td>
                        <td><span className={`badge ${s.cls}`}>{s.label}</span></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function EmployerDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [jobs, setJobs]             = useState([]);
  const [loading, setLoading]       = useState(true);
  const [selectedJob, setSelectedJob] = useState(null);
  const [applications, setApplications] = useState([]);
  const [appLoading, setAppLoading] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);

  useEffect(() => {
    jobApi.getEmployerJobs(user.id)
      .then(r => setJobs(r.data))
      .finally(() => setLoading(false));
  }, []);

  const loadApplications = async (job) => {
    setSelectedJob(job);
    setAppLoading(true);
    try {
      const { data } = await applicationApi.getJobApplications(job._id);
      setApplications(data);
    } finally {
      setAppLoading(false);
    }
  };

  const changeStatus = async (appId, status) => {
    setUpdatingId(appId);
    try {
      const { data } = await applicationApi.updateStatus(appId, { status });
      setApplications(prev => prev.map(a => a._id === appId ? data : a));
    } finally {
      setUpdatingId(null);
    }
  };

  const deleteJob = async (jobId) => {
    if (!confirm('Supprimer cette offre ?')) return;
    await jobApi.remove(jobId);
    setJobs(prev => prev.filter(j => j._id !== jobId));
    if (selectedJob?._id === jobId) setSelectedJob(null);
  };

  if (loading) return <div className="loading-page"><div className="spinner" /></div>;

  return (
    <div style={{ display: 'grid', gridTemplateColumns: selectedJob ? '1fr 1.5fr' : '1fr', gap: '1.5rem', alignItems: 'start' }}>
      <div className="card">
        <div className="card-body">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
            <h2 style={{ fontSize: '1.1rem', fontWeight: 700 }}>Mes offres ({jobs.length})</h2>
            <button className="btn btn-primary btn-sm" onClick={() => navigate('/jobs/create')}>
              + Nouvelle offre
            </button>
          </div>

          {jobs.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">💼</div>
              <h3>Aucune offre publiée</h3>
              <p>Publiez votre première offre pour commencer.</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {jobs.map(job => (
                <div key={job._id} style={{
                  padding: '1rem', border: `2px solid ${selectedJob?._id === job._id ? 'var(--primary)' : 'var(--border)'}`,
                  borderRadius: 'var(--radius)', cursor: 'pointer',
                  background: selectedJob?._id === job._id ? 'var(--primary-light)' : 'var(--white)',
                }} onClick={() => loadApplications(job)}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div>
                      <div style={{ fontWeight: 700 }}>{job.title}</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-light)', marginTop: '0.2rem' }}>
                        {job.location} · {job.contractType} · {job.applicationCount} candidature{job.applicationCount !== 1 ? 's' : ''}
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: '0.4rem' }}>
                      <button className="btn btn-ghost btn-sm" onClick={e => { e.stopPropagation(); navigate(`/jobs/${job._id}/edit`); }}>
                        ✏️
                      </button>
                      <button className="btn btn-ghost btn-sm" onClick={e => { e.stopPropagation(); deleteJob(job._id); }}>
                        🗑️
                      </button>
                    </div>
                  </div>
                  <span className={`badge ${job.status === 'active' ? 'badge-success' : 'badge-gray'}`} style={{ marginTop: '0.5rem' }}>
                    {job.status === 'active' ? 'Active' : 'Fermée'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {selectedJob && (
        <div className="card">
          <div className="card-body">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <h2 style={{ fontSize: '1.1rem', fontWeight: 700 }}>
                Candidatures – {selectedJob.title}
              </h2>
              <button className="btn btn-ghost btn-sm" onClick={() => setSelectedJob(null)}>✕</button>
            </div>

            {appLoading ? (
              <div className="spinner" />
            ) : applications.length === 0 ? (
              <div className="empty-state">
                <div className="empty-state-icon">📭</div>
                <h3>Aucune candidature</h3>
                <p>Personne n'a encore postulé à cette offre.</p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {applications.map(app => {
                  const s = STATUS_LABELS[app.status] || { label: app.status, cls: 'badge-gray' };
                  return (
                    <div key={app._id} style={{ padding: '1rem', border: '1px solid var(--border)', borderRadius: 'var(--radius)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                          <div style={{ fontWeight: 700 }}>{app.candidateName}</div>
                          <div style={{ fontSize: '0.8rem', color: 'var(--text-light)' }}>{app.candidateEmail}</div>
                        </div>
                        <span className={`badge ${s.cls}`}>{s.label}</span>
                      </div>
                      {app.coverLetter && (
                        <p style={{ marginTop: '0.75rem', fontSize: '0.85rem', color: 'var(--text-light)',
                          background: 'var(--bg)', padding: '0.75rem', borderRadius: 'var(--radius)',
                          maxHeight: '80px', overflow: 'hidden' }}>
                          {app.coverLetter}
                        </p>
                      )}
                      <div style={{ display: 'flex', gap: '0.4rem', marginTop: '0.75rem', flexWrap: 'wrap' }}>
                        {['reviewing', 'accepted', 'rejected'].map(st => (
                          <button
                            key={st}
                            className={`btn btn-sm ${app.status === st ? 'btn-primary' : 'btn-outline'}`}
                            disabled={updatingId === app._id}
                            onClick={() => changeStatus(app._id, st)}
                          >
                            {STATUS_LABELS[st].label}
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();

  return (
    <div className="dashboard-page">
      <div className="page-header">
        <h1 className="page-title">
          {user.role === 'employer' ? 'Espace recruteur' : 'Espace candidat'}
        </h1>
        <span className="badge badge-primary">
          {user.role === 'employer' ? '🏢 ' + (user.company || user.name) : '🎓 ' + user.name}
        </span>
      </div>

      {user.role === 'candidate' ? <CandidateDashboard /> : <EmployerDashboard />}
    </div>
  );
}
