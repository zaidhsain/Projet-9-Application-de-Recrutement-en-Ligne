import { useState, useEffect, useCallback } from 'react';
import { jobApi } from '../services/api';
import JobCard from '../components/JobCard';

const CONTRACT_TYPES = ['', 'CDI', 'CDD', 'Stage', 'Freelance', 'Alternance'];

export default function HomePage() {
  const [jobs, setJobs]         = useState([]);
  const [total, setTotal]       = useState(0);
  const [page, setPage]         = useState(1);
  const [pages, setPages]       = useState(1);
  const [loading, setLoading]   = useState(true);
  const [query, setQuery]       = useState('');
  const [location, setLocation] = useState('');
  const [contract, setContract] = useState('');
  const [searching, setSearching] = useState(false);

  const fetchJobs = useCallback(async (p = 1) => {
    setLoading(true);
    try {
      const isSearch = query || location || contract;
      const res = isSearch
        ? await jobApi.search({ query, location, contractType: contract, page: p, limit: 12 })
        : await jobApi.getAll({ page: p, limit: 12 });
      setJobs(res.data.jobs);
      setTotal(res.data.total);
      setPages(res.data.pages);
      setPage(p);
    } catch {
      setJobs([]);
    } finally {
      setLoading(false);
      setSearching(false);
    }
  }, [query, location, contract]);

  useEffect(() => { fetchJobs(1); }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    setSearching(true);
    fetchJobs(1);
  };

  const handleReset = () => {
    setQuery(''); setLocation(''); setContract('');
    setTimeout(() => fetchJobs(1), 0);
  };

  return (
    <>
      <div className="hero">
        <div className="hero-inner">
          <h1>Trouvez le job de vos rêves</h1>
          <p>Des milliers d'offres d'emploi vous attendent. Postulez en quelques clics.</p>
        </div>
      </div>

      <div className="container">
        <form className="search-bar" onSubmit={handleSearch}>
          <div className="form-group">
            <label className="form-label">Poste ou mot-clé</label>
            <input
              className="form-input"
              placeholder="Ex: Développeur React, Data Scientist..."
              value={query}
              onChange={e => setQuery(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Localisation</label>
            <input
              className="form-input"
              placeholder="Ex: Paris, Lyon, Remote..."
              value={location}
              onChange={e => setLocation(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Type de contrat</label>
            <select className="form-select" value={contract} onChange={e => setContract(e.target.value)}>
              {CONTRACT_TYPES.map(t => <option key={t} value={t}>{t || 'Tous les types'}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">&nbsp;</label>
            <button type="submit" className="btn btn-primary btn-full" disabled={searching}>
              {searching ? '...' : '🔍 Rechercher'}
            </button>
          </div>
        </form>

        <div className="section">
          <div className="section-title">
            <span>
              {total > 0
                ? `${total} offre${total > 1 ? 's' : ''} disponible${total > 1 ? 's' : ''}`
                : 'Offres disponibles'}
            </span>
            {(query || location || contract) && (
              <button className="btn btn-ghost btn-sm" onClick={handleReset}>
                Réinitialiser
              </button>
            )}
          </div>

          {loading ? (
            <div className="loading-page"><div className="spinner" /></div>
          ) : jobs.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">🔍</div>
              <h3>Aucune offre trouvée</h3>
              <p>Essayez de modifier vos critères de recherche.</p>
            </div>
          ) : (
            <>
              <div className="jobs-grid">
                {jobs.map(job => <JobCard key={job._id} job={job} />)}
              </div>

              {pages > 1 && (
                <div style={{ display: 'flex', justifyContent: 'center', gap: '0.5rem', marginTop: '2rem' }}>
                  {Array.from({ length: pages }, (_, i) => i + 1).map(p => (
                    <button
                      key={p}
                      className={`btn btn-sm ${p === page ? 'btn-primary' : 'btn-outline'}`}
                      onClick={() => fetchJobs(p)}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </>
  );
}
