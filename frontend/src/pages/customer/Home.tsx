import { Link } from 'react-router-dom';
import { useAuthStore } from '../../stores/authStore';

export default function Home() {
  const { user } = useAuthStore();

  if (!user) {
    return (
      <div style={{ textAlign: 'center', padding: 'clamp(2rem, 5vh, 4rem) 1rem' }}>
        <h1 style={{ 
          fontSize: 'clamp(1.75rem, 6vw, 2.5rem)',
          background: 'linear-gradient(135deg, #00d4ff 0%, #ffffff 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          backgroundClip: 'text',
          fontWeight: '800',
          marginBottom: '1rem',
        }}>
          Welcome to SmartSense
        </h1>
        <p style={{ 
          marginTop: '1rem', 
          fontSize: 'clamp(1rem, 3vw, 1.2rem)', 
          padding: '0 1rem',
          color: 'rgba(255, 255, 255, 0.7)',
          lineHeight: '1.6',
        }}>
          Help improve retail on-hand accuracy by reporting shelf discrepancies
        </p>
        <div style={{ marginTop: '3rem', display: 'flex', flexDirection: 'column', gap: '1rem', alignItems: 'center', padding: '0 1rem' }}>
          <Link
            to="/register"
            style={{
              width: '100%',
              maxWidth: '320px',
              padding: '1rem 2rem',
              background: 'linear-gradient(135deg, #00d4ff 0%, #5b9bd5 100%)',
              color: 'white',
              textDecoration: 'none',
              borderRadius: '12px',
              textAlign: 'center',
              fontSize: '1.1rem',
              fontWeight: '700',
              minHeight: '52px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 8px 24px rgba(0, 212, 255, 0.3)',
              transition: 'all 0.3s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.boxShadow = '0 12px 32px rgba(0, 212, 255, 0.4)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 8px 24px rgba(0, 212, 255, 0.3)';
            }}
          >
            Get Started
          </Link>
          <Link
            to="/login"
            style={{
              width: '100%',
              maxWidth: '320px',
              padding: '1rem 2rem',
              background: 'rgba(255, 255, 255, 0.05)',
              backdropFilter: 'blur(20px) saturate(180%)',
              WebkitBackdropFilter: 'blur(20px) saturate(180%)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              color: 'white',
              textDecoration: 'none',
              borderRadius: '12px',
              textAlign: 'center',
              fontSize: '1.1rem',
              fontWeight: '600',
              minHeight: '52px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'all 0.3s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)';
              e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.2)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)';
              e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.1)';
            }}
          >
            Login
          </Link>
        </div>
      </div>
    );
  }

  const glassCardStyle: React.CSSProperties = {
    background: 'rgba(255, 255, 255, 0.1)',
    backdropFilter: 'blur(30px) saturate(200%)',
    WebkitBackdropFilter: 'blur(30px) saturate(200%)',
    border: '1px solid rgba(255, 255, 255, 0.15)',
    borderRadius: '20px',
    padding: 'clamp(1.5rem, 4vw, 2rem)',
    textDecoration: 'none',
    color: 'white',
    display: 'block',
    minHeight: '140px',
    boxShadow: '0 8px 32px rgba(0, 0, 0, 0.15), 0 1px 0 rgba(255, 255, 255, 0.1) inset',
    transition: 'all 0.3s ease',
    position: 'relative',
    overflow: 'hidden',
  };

  const cardHoverStyle = {
    transform: 'translateY(-8px)',
    boxShadow: '0 12px 40px rgba(0, 0, 0, 0.2), 0 1px 0 rgba(255, 255, 255, 0.15) inset',
    borderColor: 'rgba(0, 212, 255, 0.4)',
    background: 'rgba(255, 255, 255, 0.15)',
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
        Welcome, {user.username || user.email.split('@')[0]}!
      </h1>
      <p style={{ color: 'rgba(255, 255, 255, 0.6)', marginBottom: '2rem', fontSize: '1rem' }}>
        Your retail intelligence dashboard
      </p>
      <div style={{ marginTop: '2rem', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(280px, 100%), 1fr))', gap: '1.5rem' }}>
        <Link
          to="/search"
          style={glassCardStyle}
          onMouseEnter={(e) => {
            Object.assign(e.currentTarget.style, cardHoverStyle);
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = '0 8px 32px rgba(0, 0, 0, 0.15), 0 1px 0 rgba(255, 255, 255, 0.1) inset';
            e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.15)';
            e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)';
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
            <div style={{
              width: '48px',
              height: '48px',
              borderRadius: '12px',
              background: 'linear-gradient(135deg, #00d4ff 0%, #5b9bd5 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '1.5rem',
            }}>
              🔍
            </div>
            <h2 style={{ fontSize: 'clamp(1.25rem, 4vw, 1.5rem)', margin: 0, color: 'white', fontWeight: '700' }}>Search Items</h2>
          </div>
          <p style={{ marginTop: '0.5rem', color: 'rgba(255, 255, 255, 0.7)', fontSize: '0.95rem', lineHeight: '1.6' }}>
            Find items and report discrepancies
          </p>
        </Link>
        <Link
          to="/my-reports"
          style={glassCardStyle}
          onMouseEnter={(e) => {
            Object.assign(e.currentTarget.style, cardHoverStyle);
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = '0 8px 32px rgba(0, 0, 0, 0.15), 0 1px 0 rgba(255, 255, 255, 0.1) inset';
            e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.15)';
            e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)';
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
            <div style={{
              width: '48px',
              height: '48px',
              borderRadius: '12px',
              background: 'linear-gradient(135deg, #f39c12 0%, #e67e22 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '1.5rem',
            }}>
              📋
            </div>
            <h2 style={{ fontSize: 'clamp(1.25rem, 4vw, 1.5rem)', margin: 0, color: 'white', fontWeight: '700' }}>My Reports</h2>
          </div>
          <p style={{ marginTop: '0.5rem', color: 'rgba(255, 255, 255, 0.7)', fontSize: '0.95rem', lineHeight: '1.6' }}>
            View your submitted reports
          </p>
        </Link>
        <Link
          to="/rewards"
          style={glassCardStyle}
          onMouseEnter={(e) => {
            Object.assign(e.currentTarget.style, cardHoverStyle);
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = '0 8px 32px rgba(0, 0, 0, 0.15), 0 1px 0 rgba(255, 255, 255, 0.1) inset';
            e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.15)';
            e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)';
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
            <div style={{
              width: '48px',
              height: '48px',
              borderRadius: '12px',
              background: 'linear-gradient(135deg, #27ae60 0%, #2ecc71 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '1.5rem',
            }}>
              ⭐
            </div>
            <h2 style={{ fontSize: 'clamp(1.25rem, 4vw, 1.5rem)', margin: 0, color: 'white', fontWeight: '700' }}>Rewards</h2>
          </div>
          <p style={{ marginTop: '0.5rem', color: 'rgba(255, 255, 255, 0.7)', fontSize: '0.95rem', lineHeight: '1.6' }}>
            Points: <strong style={{ color: '#00d4ff' }}>{user.total_points}</strong> | Trust: <strong style={{ color: '#00d4ff' }}>{user.trust_score}</strong>
          </p>
        </Link>
      </div>
    </div>
  );
}

