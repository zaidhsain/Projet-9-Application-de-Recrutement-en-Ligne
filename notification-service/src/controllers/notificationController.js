const { sendEmail } = require('../services/emailService');

exports.applicationSubmitted = async (req, res) => {
  try {
    const { to, candidateName, jobTitle, company } = req.body;
    await sendEmail({
      to,
      subject: `Candidature reçue – ${jobTitle} chez ${company}`,
      html: `
        <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto">
          <h2 style="color:#2563eb">Candidature bien reçue !</h2>
          <p>Bonjour <strong>${candidateName}</strong>,</p>
          <p>Votre candidature pour le poste de <strong>${jobTitle}</strong>
             chez <strong>${company}</strong> a bien été enregistrée.</p>
          <p>Nous examinerons votre dossier et vous contacterons prochainement.</p>
          <br/><p>Cordialement,<br/>L'équipe Recruitment Platform</p>
        </div>`,
    });
    res.json({ message: 'Confirmation email sent' });
  } catch (err) {
    console.error('Email error:', err.message);
    res.status(500).json({ message: err.message });
  }
};

exports.statusChanged = async (req, res) => {
  try {
    const { to, candidateName, jobTitle, company, status, interviewDate } = req.body;

    const labels = {
      reviewing: 'En cours d\'examen',
      accepted:  'Acceptée – félicitations !',
      rejected:  'Non retenue',
    };

    let html = `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto">
        <h2 style="color:#2563eb">Mise à jour de votre candidature</h2>
        <p>Bonjour <strong>${candidateName}</strong>,</p>
        <p>Le statut de votre candidature pour <strong>${jobTitle}</strong>
           chez <strong>${company}</strong> a été mis à jour :</p>
        <p style="font-size:1.1em"><strong>${labels[status] || status}</strong></p>`;

    if (status === 'accepted' && interviewDate) {
      const d = new Date(interviewDate).toLocaleDateString('fr-FR', {
        weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
      });
      html += `<p>📅 <strong>Entretien prévu le :</strong> ${d}</p>`;
    }

    html += `<br/><p>Cordialement,<br/>L'équipe Recruitment Platform</p></div>`;

    await sendEmail({ to, subject: `Candidature ${jobTitle} – nouveau statut`, html });
    res.json({ message: 'Status email sent' });
  } catch (err) {
    console.error('Email error:', err.message);
    res.status(500).json({ message: err.message });
  }
};

exports.interviewReminder = async (req, res) => {
  try {
    const { to, candidateName, jobTitle, company, interviewDate } = req.body;
    const d = new Date(interviewDate).toLocaleDateString('fr-FR', {
      weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit',
    });
    await sendEmail({
      to,
      subject: `Rappel entretien – ${jobTitle} chez ${company}`,
      html: `
        <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto">
          <h2 style="color:#2563eb">Rappel d'entretien</h2>
          <p>Bonjour <strong>${candidateName}</strong>,</p>
          <p>Rappel : votre entretien pour <strong>${jobTitle}</strong>
             chez <strong>${company}</strong> est prévu le <strong>${d}</strong>.</p>
          <p>Bonne chance !</p>
          <br/><p>Cordialement,<br/>L'équipe Recruitment Platform</p>
        </div>`,
    });
    res.json({ message: 'Reminder sent' });
  } catch (err) {
    console.error('Email error:', err.message);
    res.status(500).json({ message: err.message });
  }
};
