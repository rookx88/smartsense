import { useEffect, useState } from 'react';
import { useReportsStore } from '../../stores/reportsStore';

const isMobile = () => window.innerWidth <= 768;

export default function MyReports() {
  const { reports, fetchMyReports, loading } = useReportsStore();
  const [filter, setFilter] = useState<string>('all');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadReports = async () => {
      try {
        setError(null);
        await fetchMyReports();
      } catch (err: any) {
        console.error('Error fetching reports:', err);
        setError(err.message || 'Failed to load reports');
      }
    };
    loadReports();
  }, [fetchMyReports]);

  const filteredReports = filter === 'all'
    ? reports
    : reports.filter(r => r.status === filter);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'verified': return '#27ae60';
      case 'rejected': return '#e74c3c';
      case 'pending': return '#f39c12';
      default: return '#95a5a6';
    }
  };

  return (
    <div>
      <h1 style={{ 
        fontSize: 'clamp(1.5rem, 5vw, 2rem)',
        color: 'white',
        fontWeight: '700',
        marginBottom: '0.5rem',
        background: 'linear-gradient(135deg, #00d4ff 0%, #ffffff 100%)',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
        backgroundClip: 'text',
      }}>
        My Reports
      </h1>
      
      <div style={{ 
        marginTop: '1rem', 
        display: 'flex', 
        gap: '0.5rem',
        flexWrap: 'wrap',
      }}>
        <button
          onClick={() => setFilter('all')}
          style={{
            padding: '0.75rem 1rem',
            background: filter === 'all' 
              ? 'rgba(0, 212, 255, 0.2)' 
              : 'rgba(255, 255, 255, 0.08)',
            backdropFilter: 'blur(20px) saturate(180%)',
            WebkitBackdropFilter: 'blur(20px) saturate(180%)',
            color: 'white',
            border: filter === 'all' 
              ? '1px solid rgba(0, 212, 255, 0.4)' 
              : '1px solid rgba(255, 255, 255, 0.18)',
            borderRadius: '12px',
            cursor: 'pointer',
            fontSize: '0.95rem',
            minHeight: '44px',
            flex: '1 1 auto',
            minWidth: '80px',
            fontWeight: '600',
            transition: 'all 0.3s ease',
            boxShadow: '0 4px 15px rgba(0, 0, 0, 0.1)',
          }}
          onMouseEnter={(e) => {
            if (filter !== 'all') {
              e.currentTarget.style.background = 'rgba(255, 255, 255, 0.12)';
              e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.25)';
            }
          }}
          onMouseLeave={(e) => {
            if (filter !== 'all') {
              e.currentTarget.style.background = 'rgba(255, 255, 255, 0.08)';
              e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.18)';
            }
          }}
        >
          All
        </button>
        <button
          onClick={() => setFilter('pending')}
          style={{
            padding: '0.75rem 1rem',
            background: filter === 'pending' 
              ? 'rgba(243, 156, 18, 0.2)' 
              : 'rgba(255, 255, 255, 0.08)',
            backdropFilter: 'blur(20px) saturate(180%)',
            WebkitBackdropFilter: 'blur(20px) saturate(180%)',
            color: 'white',
            border: filter === 'pending' 
              ? '1px solid rgba(243, 156, 18, 0.4)' 
              : '1px solid rgba(255, 255, 255, 0.18)',
            borderRadius: '12px',
            cursor: 'pointer',
            fontSize: '0.95rem',
            minHeight: '44px',
            flex: '1 1 auto',
            minWidth: '80px',
            fontWeight: '600',
            transition: 'all 0.3s ease',
            boxShadow: '0 4px 15px rgba(0, 0, 0, 0.1)',
          }}
          onMouseEnter={(e) => {
            if (filter !== 'pending') {
              e.currentTarget.style.background = 'rgba(255, 255, 255, 0.12)';
              e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.25)';
            }
          }}
          onMouseLeave={(e) => {
            if (filter !== 'pending') {
              e.currentTarget.style.background = 'rgba(255, 255, 255, 0.08)';
              e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.18)';
            }
          }}
        >
          Pending
        </button>
        <button
          onClick={() => setFilter('verified')}
          style={{
            padding: '0.75rem 1rem',
            background: filter === 'verified' 
              ? 'rgba(39, 174, 96, 0.2)' 
              : 'rgba(255, 255, 255, 0.08)',
            backdropFilter: 'blur(20px) saturate(180%)',
            WebkitBackdropFilter: 'blur(20px) saturate(180%)',
            color: 'white',
            border: filter === 'verified' 
              ? '1px solid rgba(39, 174, 96, 0.4)' 
              : '1px solid rgba(255, 255, 255, 0.18)',
            borderRadius: '12px',
            cursor: 'pointer',
            fontSize: '0.95rem',
            minHeight: '44px',
            flex: '1 1 auto',
            minWidth: '80px',
            fontWeight: '600',
            transition: 'all 0.3s ease',
            boxShadow: '0 4px 15px rgba(0, 0, 0, 0.1)',
          }}
          onMouseEnter={(e) => {
            if (filter !== 'verified') {
              e.currentTarget.style.background = 'rgba(255, 255, 255, 0.12)';
              e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.25)';
            }
          }}
          onMouseLeave={(e) => {
            if (filter !== 'verified') {
              e.currentTarget.style.background = 'rgba(255, 255, 255, 0.08)';
              e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.18)';
            }
          }}
        >
          Verified
        </button>
        <button
          onClick={() => setFilter('rejected')}
          style={{
            padding: '0.75rem 1rem',
            background: filter === 'rejected' 
              ? 'rgba(255, 71, 87, 0.2)' 
              : 'rgba(255, 255, 255, 0.08)',
            backdropFilter: 'blur(20px) saturate(180%)',
            WebkitBackdropFilter: 'blur(20px) saturate(180%)',
            color: 'white',
            border: filter === 'rejected' 
              ? '1px solid rgba(255, 71, 87, 0.4)' 
              : '1px solid rgba(255, 255, 255, 0.18)',
            borderRadius: '12px',
            cursor: 'pointer',
            fontSize: '0.95rem',
            minHeight: '44px',
            flex: '1 1 auto',
            minWidth: '80px',
            fontWeight: '600',
            transition: 'all 0.3s ease',
            boxShadow: '0 4px 15px rgba(0, 0, 0, 0.1)',
          }}
          onMouseEnter={(e) => {
            if (filter !== 'rejected') {
              e.currentTarget.style.background = 'rgba(255, 255, 255, 0.12)';
              e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.25)';
            }
          }}
          onMouseLeave={(e) => {
            if (filter !== 'rejected') {
              e.currentTarget.style.background = 'rgba(255, 255, 255, 0.08)';
              e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.18)';
            }
          }}
        >
          Rejected
        </button>
      </div>

      {error && (
        <div style={{ 
          marginTop: '2rem', 
          padding: '1rem', 
          background: 'rgba(255, 71, 87, 0.2)',
          backdropFilter: 'blur(10px)',
          WebkitBackdropFilter: 'blur(10px)',
          border: '1px solid rgba(255, 71, 87, 0.3)',
          color: '#ff6b7a',
          borderRadius: '12px',
        }}>
          Error: {error}
        </div>
      )}
      
      {loading ? (
        <div style={{ 
          marginTop: '2rem', 
          color: 'rgba(255, 255, 255, 0.7)',
          textAlign: 'center',
          padding: '2rem',
        }}>
          Loading...
        </div>
      ) : filteredReports.length === 0 ? (
        <div style={{ 
          marginTop: '2rem', 
          padding: '2rem', 
          textAlign: 'center', 
          background: 'rgba(255, 255, 255, 0.05)',
          backdropFilter: 'blur(20px) saturate(180%)',
          WebkitBackdropFilter: 'blur(20px) saturate(180%)',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          borderRadius: '20px',
          color: 'rgba(255, 255, 255, 0.7)',
        }}>
          {reports.length === 0 ? 'No reports found' : `No ${filter === 'all' ? '' : filter} reports found`}
        </div>
      ) : (
        <div style={{ marginTop: '2rem', display: 'grid', gap: '1.5rem' }}>
          {filteredReports.map((report) => (
            <div
              key={report.id}
              style={{
                padding: '1.5rem',
                background: 'rgba(255, 255, 255, 0.1)',
                backdropFilter: 'blur(30px) saturate(200%)',
                WebkitBackdropFilter: 'blur(30px) saturate(200%)',
                border: '1px solid rgba(255, 255, 255, 0.15)',
                borderRadius: '20px',
                boxShadow: '0 8px 32px rgba(0, 0, 0, 0.15), 0 1px 0 rgba(255, 255, 255, 0.1) inset',
                transition: 'all 0.3s ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-4px)';
                e.currentTarget.style.boxShadow = '0 12px 40px rgba(0, 0, 0, 0.2), 0 1px 0 rgba(255, 255, 255, 0.15) inset';
                e.currentTarget.style.borderColor = 'rgba(0, 212, 255, 0.4)';
                e.currentTarget.style.background = 'rgba(255, 255, 255, 0.15)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 8px 32px rgba(0, 0, 0, 0.15), 0 1px 0 rgba(255, 255, 255, 0.1) inset';
                e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.15)';
                e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)';
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', flexWrap: 'wrap', gap: '1rem' }}>
                <div style={{ flex: 1, minWidth: '200px' }}>
                  <h3 style={{ color: 'white', margin: 0, fontWeight: '700', fontSize: '1.1rem' }}>{report.item.name}</h3>
                  <p style={{ color: 'rgba(255, 255, 255, 0.6)', marginTop: '0.5rem', fontSize: '0.9rem' }}>
                    {report.store.name} • {report.issue_type.replace('_', ' ')}
                  </p>
                  <p style={{ color: 'rgba(255, 255, 255, 0.5)', fontSize: '0.85rem', marginTop: '0.5rem' }}>
                    Submitted: {new Date(report.created_at).toLocaleDateString()}
                  </p>
                  {report.reward_issued && (
                    <p style={{ 
                      color: '#00d4ff', 
                      marginTop: '0.75rem', 
                      fontWeight: '700',
                      fontSize: '1rem',
                    }}>
                      +{report.reward_issued} points
                    </p>
                  )}
                </div>
                <span
                  style={{
                    padding: '0.5rem 1rem',
                    background: `linear-gradient(135deg, ${getStatusColor(report.status)} 0%, ${getStatusColor(report.status)}dd 100%)`,
                    color: 'white',
                    borderRadius: '12px',
                    fontSize: '0.85rem',
                    textTransform: 'capitalize',
                    fontWeight: '600',
                    boxShadow: `0 4px 15px ${getStatusColor(report.status)}40`,
                    whiteSpace: 'nowrap',
                  }}
                >
                  {report.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

