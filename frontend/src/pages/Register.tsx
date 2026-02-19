import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore';

export default function Register() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [error, setError] = useState('');
  const { register, loading } = useAuthStore();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await register(email, password, username);
      navigate('/');
    } catch (err: any) {
      setError(err.message || 'Registration failed');
    }
  };

  const inputStyle = {
    width: '100%', 
    padding: '0.875rem', 
    background: 'rgba(255, 255, 255, 0.1)',
    backdropFilter: 'blur(30px) saturate(200%)',
    WebkitBackdropFilter: 'blur(30px) saturate(200%)',
    border: '1px solid rgba(255, 255, 255, 0.15)', 
    borderRadius: '12px',
    fontSize: '16px',
    color: 'white',
    outline: 'none',
    transition: 'all 0.3s ease',
  };

  return (
    <div style={{ 
      maxWidth: '420px', 
      margin: 'clamp(2rem, 5vh, 4rem) auto', 
      padding: 'clamp(2rem, 4vw, 2.5rem)', 
      background: 'rgba(255, 255, 255, 0.1)',
      backdropFilter: 'blur(30px) saturate(200%)',
      WebkitBackdropFilter: 'blur(30px) saturate(200%)',
      border: '1px solid rgba(255, 255, 255, 0.15)',
      borderRadius: '24px', 
      boxShadow: '0 8px 32px rgba(0, 0, 0, 0.15), 0 1px 0 rgba(255, 255, 255, 0.1) inset',
      width: 'calc(100% - 2rem)',
    }}>
      <h1 style={{ 
        marginBottom: '1.5rem', 
        textAlign: 'center', 
        fontSize: 'clamp(1.5rem, 5vw, 2rem)',
        background: 'linear-gradient(135deg, #00d4ff 0%, #ffffff 100%)',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
        backgroundClip: 'text',
        fontWeight: '800',
      }}>
        Register
      </h1>
      {error && (
        <div style={{ 
          color: '#ff6b7a', 
          marginBottom: '1rem', 
          padding: '0.75rem', 
          background: 'rgba(255, 71, 87, 0.2)',
          backdropFilter: 'blur(10px)',
          WebkitBackdropFilter: 'blur(10px)',
          border: '1px solid rgba(255, 71, 87, 0.3)',
          borderRadius: '12px', 
          fontSize: '0.9rem' 
        }}>
          {error}
        </div>
      )}
      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: '1.25rem' }}>
          <label style={{ 
            display: 'block', 
            marginBottom: '0.5rem', 
            fontWeight: '600',
            color: 'rgba(255, 255, 255, 0.9)',
            fontSize: '0.95rem',
          }}>
            Email
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            style={inputStyle}
            onFocus={(e) => {
              e.currentTarget.style.borderColor = 'rgba(0, 212, 255, 0.5)';
              e.currentTarget.style.background = 'rgba(255, 255, 255, 0.15)';
            }}
            onBlur={(e) => {
              e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.15)';
              e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)';
            }}
          />
        </div>
        <div style={{ marginBottom: '1.25rem' }}>
          <label style={{ 
            display: 'block', 
            marginBottom: '0.5rem', 
            fontWeight: '600',
            color: 'rgba(255, 255, 255, 0.9)',
            fontSize: '0.95rem',
          }}>
            Username (optional)
          </label>
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            style={inputStyle}
            onFocus={(e) => {
              e.currentTarget.style.borderColor = 'rgba(0, 212, 255, 0.5)';
              e.currentTarget.style.background = 'rgba(255, 255, 255, 0.15)';
            }}
            onBlur={(e) => {
              e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.15)';
              e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)';
            }}
          />
        </div>
        <div style={{ marginBottom: '1.5rem' }}>
          <label style={{ 
            display: 'block', 
            marginBottom: '0.5rem', 
            fontWeight: '600',
            color: 'rgba(255, 255, 255, 0.9)',
            fontSize: '0.95rem',
          }}>
            Password
          </label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={6}
            style={inputStyle}
            onFocus={(e) => {
              e.currentTarget.style.borderColor = 'rgba(0, 212, 255, 0.5)';
              e.currentTarget.style.background = 'rgba(255, 255, 255, 0.15)';
            }}
            onBlur={(e) => {
              e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.15)';
              e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)';
            }}
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          style={{
            width: '100%',
            padding: '0.875rem',
            background: loading 
              ? 'rgba(255, 255, 255, 0.08)' 
              : 'rgba(39, 174, 96, 0.15)',
            backdropFilter: 'blur(20px) saturate(180%)',
            WebkitBackdropFilter: 'blur(20px) saturate(180%)',
            border: loading 
              ? '1px solid rgba(255, 255, 255, 0.1)' 
              : '1px solid rgba(39, 174, 96, 0.3)',
            color: 'white',
            borderRadius: '12px',
            cursor: loading ? 'not-allowed' : 'pointer',
            fontSize: '1rem',
            fontWeight: '700',
            minHeight: '52px',
            boxShadow: '0 4px 15px rgba(0, 0, 0, 0.2)',
            transition: 'all 0.3s ease',
          }}
          onMouseEnter={(e) => {
            if (!loading) {
              e.currentTarget.style.background = 'rgba(39, 174, 96, 0.25)';
              e.currentTarget.style.borderColor = 'rgba(39, 174, 96, 0.5)';
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.boxShadow = '0 6px 20px rgba(39, 174, 96, 0.3)';
            }
          }}
          onMouseLeave={(e) => {
            if (!loading) {
              e.currentTarget.style.background = 'rgba(39, 174, 96, 0.15)';
              e.currentTarget.style.borderColor = 'rgba(39, 174, 96, 0.3)';
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 4px 15px rgba(0, 0, 0, 0.2)';
            }
          }}
        >
          {loading ? 'Registering...' : 'Register'}
        </button>
      </form>
      <p style={{ 
        marginTop: '1.5rem', 
        textAlign: 'center', 
        fontSize: '0.9rem',
        color: 'rgba(255, 255, 255, 0.7)',
      }}>
        Already have an account? <Link to="/login" style={{ 
          color: '#00d4ff', 
          fontWeight: '600',
          textDecoration: 'none',
        }}>Login</Link>
      </p>
    </div>
  );
}

