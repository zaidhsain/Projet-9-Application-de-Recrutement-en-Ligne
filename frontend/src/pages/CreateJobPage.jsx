import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { jobApi } from '../services/api';

const EMPTY = {
  title: '', description: '', company: '', location: '',
  contractType: 'CDI', salary: '', requirements: '', skills: '',
};

export default function CreateJobPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id && id !== 'create');

  const [form, setForm]     = useState(EMPTY);
  const [error, setError]   = useState('');
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(isEdit);

  useEffect(() => {
    if (!isEdit) return;
    jobApi.getById(id)
      .then(r => {
        const j = r.data;
        setForm({
          ...j,
          requirements: j.requirements?.join('\n') || '',
          skills:       j.skills?.join(', ')       || '',
        });
      })
      .finally(() => setFetching(false));
  }, [isEdit, id]);

  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setLoading(true);
    const payload = {
      ...form,
      requirements: form.requirements.split('\n').map(s => s.trim()).filter(Boolean),
      skills:       form.skills.split(',').map(s => s.trim()).filter(Boolean),
    };
    try {
      if (isEdit) {
        await jobApi.update(id, payload);
      } else {
        await jobApi.create(payload);
      }
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || "Erreur lors de l'enregistrement");
    } finally {
      setLoading(false);
    }
  };

  if (fetching) return <div className="loading-page"><div className="spinner" /></div>;

  return (
    <div style={{ maxWidth: 720, margin: '0 auto', padding: '2rem 1.5rem' }}>
      <div className="page-header">
        <h1 className="page-title">{isEdit ? 'Modifier l\'offre' : 'Publier une offre'}</h1>
        <button className="btn btn-ghost" onClick={() => navigate(-1)}>← Retour</button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="card">
        <div className="card-body">
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">Intitulé du poste *</label>
                <input className="form-input" name="title" required
                  placeholder="Ex: Développeur Full-Stack React/Node.js"
                  value={form.title} onChange={handleChange} />
              </div>
              <div className="form-group">
                <label className="form-label">Entreprise *</label>
                <input className="form-input" name="company" required
                  placeholder="Nom de votre entreprise"
                  value={form.company} onChange={handleChange} />
              </div>
            </div>

            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">Localisation *</label>
                <input className="form-input" name="location" required
                  placeholder="Ex: Paris, Remote, Lyon..."
                  value={form.location} onChange={handleChange} />
              </div>
              <div className="form-group">
                <label className="form-label">Type de contrat *</label>
                <select className="form-select" name="contractType" value={form.contractType} onChange={handleChange}>
                  {['CDI', 'CDD', 'Stage', 'Freelance', 'Alternance'].map(t =>
                    <option key={t} value={t}>{t}</option>
                  )}
                </select>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Rémunération</label>
              <input className="form-input" name="salary"
                placeholder="Ex: 45 000 – 55 000 €/an, 1 200 €/mois..."
                value={form.salary} onChange={handleChange} />
            </div>

            <div className="form-group">
              <label className="form-label">Description du poste *</label>
              <textarea className="form-textarea" name="description" required rows={6}
                placeholder="Décrivez le poste, les missions, le contexte de travail..."
                value={form.description} onChange={handleChange} style={{ minHeight: 160 }} />
            </div>

            <div className="form-group">
              <label className="form-label">Prérequis (1 par ligne)</label>
              <textarea className="form-textarea" name="requirements" rows={4}
                placeholder={"Bac+5 en informatique\n3 ans d'expérience minimum\nAnglais courant"}
                value={form.requirements} onChange={handleChange} />
            </div>

            <div className="form-group">
              <label className="form-label">Compétences requises (séparées par des virgules)</label>
              <input className="form-input" name="skills"
                placeholder="React, Node.js, MongoDB, Docker..."
                value={form.skills} onChange={handleChange} />
            </div>

            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
              <button type="button" className="btn btn-ghost" onClick={() => navigate(-1)}>
                Annuler
              </button>
              <button type="submit" className="btn btn-primary btn-lg" disabled={loading}>
                {loading ? 'Enregistrement...' : (isEdit ? 'Mettre à jour' : 'Publier l\'offre')}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
