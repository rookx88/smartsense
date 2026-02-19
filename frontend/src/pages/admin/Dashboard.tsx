import { useEffect, useState } from 'react';
import { api } from '../../services/api';

interface Metrics {
  period: { start: string; end: string };
  store: { id: number; name: string } | null;
  summary: {
    total_reports: number;
    verified_reports: number;
    rejected_reports: number;
    verification_rate: number;
    avg_verification_time_minutes: number;
    total_rewards_issued: number;
    active_reporters: number;
  };
  top_skus: Array<{
    item_id: number;
    item_name: string;
    report_count: number;
    verification_rate: string;
  }>;
  top_reporters: Array<{
    user_id: number;
    username: string;
    trust_score: number;
    accurate_reports: number;
    total_rewards: number;
  }>;
}

export default function AdminDashboard() {
  const [metrics, setMetrics] = useState<Metrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [startDate, setStartDate] = useState(new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]);
  const [endDate, setEndDate] = useState(new Date().toISOString().split('T')[0]);

  useEffect(() => {
    fetchMetrics();
  }, [startDate, endDate]);

  const fetchMetrics = async () => {
    try {
      const params = new URLSearchParams({
        start_date: startDate,
        end_date: endDate,
      });
      const response = await api.get(`/admin/metrics?${params}`);
      setMetrics(response.data);
    } catch (error: any) {
      alert(error.response?.data?.error || 'Failed to fetch metrics');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div>Loading...</div>;
  }

  if (!metrics) {
    return <div>No data available</div>;
  }

  return (
    <div>
      <h1>Admin Dashboard</h1>

      <div style={{ marginTop: '1rem', display: 'flex', gap: '1rem', alignItems: 'center' }}>
        <label>
          Start Date:
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            style={{ marginLeft: '0.5rem', padding: '0.5rem', border: '1px solid #ddd', borderRadius: '4px' }}
          />
        </label>
        <label>
          End Date:
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            style={{ marginLeft: '0.5rem', padding: '0.5rem', border: '1px solid #ddd', borderRadius: '4px' }}
          />
        </label>
      </div>

      <div style={{ marginTop: '2rem', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
        <div style={{ padding: '1.5rem', backgroundColor: 'white', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
          <h2 style={{ fontSize: '2rem', color: '#3498db' }}>{metrics.summary.total_reports}</h2>
          <p style={{ color: '#666' }}>Total Reports</p>
        </div>
        <div style={{ padding: '1.5rem', backgroundColor: 'white', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
          <h2 style={{ fontSize: '2rem', color: '#27ae60' }}>{metrics.summary.verification_rate}%</h2>
          <p style={{ color: '#666' }}>Verification Rate</p>
        </div>
        <div style={{ padding: '1.5rem', backgroundColor: 'white', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
          <h2 style={{ fontSize: '2rem', color: '#f39c12' }}>{metrics.summary.avg_verification_time_minutes}</h2>
          <p style={{ color: '#666' }}>Avg Time (min)</p>
        </div>
        <div style={{ padding: '1.5rem', backgroundColor: 'white', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
          <h2 style={{ fontSize: '2rem', color: '#9b59b6' }}>{metrics.summary.active_reporters}</h2>
          <p style={{ color: '#666' }}>Active Reporters</p>
        </div>
      </div>

      <div style={{ marginTop: '2rem', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
        <div>
          <h2>Top SKUs by Discrepancy</h2>
          <div style={{ marginTop: '1rem', display: 'grid', gap: '0.5rem' }}>
            {metrics.top_skus.map((sku) => (
              <div
                key={sku.item_id}
                style={{
                  padding: '1rem',
                  backgroundColor: 'white',
                  borderRadius: '8px',
                  boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                }}
              >
                <h3>{sku.item_name}</h3>
                <p style={{ color: '#666' }}>
                  {sku.report_count} reports • {sku.verification_rate}% verified
                </p>
              </div>
            ))}
          </div>
        </div>

        <div>
          <h2>Top Reporters</h2>
          <div style={{ marginTop: '1rem', display: 'grid', gap: '0.5rem' }}>
            {metrics.top_reporters.map((reporter) => (
              <div
                key={reporter.user_id}
                style={{
                  padding: '1rem',
                  backgroundColor: 'white',
                  borderRadius: '8px',
                  boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                }}
              >
                <h3>{reporter.username}</h3>
                <p style={{ color: '#666' }}>
                  Trust: {reporter.trust_score} • {reporter.accurate_reports} accurate reports
                </p>
                <p style={{ color: '#27ae60', marginTop: '0.25rem' }}>
                  {reporter.total_rewards} points earned
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}


