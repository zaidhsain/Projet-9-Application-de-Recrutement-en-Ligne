import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const isActive = (path) => location.pathname === path ? 'nav-link active' : 'nav-link';

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="navbar-logo">
          Recruit<span>Pro</span>
        </Link>

        <div className="navbar-links">
          <Link to="/" className={isActive('/')}>Offres</Link>

          {user ? (
            <>
              <Link to="/dashboard" className={isActive('/dashboard')}>
                {user.role === 'employer' ? 'Mes offres' : 'Mes candidatures'}
              </Link>

              {user.role === 'employer' && (
                <>
                  <Link to="/jobs/create" className={isActive('/jobs/create')}>
                    Publier une offre
                  </Link>
                  <Link to="/analytics" className={isActive('/analytics')}>
                    Statistiques
                  </Link>
                </>
              )}

              <div className="nav-user">
                <span className="nav-user-name">{user.name}</span>
                <span className="nav-role-badge">
                  {user.role === 'employer' ? 'Recruteur' : 'Candidat'}
                </span>
                <button className="nav-btn nav-btn-outline" onClick={handleLogout}>
                  Déconnexion
                </button>
              </div>
            </>
          ) : (
            <>
              <Link to="/login">
                <button className="nav-btn nav-btn-outline">Se connecter</button>
              </Link>
              <Link to="/register">
                <button className="nav-btn nav-btn-primary">S'inscrire</button>
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
