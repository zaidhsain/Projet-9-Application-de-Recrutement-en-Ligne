import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { jobApi, applicationApi } from '../services/api';
import { useAuth } from '../contexts/AuthContext';

const contractColors = {
  CDI: 'badge-success', CDD: 'badge-warning',
  Stage: 'badge-primary', Freelance: 'badge-blue', Alternance: 'badge-gray',
};

export default function JobDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [job, setJob]             = useState(null);
  const [loading, setLoading]     = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [cover, setCover]         = useState('');
  const [applying, setApplying]   = useState(false);
  const [success, setSuccess]     = useState(false);
  const [error, setError]         = useState('');

  useEffect(() => {
    jobApi.getById(id)
      .then(r => setJob(r.data))
      .catch(() => navigate('/'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleApply = async (e) => {
    e.preventDefault();
    if (!user) return navigate('/login');
    setApplying(true); setError('');
    try {
      await applicationApi.apply({
        jobId: job._id, jobTitle: job.title, company: job.company, coverLetter: cover,
      });
      setSuccess(true); setShowModal(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors de la candidature');
    } finally {
      setApplying(false);
    }
  };

  if (loading) return <div className="loading-page"><div className="spinner" /></div>;
  if (!job)    return null;

  const age = Math.floor((Date.now() - new Date(job.createdAt)) / 86400000);

  return (
    <div className="job-detail-page">
      <button className="btn btn-ghost btn-sm" onClick={() => navigate(-1)} style={{ marginBottom: '1rem' }}>
        ← Retour
      </button>

      {success && (
        <div className="alert alert-success">
          ✅ Votre candidature a bien été envoyée ! Vous recevrez une confirmation par email.
        </div>
      )}

      <div className="job-detail-header">
        <h1 className="job-detail-title">{job.title}</h1>
        <div className="job-detail-company">{job.company}</div>
        <div className="job-detail-meta">
          <span className={`badge ${contractColors[job.contractType] || 'badge-gray'}`}>
            {job.contractType}
          </span>
          <span className="meta-item">📍 {job.location}</span>
          {job.salary && <span className="meta-item">💰 {job.salary}</span>}
          <span className="meta-item">
            🕐 Publié {age === 0 ? "aujourd'hui" : `il y a ${age} jour${age > 1 ? 's' : ''}`}
          </span>
          {job.applicationCount > 0 && (
            <span className="meta-item">
              👥 {job.applicationCount} candidature{job.applicationCount > 1 ? 's' : ''}
            </span>
          )}
        </div>

        {!success && user?.role === 'candidate' && (
          <button className="btn btn-primary btn-lg" onClick={() => setShowModal(true)}>
            Postuler maintenant
          </button>
        )}
        {!user && (
          <button className="btn btn-primary btn-lg" onClick={() => navigate('/login')}>
            Se connecter pour postuler
          </button>
        )}
      </div>

      <div className="job-detail-body">
        <h3>Description du poste</h3>
        <p>{job.description}</p>

        {job.requirements?.length > 0 && (
          <>
            <h3>Prérequis</h3>
            <ul>
              {job.requirements.map((r, i) => <li key={i}>{r}</li>)}
            </ul>
          </>
        )}

        {job.skills?.length > 0 && (
          <>
            <h3>Compétences recherchées</h3>
            <div className="tag-list" style={{ marginTop: '0.5rem' }}>
              {job.skills.map(s => <span key={s} className="badge badge-primary">{s}</span>)}
            </div>
          </>
        )}
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2 className="modal-title">Postuler – {job.title}</h2>
            {error && <div className="alert alert-error">{error}</div>}
            <form onSubmit={handleApply}>
              <div className="form-group">
                <label className="form-label">Lettre de motivation (optionnelle)</label>
                <textarea
                  className="form-textarea"
                  rows={6}
                  placeholder="Présentez-vous et expliquez votre motivation pour ce poste..."
                  value={cover}
                  onChange={e => setCover(e.target.value)}
                />
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-ghost" onClick={() => setShowModal(false)}>
                  Annuler
                </button>
                <button type="submit" className="btn btn-primary" disabled={applying}>
                  {applying ? 'Envoi...' : 'Envoyer ma candidature'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
