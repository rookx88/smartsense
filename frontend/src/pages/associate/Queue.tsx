import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../services/api';

interface QueueItem {
  report_id: number;
  priority: number;
  age_minutes: number;
  item: { id: number; name: string };
  reporter: { trust_score: number; username: string };
  issue_type: string;
  created_at: string;
}

export default function AssociateQueue() {
  const [queue, setQueue] = useState<QueueItem[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchQueue();
  }, []);

  const fetchQueue = async () => {
    try {
      const response = await api.get('/verifications/queue?limit=20');
      setQueue(response.data.queue);
    } catch (error: any) {
      alert(error.response?.data?.error || 'Failed to fetch queue');
    } finally {
      setLoading(false);
    }
  };

  const getPriorityColor = (priority: number) => {
    if (priority >= 80) return '#e74c3c';
    if (priority >= 60) return '#f39c12';
    return '#3498db';
  };

  return (
    <div>
      <h1>Verification Queue</h1>
      <p style={{ color: '#666', marginTop: '0.5rem' }}>
        {queue.length} pending reports
      </p>

      {loading ? (
        <div style={{ marginTop: '2rem' }}>Loading...</div>
      ) : queue.length === 0 ? (
        <div style={{ marginTop: '2rem', padding: '2rem', textAlign: 'center', backgroundColor: 'white', borderRadius: '8px' }}>
          No pending reports
        </div>
      ) : (
        <div style={{ marginTop: '2rem', display: 'grid', gap: '1rem' }}>
          {queue.map((item) => (
            <div
              key={item.report_id}
              onClick={() => navigate(`/associate/task/${item.report_id}`)}
              style={{
                padding: '1.5rem',
                backgroundColor: 'white',
                borderRadius: '8px',
                boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                cursor: 'pointer',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <div>
                <h3>{item.item.name}</h3>
                <p style={{ color: '#666', marginTop: '0.25rem' }}>
                  {item.issue_type.replace('_', ' ')} • {item.age_minutes} minutes ago
                </p>
                <p style={{ color: '#666', fontSize: '0.9rem', marginTop: '0.5rem' }}>
                  Reporter: {item.reporter.username} (Trust: {item.reporter.trust_score})
                </p>
              </div>
              <div style={{ textAlign: 'right' }}>
                <span
                  style={{
                    display: 'inline-block',
                    padding: '0.5rem 1rem',
                    backgroundColor: getPriorityColor(item.priority),
                    color: 'white',
                    borderRadius: '4px',
                    fontSize: '0.9rem',
                    fontWeight: 'bold',
                  }}
                >
                  Priority: {item.priority}
                </span>
                <p style={{ marginTop: '0.5rem', color: '#666' }}>→</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

