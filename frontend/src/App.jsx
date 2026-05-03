import React, { useState, useEffect } from 'react';
import { jobTemplates } from './utils/templates';

const App = () => {
  const [formData, setFormData] = useState({
    applicantEmail: 'ankit2914978@gmail.com',
    hrEmail: '',
    companyName: '',
    source: 'LinkedIn',
    jobUrl: '',
    position: 'react-native-developer',
    message: ''
  });
  const [resume, setResume] = useState(null);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState({ type: '', msg: '' });
  const [showEmailPreview, setShowEmailPreview] = useState(false);
  const [applications, setApplications] = useState([]);
  const [showDashboard, setShowDashboard] = useState(false);

  // Fetch applications
  const fetchApplications = async () => {
    try {
      const response = await fetch('https://job-apply-portal.onrender.com/api/applications');
      const data = await response.json();
      setApplications(data);
    } catch (error) {
      console.error('Error fetching applications:', error);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, []);

  // Update message when position changes
  useEffect(() => {
    const template = jobTemplates[formData.position];
    if (template) {
      setFormData(prev => ({
        ...prev,
        message: template.body
      }));
    }
  }, [formData.position]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    setResume(e.target.files[0]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!resume) {
      setStatus({ type: 'error', msg: 'Please upload your resume.' });
      return;
    }

    setLoading(true);
    setStatus({ type: '', msg: '' });

    const data = new FormData();
    data.append('applicantEmail', formData.applicantEmail);
    data.append('hrEmail', formData.hrEmail);
    data.append('companyName', formData.companyName);
    data.append('source', formData.source);
    data.append('jobUrl', formData.jobUrl);
    data.append('position', jobTemplates[formData.position].label);
    data.append('message', formData.message);
    data.append('resume', resume);

    try {
      const response = await fetch('https://job-apply-portal.onrender.com/api/send-email', {
        method: 'POST',
        body: data,
      });

      const result = await response.json();

      if (response.ok) {
        setStatus({ type: 'success', msg: 'Application sent successfully!' });
        fetchApplications(); // Refresh the list
      } else {
        setStatus({ type: 'error', msg: result.error || 'Failed to send application.' });
      }
    } catch (error) {
      setStatus({ type: 'error', msg: 'Server error. Is the backend running?' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <header>
        <h1>Job Application Portal</h1>
        <p className="subtitle">Send your professional application directly to HR</p>
      </header>

      <form onSubmit={handleSubmit}>
        <div className="form-grid">
          <div className="form-group">
            <label htmlFor="applicantEmail">Your Email Address</label>
            <input
              type="email"
              id="applicantEmail"
              name="applicantEmail"
              placeholder="e.g. ankit2914978@gmail.com"
              value={formData.applicantEmail}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="companyName">Company Name (Optional)</label>
            <input
              type="text"
              id="companyName"
              name="companyName"
              placeholder="e.g. Google"
              value={formData.companyName}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label htmlFor="hrEmail">HR Email Addresses</label>
            <input
              type="text"
              id="hrEmail"
              name="hrEmail"
              placeholder="e.g. hr1@co.com, hr2@co.com"
              value={formData.hrEmail}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="source">Source (Optional)</label>
            <select
              id="source"
              name="source"
              value={formData.source}
              onChange={handleChange}
            >
              <option value="LinkedIn">LinkedIn</option>
              <option value="Naukri">Naukri</option>
              <option value="Indeed">Indeed</option>
              <option value="Direct">Direct</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="position">Applying for Position</label>
            <select
              id="position"
              name="position"
              value={formData.position}
              onChange={handleChange}
            >
              {Object.keys(jobTemplates).map(key => (
                <option key={key} value={key}>
                  {jobTemplates[key].label}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="jobUrl">Job Posting URL (Optional)</label>
            <input
              type="url"
              id="jobUrl"
              name="jobUrl"
              placeholder="https://linkedin.com/jobs/..."
              value={formData.jobUrl}
              onChange={handleChange}
            />
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="resume">Resume (PDF Preferred)</label>
          <div className="file-upload">
            <p>{resume ? 'Change Resume' : 'Click or Drag to Upload Resume'}</p>
            <input
              type="file"
              id="resume"
              accept=".pdf,.doc,.docx"
              onChange={handleFileChange}
            />
            {resume && (
              <div className="file-info">
                <span>📄</span> {resume.name}
              </div>
            )}
          </div>
        </div>

        <div className="form-group preview-toggle-container">
          <label>Email Content</label>
          <button 
            type="button" 
            className="secondary-btn"
            onClick={() => setShowEmailPreview(!showEmailPreview)}
          >
            {showEmailPreview ? 'Hide Email Preview' : 'Check Mail / Edit Template'}
          </button>
        </div>

        {showEmailPreview && (
          <div className="form-group fade-in">
            <label htmlFor="message">Email Body (Customize as needed)</label>
            <textarea
              id="message"
              name="message"
              value={formData.message}
              onChange={handleChange}
              required
            />
          </div>
        )}

        <button type="submit" disabled={loading}>
          {loading ? 'Sending Application...' : 'Send Application'}
        </button>
      </form>

      {status.msg && (
        <div className={`status-msg ${status.type}`}>
          {status.msg}
        </div>
      )}

      <div className="dashboard-section">
        <div className="dashboard-header">
          <h2>Application History</h2>
          <button 
            type="button" 
            className="secondary-btn"
            onClick={() => setShowDashboard(!showDashboard)}
          >
            {showDashboard ? 'Hide History' : 'View All Applications'}
          </button>
        </div>

        {showDashboard && (
          <div className="applications-table-container fade-in">
            {applications.length === 0 ? (
              <p className="no-data">No applications found.</p>
            ) : (
              <table className="applications-table">
                <thead>
                  <tr>
                    <th>Company</th>
                    <th>Position</th>
                    <th>Source</th>
                    <th>Status</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {applications.map((app) => (
                    <tr key={app._id}>
                      <td>{app.companyName || 'N/A'}</td>
                      <td>{app.position}</td>
                      <td>{app.source || 'N/A'}</td>
                      <td><span className="status-badge">{app.status}</span></td>
                      <td>{new Date(app.appliedDate).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default App;
