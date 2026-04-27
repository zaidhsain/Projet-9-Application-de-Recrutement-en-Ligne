import { useNavigate } from 'react-router-dom';

const contractColors = {
  CDI:        'badge-success',
  CDD:        'badge-warning',
  Stage:      'badge-primary',
  Freelance:  'badge-blue',
  Alternance: 'badge-gray',
};

export default function JobCard({ job }) {
  const navigate = useNavigate();
  const age = Math.floor((Date.now() - new Date(job.createdAt)) / 86400000);
  const ageLabel = age === 0 ? "Aujourd'hui" : age === 1 ? 'Il y a 1 jour' : `Il y a ${age} jours`;

  return (
    <div className="job-card" onClick={() => navigate(`/jobs/${job._id}`)}>
      <div className="job-card-header">
        <div>
          <div className="job-card-title">{job.title}</div>
          <div className="job-card-company">{job.company}</div>
        </div>
        <span className={`badge ${contractColors[job.contractType] || 'badge-gray'}`}>
          {job.contractType}
        </span>
      </div>

      <div className="job-card-meta">
        <span className="meta-item">📍 {job.location}</span>
        {job.salary && job.salary !== 'À négocier' && (
          <span className="meta-item">💰 {job.salary}</span>
        )}
      </div>

      {job.skills?.length > 0 && (
        <div className="tag-list">
          {job.skills.slice(0, 4).map(s => (
            <span key={s} className="badge badge-gray">{s}</span>
          ))}
          {job.skills.length > 4 && (
            <span className="badge badge-gray">+{job.skills.length - 4}</span>
          )}
        </div>
      )}

      <div className="job-card-footer">
        <span className="job-card-date">{ageLabel}</span>
        {job.applicationCount > 0 && (
          <span className="meta-item">👥 {job.applicationCount} candidature{job.applicationCount > 1 ? 's' : ''}</span>
        )}
      </div>
    </div>
  );
}
