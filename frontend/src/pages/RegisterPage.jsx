import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { userApi } from '../services/api';
import { useAuth } from '../contexts/AuthContext';

export default function RegisterPage() {
  const { login } = useAuth();
  const navigate  = useNavigate();
  const [form, setForm]     = useState({ name: '', email: '', password: '', role: 'candidate', company: '' });
  const [error, setError]   = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password.length < 6) {
      return setError('Le mot de passe doit contenir au moins 6 caractères');
    }
    setLoading(true);
    try {
      const { data } = await userApi.register(form);
      login(data.user, data.token);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || "Erreur lors de l'inscription");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1 className="auth-title">Créer un compte</h1>
        <p className="auth-subtitle">Rejoignez notre plateforme de recrutement</p>

        {error && <div className="alert alert-error">{error}</div>}

        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Vous êtes</label>
            <div style={{ display: 'flex', gap: '1rem' }}>
              {[['candidate', '🎓 Candidat'], ['employer', '🏢 Recruteur']].map(([val, label]) => (
                <label key={val} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', flex: 1,
                  padding: '0.75rem', borderRadius: 'var(--radius)', border: `2px solid ${form.role === val ? 'var(--primary)' : 'var(--border)'}`,
                  background: form.role === val ? 'var(--primary-light)' : 'var(--white)', fontWeight: 600, fontSize: '0.9rem' }}>
                  <input type="radio" name="role" value={val} checked={form.role === val}
                    onChange={handleChange} style={{ accentColor: 'var(--primary)' }} />
                  {label}
                </label>
              ))}
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Nom complet</label>
            <input className="form-input" name="name" required placeholder="Jean Dupont"
              value={form.name} onChange={handleChange} />
          </div>

          <div className="form-group">
            <label className="form-label">Email</label>
            <input className="form-input" type="email" name="email" required
              placeholder="votre@email.com" value={form.email} onChange={handleChange} />
          </div>

          {form.role === 'employer' && (
            <div className="form-group">
              <label className="form-label">Entreprise</label>
              <input className="form-input" name="company" placeholder="Nom de votre entreprise"
                value={form.company} onChange={handleChange} />
            </div>
          )}

          <div className="form-group">
            <label className="form-label">Mot de passe</label>
            <input className="form-input" type="password" name="password" required
              placeholder="Minimum 6 caractères" value={form.password} onChange={handleChange} />
          </div>

          <button type="submit" className="btn btn-primary btn-full btn-lg" disabled={loading}>
            {loading ? 'Création...' : "Créer mon compte"}
          </button>
        </form>

        <div className="auth-footer">
          Déjà un compte ? <Link to="/login">Se connecter</Link>
        </div>
      </div>
    </div>
  );
}
