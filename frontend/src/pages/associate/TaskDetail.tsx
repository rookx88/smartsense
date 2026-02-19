import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../../services/api';

interface ReportDetail {
  id: number;
  user: { id: number; username: string; trust_score: number };
  item: { id: number; name: string; barcode: string };
  store: { id: number; name: string };
  issue_type: string;
  location: { aisle: string; section: string } | null;
  photos: Array<{ id: number; photo_url: string }>;
  status: string;
  created_at: string;
  priority: number;
}

export default function AssociateTaskDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [report, setReport] = useState<ReportDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [decision, setDecision] = useState('');
  const [reason, setReason] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchReport();
  }, [id]);

  const fetchReport = async () => {
    try {
      const response = await api.get(`/reports/${id}`);
      setReport(response.data);
    } catch (error: any) {
      alert(error.response?.data?.error || 'Failed to fetch report');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!decision) {
      alert('Please select a decision');
      return;
    }

    setSubmitting(true);
    try {
      await api.post('/verifications', {
        report_id: id,
        decision,
        reason,
        notes,
      });
      navigate('/associate/queue');
    } catch (error: any) {
      alert(error.response?.data?.error || 'Failed to submit verification');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div>Loading...</div>;
  }

  if (!report) {
    return <div>Report not found</div>;
  }

  return (
    <div>
      <button
        onClick={() => navigate('/associate/queue')}
        style={{
          marginBottom: '1rem',
          padding: '0.5rem 1rem',
          backgroundColor: '#95a5a6',
          color: 'white',
          border: 'none',
          borderRadius: '4px',
          cursor: 'pointer',
        }}
      >
        ← Back to Queue
      </button>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
        <div>
          <h1>Report Details</h1>
          <div style={{ marginTop: '1rem', padding: '1.5rem', backgroundColor: 'white', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
            <h2>{report.item.name}</h2>
            <p style={{ color: '#666' }}>Barcode: {report.item.barcode}</p>
            <p style={{ color: '#666' }}>Store: {report.store.name}</p>
            <p style={{ color: '#666' }}>Issue: {report.issue_type.replace('_', ' ')}</p>
            {report.location && (
              <p style={{ color: '#666' }}>
                Location: Aisle {report.location.aisle}, {report.location.section}
              </p>
            )}
            <p style={{ marginTop: '1rem' }}>
              <strong>Reporter:</strong> {report.user.username} (Trust: {report.user.trust_score})
            </p>
            <p style={{ color: '#666', fontSize: '0.9rem', marginTop: '0.5rem' }}>
              Submitted: {new Date(report.created_at).toLocaleString()}
            </p>
          </div>

          {report.photos.length > 0 && (
            <div style={{ marginTop: '1.5rem' }}>
              <h2>Photos</h2>
              <div style={{ display: 'grid', gap: '1rem', marginTop: '1rem' }}>
                {report.photos.map((photo) => (
                  <img
                    key={photo.id}
                    src={`http://localhost:3001${photo.photo_url}`}
                    alt="Report photo"
                    style={{ maxWidth: '100%', borderRadius: '8px', border: '1px solid #ddd' }}
                  />
                ))}
              </div>
            </div>
          )}
        </div>

        <div>
          <h1>Verification</h1>
          <form onSubmit={handleSubmit} style={{ marginTop: '1rem' }}>
            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem' }}>Decision *</label>
              <select
                value={decision}
                onChange={(e) => setDecision(e.target.value)}
                required
                style={{ width: '100%', padding: '0.75rem', border: '1px solid #ddd', borderRadius: '4px' }}
              >
                <option value="">Select decision</option>
                <option value="approved">Approve - Discrepancy confirmed</option>
                <option value="rejected">Reject - No discrepancy found</option>
                <option value="corrected">Correct - Different details</option>
              </select>
            </div>

            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem' }}>Reason</label>
              <textarea
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                rows={3}
                style={{ width: '100%', padding: '0.75rem', border: '1px solid #ddd', borderRadius: '4px' }}
              />
            </div>

            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem' }}>Notes</label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
                style={{ width: '100%', padding: '0.75rem', border: '1px solid #ddd', borderRadius: '4px' }}
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              style={{
                width: '100%',
                padding: '1rem',
                backgroundColor: submitting ? '#95a5a6' : '#27ae60',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                fontSize: '1.1rem',
                cursor: submitting ? 'not-allowed' : 'pointer',
              }}
            >
              {submitting ? 'Submitting...' : 'Submit Verification'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}


