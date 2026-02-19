import { useEffect, useState } from 'react';
import { api } from '../../services/api';

interface DailyInsights {
  date: string;
  summary: {
    total_reports: number;
    pending_reports: number;
    verified_reports: number;
    avg_response_minutes: number;
  };
  top_issues: Array<{
    issue_type: string;
    count: number;
    pending: number;
    verified: number;
    rejected: number;
  }>;
  top_items: Array<{
    id: number;
    name: string;
    category: string;
    report_count: number;
    pending_count: number;
    avg_priority: number;
  }>;
  top_categories: Array<{
    category: string;
    report_count: number;
    unique_items: number;
    avg_priority: number;
  }>;
  store_performance: Array<{
    id: number;
    name: string;
    report_count: number;
    pending_count: number;
    verified_count: number;
    avg_priority: number;
  }>;
  hourly_distribution: Array<{
    hour: number;
    count: number;
  }>;
}

interface WeeklyInsights {
  period: {
    start: string;
    end: string;
  };
  summary: {
    total_reports: number;
    pending_reports: number;
    verified_reports: number;
    avg_daily_reports: number;
  };
  daily_trends: Array<{
    date: string;
    report_count: number;
    pending_count: number;
    verified_count: number;
    avg_priority: number;
  }>;
  top_issues: Array<{
    issue_type: string;
    count: number;
    pending: number;
    verified: number;
  }>;
  top_items: Array<{
    id: number;
    name: string;
    category: string;
    report_count: number;
    pending_count: number;
    avg_priority: number;
  }>;
  category_trends: Array<{
    category: string;
    report_count: number;
    unique_items: number;
    avg_priority: number;
    pending_count: number;
  }>;
  store_comparison: Array<{
    id: number;
    name: string;
    report_count: number;
    pending_count: number;
    verified_count: number;
    avg_priority: number;
  }>;
  response_time_trends: Array<{
    date: string;
    avg_response_minutes: number;
    verified_count: number;
  }>;
}

const glassCardStyle: React.CSSProperties = {
  background: 'rgba(255, 255, 255, 0.1)',
  backdropFilter: 'blur(30px) saturate(200%)',
  WebkitBackdropFilter: 'blur(30px) saturate(200%)',
  border: '1px solid rgba(255, 255, 255, 0.15)',
  borderRadius: '20px',
  padding: '1.5rem',
  boxShadow: '0 8px 32px rgba(0, 0, 0, 0.15), 0 1px 0 rgba(255, 255, 255, 0.1) inset',
};

export default function Insights() {
  const [view, setView] = useState<'daily' | 'weekly'>('daily');
  const [dailyData, setDailyData] = useState<DailyInsights | null>(null);
  const [weeklyData, setWeeklyData] = useState<WeeklyInsights | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchInsights();
  }, [view]);

  const fetchInsights = async () => {
    setLoading(true);
    setError('');
    try {
      if (view === 'daily') {
        const response = await api.get('/analytics/daily');
        setDailyData(response.data);
      } else {
        const response = await api.get('/analytics/weekly');
        setWeeklyData(response.data);
      }
    } catch (err: any) {
      console.error('Error fetching insights:', err);
      const errorMessage = err.response?.data?.error || err.response?.data?.details || err.message || 'Failed to fetch insights';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const formatIssueType = (type: string) => {
    return type.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
  };

  const getPriorityColor = (priority: number) => {
    if (priority >= 80) return '#e74c3c';
    if (priority >= 60) return '#f39c12';
    return '#3498db';
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '3rem', color: 'rgba(255, 255, 255, 0.7)' }}>
        Loading insights...
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ 
        padding: '2rem', 
        background: 'rgba(255, 71, 87, 0.2)',
        backdropFilter: 'blur(10px)',
        border: '1px solid rgba(255, 71, 87, 0.3)',
        borderRadius: '12px',
        color: '#ff6b7a',
      }}>
        {error}
      </div>
    );
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
        <h1 style={{ 
          fontSize: 'clamp(1.5rem, 5vw, 2rem)',
          background: 'linear-gradient(135deg, #00d4ff 0%, #ffffff 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          backgroundClip: 'text',
          fontWeight: '800',
        }}>
          Areas of Opportunity
        </h1>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button
            onClick={() => setView('daily')}
            style={{
              padding: '0.75rem 1.5rem',
              background: view === 'daily' 
                ? 'rgba(0, 212, 255, 0.2)' 
                : 'rgba(255, 255, 255, 0.08)',
              backdropFilter: 'blur(20px) saturate(180%)',
              WebkitBackdropFilter: 'blur(20px) saturate(180%)',
              border: view === 'daily' 
                ? '1px solid rgba(0, 212, 255, 0.4)' 
                : '1px solid rgba(255, 255, 255, 0.18)',
              color: 'white',
              borderRadius: '12px',
              cursor: 'pointer',
              fontWeight: '600',
              transition: 'all 0.3s ease',
            }}
          >
            Daily
          </button>
          <button
            onClick={() => setView('weekly')}
            style={{
              padding: '0.75rem 1.5rem',
              background: view === 'weekly' 
                ? 'rgba(0, 212, 255, 0.2)' 
                : 'rgba(255, 255, 255, 0.08)',
              backdropFilter: 'blur(20px) saturate(180%)',
              WebkitBackdropFilter: 'blur(20px) saturate(180%)',
              border: view === 'weekly' 
                ? '1px solid rgba(0, 212, 255, 0.4)' 
                : '1px solid rgba(255, 255, 255, 0.18)',
              color: 'white',
              borderRadius: '12px',
              cursor: 'pointer',
              fontWeight: '600',
              transition: 'all 0.3s ease',
            }}
          >
            Weekly
          </button>
        </div>
      </div>

      {view === 'daily' && dailyData && (
        <div style={{ display: 'grid', gap: '1.5rem' }}>
          {/* Summary Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
            <div style={glassCardStyle}>
              <div style={{ fontSize: '0.9rem', color: 'rgba(255, 255, 255, 0.7)', marginBottom: '0.5rem' }}>Total Reports</div>
              <div style={{ fontSize: '2rem', fontWeight: '700', color: 'white' }}>{dailyData.summary.total_reports}</div>
            </div>
            <div style={glassCardStyle}>
              <div style={{ fontSize: '0.9rem', color: 'rgba(255, 255, 255, 0.7)', marginBottom: '0.5rem' }}>Pending</div>
              <div style={{ fontSize: '2rem', fontWeight: '700', color: '#f39c12' }}>{dailyData.summary.pending_reports}</div>
            </div>
            <div style={glassCardStyle}>
              <div style={{ fontSize: '0.9rem', color: 'rgba(255, 255, 255, 0.7)', marginBottom: '0.5rem' }}>Verified</div>
              <div style={{ fontSize: '2rem', fontWeight: '700', color: '#27ae60' }}>{dailyData.summary.verified_reports}</div>
            </div>
            <div style={glassCardStyle}>
              <div style={{ fontSize: '0.9rem', color: 'rgba(255, 255, 255, 0.7)', marginBottom: '0.5rem' }}>Avg Response</div>
              <div style={{ fontSize: '2rem', fontWeight: '700', color: 'white' }}>
                {Math.round(dailyData.summary.avg_response_minutes)}m
              </div>
            </div>
          </div>

          {/* Top Issues */}
          <div style={glassCardStyle}>
            <h2 style={{ fontSize: '1.25rem', fontWeight: '700', color: 'white', marginBottom: '1rem' }}>
              Top Issue Types Today
            </h2>
            <div style={{ display: 'grid', gap: '0.75rem' }}>
              {dailyData.top_issues.map((issue, idx) => (
                <div key={idx} style={{ 
                  display: 'flex', 
                  justifyContent: 'space-between', 
                  alignItems: 'center',
                  padding: '0.75rem',
                  background: 'rgba(255, 255, 255, 0.05)',
                  borderRadius: '12px',
                }}>
                  <div>
                    <div style={{ fontWeight: '600', color: 'white' }}>{formatIssueType(issue.issue_type)}</div>
                    <div style={{ fontSize: '0.85rem', color: 'rgba(255, 255, 255, 0.6)', marginTop: '0.25rem' }}>
                      {issue.pending} pending • {issue.verified} verified
                    </div>
                  </div>
                  <div style={{ fontSize: '1.5rem', fontWeight: '700', color: '#00d4ff' }}>{issue.count}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Top Problem Items */}
          <div style={glassCardStyle}>
            <h2 style={{ fontSize: '1.25rem', fontWeight: '700', color: 'white', marginBottom: '1rem' }}>
              Top Problem Items Today
            </h2>
            <div style={{ display: 'grid', gap: '0.75rem' }}>
              {dailyData.top_items.slice(0, 5).map((item) => (
                <div key={item.id} style={{ 
                  display: 'flex', 
                  justifyContent: 'space-between', 
                  alignItems: 'center',
                  padding: '0.75rem',
                  background: 'rgba(255, 255, 255, 0.05)',
                  borderRadius: '12px',
                }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: '600', color: 'white' }}>{item.name}</div>
                    <div style={{ fontSize: '0.85rem', color: 'rgba(255, 255, 255, 0.6)', marginTop: '0.25rem' }}>
                      {item.category} • {item.pending_count} pending
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: '1.25rem', fontWeight: '700', color: '#00d4ff' }}>{item.report_count}</div>
                      <div style={{ fontSize: '0.75rem', color: 'rgba(255, 255, 255, 0.6)' }}>reports</div>
                    </div>
                    <div style={{
                      padding: '0.5rem 0.75rem',
                      background: getPriorityColor(item.avg_priority),
                      borderRadius: '8px',
                      fontSize: '0.85rem',
                      fontWeight: '600',
                      color: 'white',
                    }}>
                      P{Math.round(item.avg_priority)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Top Categories */}
          <div style={glassCardStyle}>
            <h2 style={{ fontSize: '1.25rem', fontWeight: '700', color: 'white', marginBottom: '1rem' }}>
              Problem Categories Today
            </h2>
            <div style={{ display: 'grid', gap: '0.75rem' }}>
              {dailyData.top_categories.map((cat, idx) => (
                <div key={idx} style={{ 
                  display: 'flex', 
                  justifyContent: 'space-between', 
                  alignItems: 'center',
                  padding: '0.75rem',
                  background: 'rgba(255, 255, 255, 0.05)',
                  borderRadius: '12px',
                }}>
                  <div>
                    <div style={{ fontWeight: '600', color: 'white' }}>{cat.category}</div>
                    <div style={{ fontSize: '0.85rem', color: 'rgba(255, 255, 255, 0.6)', marginTop: '0.25rem' }}>
                      {cat.unique_items} unique items
                    </div>
                  </div>
                  <div style={{ fontSize: '1.5rem', fontWeight: '700', color: '#00d4ff' }}>{cat.report_count}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Store Performance */}
          <div style={glassCardStyle}>
            <h2 style={{ fontSize: '1.25rem', fontWeight: '700', color: 'white', marginBottom: '1rem' }}>
              Store Performance Today
            </h2>
            <div style={{ display: 'grid', gap: '0.75rem' }}>
              {dailyData.store_performance.map((store) => (
                <div key={store.id} style={{ 
                  padding: '0.75rem',
                  background: 'rgba(255, 255, 255, 0.05)',
                  borderRadius: '12px',
                }}>
                  <div style={{ fontWeight: '600', color: 'white', marginBottom: '0.5rem' }}>{store.name}</div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.5rem', fontSize: '0.85rem' }}>
                    <div>
                      <div style={{ color: 'rgba(255, 255, 255, 0.6)' }}>Total</div>
                      <div style={{ color: 'white', fontWeight: '600' }}>{store.report_count}</div>
                    </div>
                    <div>
                      <div style={{ color: 'rgba(255, 255, 255, 0.6)' }}>Pending</div>
                      <div style={{ color: '#f39c12', fontWeight: '600' }}>{store.pending_count}</div>
                    </div>
                    <div>
                      <div style={{ color: 'rgba(255, 255, 255, 0.6)' }}>Verified</div>
                      <div style={{ color: '#27ae60', fontWeight: '600' }}>{store.verified_count}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {view === 'weekly' && weeklyData && (
        <div style={{ display: 'grid', gap: '1.5rem' }}>
          {/* Summary Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
            <div style={glassCardStyle}>
              <div style={{ fontSize: '0.9rem', color: 'rgba(255, 255, 255, 0.7)', marginBottom: '0.5rem' }}>Total Reports</div>
              <div style={{ fontSize: '2rem', fontWeight: '700', color: 'white' }}>{weeklyData.summary.total_reports}</div>
            </div>
            <div style={glassCardStyle}>
              <div style={{ fontSize: '0.9rem', color: 'rgba(255, 255, 255, 0.7)', marginBottom: '0.5rem' }}>Avg Daily</div>
              <div style={{ fontSize: '2rem', fontWeight: '700', color: 'white' }}>{weeklyData.summary.avg_daily_reports}</div>
            </div>
            <div style={glassCardStyle}>
              <div style={{ fontSize: '0.9rem', color: 'rgba(255, 255, 255, 0.7)', marginBottom: '0.5rem' }}>Pending</div>
              <div style={{ fontSize: '2rem', fontWeight: '700', color: '#f39c12' }}>{weeklyData.summary.pending_reports}</div>
            </div>
            <div style={glassCardStyle}>
              <div style={{ fontSize: '0.9rem', color: 'rgba(255, 255, 255, 0.7)', marginBottom: '0.5rem' }}>Verified</div>
              <div style={{ fontSize: '2rem', fontWeight: '700', color: '#27ae60' }}>{weeklyData.summary.verified_reports}</div>
            </div>
          </div>

          {/* Daily Trends */}
          <div style={glassCardStyle}>
            <h2 style={{ fontSize: '1.25rem', fontWeight: '700', color: 'white', marginBottom: '1rem' }}>
              Daily Trends (Last 7 Days)
            </h2>
            <div style={{ display: 'grid', gap: '0.75rem' }}>
              {weeklyData.daily_trends.map((day) => (
                <div key={day.date} style={{ 
                  padding: '0.75rem',
                  background: 'rgba(255, 255, 255, 0.05)',
                  borderRadius: '12px',
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                    <div style={{ fontWeight: '600', color: 'white' }}>
                      {new Date(day.date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                    </div>
                    <div style={{ fontSize: '1.25rem', fontWeight: '700', color: '#00d4ff' }}>{day.report_count}</div>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.5rem', fontSize: '0.85rem' }}>
                    <div>
                      <div style={{ color: 'rgba(255, 255, 255, 0.6)' }}>Pending</div>
                      <div style={{ color: '#f39c12', fontWeight: '600' }}>{day.pending_count}</div>
                    </div>
                    <div>
                      <div style={{ color: 'rgba(255, 255, 255, 0.6)' }}>Verified</div>
                      <div style={{ color: '#27ae60', fontWeight: '600' }}>{day.verified_count}</div>
                    </div>
                    <div>
                      <div style={{ color: 'rgba(255, 255, 255, 0.6)' }}>Avg Priority</div>
                      <div style={{ color: 'white', fontWeight: '600' }}>{Math.round(day.avg_priority)}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Top Issues */}
          <div style={glassCardStyle}>
            <h2 style={{ fontSize: '1.25rem', fontWeight: '700', color: 'white', marginBottom: '1rem' }}>
              Top Issue Types This Week
            </h2>
            <div style={{ display: 'grid', gap: '0.75rem' }}>
              {weeklyData.top_issues.map((issue, idx) => (
                <div key={idx} style={{ 
                  display: 'flex', 
                  justifyContent: 'space-between', 
                  alignItems: 'center',
                  padding: '0.75rem',
                  background: 'rgba(255, 255, 255, 0.05)',
                  borderRadius: '12px',
                }}>
                  <div>
                    <div style={{ fontWeight: '600', color: 'white' }}>{formatIssueType(issue.issue_type)}</div>
                    <div style={{ fontSize: '0.85rem', color: 'rgba(255, 255, 255, 0.6)', marginTop: '0.25rem' }}>
                      {issue.pending} pending • {issue.verified} verified
                    </div>
                  </div>
                  <div style={{ fontSize: '1.5rem', fontWeight: '700', color: '#00d4ff' }}>{issue.count}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Category Trends */}
          <div style={glassCardStyle}>
            <h2 style={{ fontSize: '1.25rem', fontWeight: '700', color: 'white', marginBottom: '1rem' }}>
              Category Trends
            </h2>
            <div style={{ display: 'grid', gap: '0.75rem' }}>
              {weeklyData.category_trends.map((cat, idx) => (
                <div key={idx} style={{ 
                  display: 'flex', 
                  justifyContent: 'space-between', 
                  alignItems: 'center',
                  padding: '0.75rem',
                  background: 'rgba(255, 255, 255, 0.05)',
                  borderRadius: '12px',
                }}>
                  <div>
                    <div style={{ fontWeight: '600', color: 'white' }}>{cat.category}</div>
                    <div style={{ fontSize: '0.85rem', color: 'rgba(255, 255, 255, 0.6)', marginTop: '0.25rem' }}>
                      {cat.unique_items} items • {cat.pending_count} pending
                    </div>
                  </div>
                  <div style={{ fontSize: '1.5rem', fontWeight: '700', color: '#00d4ff' }}>{cat.report_count}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Store Comparison */}
          <div style={glassCardStyle}>
            <h2 style={{ fontSize: '1.25rem', fontWeight: '700', color: 'white', marginBottom: '1rem' }}>
              Store Comparison
            </h2>
            <div style={{ display: 'grid', gap: '0.75rem' }}>
              {weeklyData.store_comparison.map((store) => (
                <div key={store.id} style={{ 
                  padding: '0.75rem',
                  background: 'rgba(255, 255, 255, 0.05)',
                  borderRadius: '12px',
                }}>
                  <div style={{ fontWeight: '600', color: 'white', marginBottom: '0.5rem' }}>{store.name}</div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.5rem', fontSize: '0.85rem' }}>
                    <div>
                      <div style={{ color: 'rgba(255, 255, 255, 0.6)' }}>Total</div>
                      <div style={{ color: 'white', fontWeight: '600' }}>{store.report_count}</div>
                    </div>
                    <div>
                      <div style={{ color: 'rgba(255, 255, 255, 0.6)' }}>Pending</div>
                      <div style={{ color: '#f39c12', fontWeight: '600' }}>{store.pending_count}</div>
                    </div>
                    <div>
                      <div style={{ color: 'rgba(255, 255, 255, 0.6)' }}>Verified</div>
                      <div style={{ color: '#27ae60', fontWeight: '600' }}>{store.verified_count}</div>
                    </div>
                    <div>
                      <div style={{ color: 'rgba(255, 255, 255, 0.6)' }}>Avg Priority</div>
                      <div style={{ color: 'white', fontWeight: '600' }}>{Math.round(store.avg_priority)}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

