import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../stores/authStore';

interface LayoutProps {
  children: React.ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth <= 768);
      if (window.innerWidth > 768) {
        setMobileMenuOpen(false);
      }
    };

    // Close menu on escape key
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && mobileMenuOpen) {
        setMobileMenuOpen(false);
      }
    };

    window.addEventListener('resize', handleResize);
    window.addEventListener('keydown', handleEscape);
    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('keydown', handleEscape);
    };
  }, [mobileMenuOpen]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const headerStyle: React.CSSProperties = {
    background: 'rgba(20, 20, 30, 0.75)',
    backdropFilter: 'blur(20px) saturate(180%)',
    WebkitBackdropFilter: 'blur(20px) saturate(180%)',
    borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
    color: 'white',
    padding: '1rem',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    position: 'sticky',
    top: 0,
    zIndex: 100,
    boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)',
  };

  const navStyle: React.CSSProperties = {
    display: isMobile ? 'none' : 'flex',
    gap: '1rem',
    alignItems: 'center',
    flexWrap: 'wrap',
  };

  const mobileNavStyle: React.CSSProperties = {
    display: 'flex',
    flexDirection: 'column',
    position: 'fixed',
    top: 0,
    right: 0,
    bottom: 0,
    width: 'min(300px, 75vw)',
    maxWidth: '300px',
    background: 'rgba(20, 20, 30, 0.95)',
    backdropFilter: 'blur(20px) saturate(180%)',
    WebkitBackdropFilter: 'blur(20px) saturate(180%)',
    borderLeft: '1px solid rgba(255, 255, 255, 0.1)',
    padding: '1rem',
    gap: '0.5rem',
    boxShadow: '-8px 0 32px rgba(0, 0, 0, 0.5)',
    zIndex: 1000,
    overflowY: 'auto',
    transform: mobileMenuOpen ? 'translateX(0)' : 'translateX(100%)',
    transition: 'transform 0.3s ease-in-out',
    pointerEvents: mobileMenuOpen ? 'auto' : 'none',
  };

  const overlayStyle: React.CSSProperties = {
    display: mobileMenuOpen ? 'block' : 'none',
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    zIndex: 999,
    pointerEvents: mobileMenuOpen ? 'auto' : 'none',
  };

  return (
    <div style={{ 
      minHeight: '100vh', 
      display: 'flex', 
      flexDirection: 'column',
      background: 'linear-gradient(135deg, #0a0a0f 0%, #1a1a2e 50%, #16213e 100%)',
      backgroundAttachment: 'fixed',
    }}>
      <header style={headerStyle}>
        <Link 
          to="/" 
          style={{ 
            color: 'white', 
            textDecoration: 'none', 
            fontSize: 'clamp(1.2rem, 4vw, 1.5rem)', 
            fontWeight: '800',
            letterSpacing: '0.05em',
            background: 'linear-gradient(135deg, #00d4ff 0%, #5b9bd5 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
          }}
        >
          Retailer
        </Link>
        <div style={{ position: 'relative' }}>
          {/* Desktop Navigation */}
          <nav style={navStyle}>
            {user ? (
              <>
                {user.role === 'customer' && (
                  <>
                    <Link 
                      to="/search" 
                      style={{ 
                        color: 'rgba(255, 255, 255, 0.95)', 
                        textDecoration: 'none', 
                        padding: '0.5rem 1rem',
                        borderRadius: '12px',
                        transition: 'all 0.3s ease',
                        background: 'rgba(255, 255, 255, 0.08)',
                        backdropFilter: 'blur(20px) saturate(180%)',
                        WebkitBackdropFilter: 'blur(20px) saturate(180%)',
                        border: '1px solid rgba(255, 255, 255, 0.18)',
                        display: 'inline-block',
                        fontWeight: '500',
                        boxShadow: '0 4px 15px rgba(0, 0, 0, 0.1)',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.background = 'rgba(255, 255, 255, 0.15)';
                        e.currentTarget.style.borderColor = 'rgba(0, 212, 255, 0.4)';
                        e.currentTarget.style.transform = 'translateY(-2px)';
                        e.currentTarget.style.boxShadow = '0 6px 20px rgba(0, 212, 255, 0.2)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background = 'rgba(255, 255, 255, 0.08)';
                        e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.18)';
                        e.currentTarget.style.transform = 'translateY(0)';
                        e.currentTarget.style.boxShadow = '0 4px 15px rgba(0, 0, 0, 0.1)';
                      }}
                    >
                      Search
                    </Link>
                    <Link 
                      to="/my-reports" 
                      style={{ 
                        color: 'rgba(255, 255, 255, 0.95)', 
                        textDecoration: 'none', 
                        padding: '0.5rem 1rem',
                        borderRadius: '12px',
                        transition: 'all 0.3s ease',
                        background: 'rgba(255, 255, 255, 0.08)',
                        backdropFilter: 'blur(20px) saturate(180%)',
                        WebkitBackdropFilter: 'blur(20px) saturate(180%)',
                        border: '1px solid rgba(255, 255, 255, 0.18)',
                        display: 'inline-block',
                        fontWeight: '500',
                        boxShadow: '0 4px 15px rgba(0, 0, 0, 0.1)',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.background = 'rgba(255, 255, 255, 0.15)';
                        e.currentTarget.style.borderColor = 'rgba(0, 212, 255, 0.4)';
                        e.currentTarget.style.transform = 'translateY(-2px)';
                        e.currentTarget.style.boxShadow = '0 6px 20px rgba(0, 212, 255, 0.2)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background = 'rgba(255, 255, 255, 0.08)';
                        e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.18)';
                        e.currentTarget.style.transform = 'translateY(0)';
                        e.currentTarget.style.boxShadow = '0 4px 15px rgba(0, 0, 0, 0.1)';
                      }}
                    >
                      Reports
                    </Link>
                    <Link 
                      to="/rewards" 
                      style={{ 
                        color: 'rgba(255, 255, 255, 0.95)', 
                        textDecoration: 'none', 
                        padding: '0.5rem 1rem',
                        borderRadius: '12px',
                        transition: 'all 0.3s ease',
                        background: 'rgba(255, 255, 255, 0.08)',
                        backdropFilter: 'blur(20px) saturate(180%)',
                        WebkitBackdropFilter: 'blur(20px) saturate(180%)',
                        border: '1px solid rgba(255, 255, 255, 0.18)',
                        display: 'inline-block',
                        fontWeight: '500',
                        boxShadow: '0 4px 15px rgba(0, 0, 0, 0.1)',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.background = 'rgba(255, 255, 255, 0.15)';
                        e.currentTarget.style.borderColor = 'rgba(0, 212, 255, 0.4)';
                        e.currentTarget.style.transform = 'translateY(-2px)';
                        e.currentTarget.style.boxShadow = '0 6px 20px rgba(0, 212, 255, 0.2)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background = 'rgba(255, 255, 255, 0.08)';
                        e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.18)';
                        e.currentTarget.style.transform = 'translateY(0)';
                        e.currentTarget.style.boxShadow = '0 4px 15px rgba(0, 0, 0, 0.1)';
                      }}
                    >
                      Rewards
                    </Link>
                  </>
                )}
                {user.role === 'associate' && (
                  <>
                    <Link 
                      to="/associate/queue" 
                      style={{ 
                        color: 'rgba(255, 255, 255, 0.95)', 
                        textDecoration: 'none', 
                        padding: '0.5rem 1rem',
                        borderRadius: '12px',
                        transition: 'all 0.3s ease',
                        background: 'rgba(255, 255, 255, 0.08)',
                        backdropFilter: 'blur(20px) saturate(180%)',
                        WebkitBackdropFilter: 'blur(20px) saturate(180%)',
                        border: '1px solid rgba(255, 255, 255, 0.18)',
                        display: 'inline-block',
                        fontWeight: '500',
                        boxShadow: '0 4px 15px rgba(0, 0, 0, 0.1)',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.background = 'rgba(255, 255, 255, 0.15)';
                        e.currentTarget.style.borderColor = 'rgba(0, 212, 255, 0.4)';
                        e.currentTarget.style.transform = 'translateY(-2px)';
                        e.currentTarget.style.boxShadow = '0 6px 20px rgba(0, 212, 255, 0.2)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background = 'rgba(255, 255, 255, 0.08)';
                        e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.18)';
                        e.currentTarget.style.transform = 'translateY(0)';
                        e.currentTarget.style.boxShadow = '0 4px 15px rgba(0, 0, 0, 0.1)';
                      }}
                    >
                      Queue
                    </Link>
                    <Link 
                      to="/associate/insights" 
                      style={{ 
                        color: 'rgba(255, 255, 255, 0.95)', 
                        textDecoration: 'none', 
                        padding: '0.5rem 1rem',
                        borderRadius: '12px',
                        transition: 'all 0.3s ease',
                        background: 'rgba(255, 255, 255, 0.08)',
                        backdropFilter: 'blur(20px) saturate(180%)',
                        WebkitBackdropFilter: 'blur(20px) saturate(180%)',
                        border: '1px solid rgba(255, 255, 255, 0.18)',
                        display: 'inline-block',
                        fontWeight: '500',
                        boxShadow: '0 4px 15px rgba(0, 0, 0, 0.1)',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.background = 'rgba(255, 255, 255, 0.15)';
                        e.currentTarget.style.borderColor = 'rgba(0, 212, 255, 0.4)';
                        e.currentTarget.style.transform = 'translateY(-2px)';
                        e.currentTarget.style.boxShadow = '0 6px 20px rgba(0, 212, 255, 0.2)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background = 'rgba(255, 255, 255, 0.08)';
                        e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.18)';
                        e.currentTarget.style.transform = 'translateY(0)';
                        e.currentTarget.style.boxShadow = '0 4px 15px rgba(0, 0, 0, 0.1)';
                      }}
                    >
                      Insights
                    </Link>
                  </>
                )}
                {user.role === 'admin' && (
                  <Link 
                    to="/admin" 
                    style={{ 
                      color: 'rgba(255, 255, 255, 0.9)', 
                      textDecoration: 'none', 
                      padding: '0.5rem 1rem',
                      borderRadius: '8px',
                      transition: 'all 0.3s ease',
                      background: 'rgba(255, 255, 255, 0.05)',
                      border: '1px solid rgba(255, 255, 255, 0.1)',
                      display: 'inline-block',
                      fontWeight: '500',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)';
                      e.currentTarget.style.borderColor = 'rgba(0, 212, 255, 0.3)';
                      e.currentTarget.style.transform = 'translateY(-2px)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)';
                      e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.1)';
                      e.currentTarget.style.transform = 'translateY(0)';
                    }}
                  >
                    Dashboard
                  </Link>
                )}
                <span style={{ color: '#ecf0f1', fontSize: '0.9rem', padding: '0.5rem' }}>
                  {user.username || user.email.split('@')[0]}
                </span>
                <button
                  onClick={handleLogout}
                  style={{
                    background: 'rgba(255, 71, 87, 0.15)',
                    backdropFilter: 'blur(20px) saturate(180%)',
                    WebkitBackdropFilter: 'blur(20px) saturate(180%)',
                    border: '1px solid rgba(255, 71, 87, 0.3)',
                    color: 'rgba(255, 255, 255, 0.95)',
                    padding: '0.5rem 1rem',
                    borderRadius: '12px',
                    cursor: 'pointer',
                    fontSize: '0.9rem',
                    fontWeight: '600',
                    boxShadow: '0 4px 15px rgba(0, 0, 0, 0.2)',
                    transition: 'all 0.3s ease',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = 'rgba(255, 71, 87, 0.25)';
                    e.currentTarget.style.borderColor = 'rgba(255, 71, 87, 0.5)';
                    e.currentTarget.style.transform = 'translateY(-2px)';
                    e.currentTarget.style.boxShadow = '0 6px 20px rgba(255, 71, 87, 0.3)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = 'rgba(255, 71, 87, 0.15)';
                    e.currentTarget.style.borderColor = 'rgba(255, 71, 87, 0.3)';
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = '0 4px 15px rgba(0, 0, 0, 0.2)';
                  }}
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link 
                  to="/login" 
                  style={{ 
                    color: 'rgba(255, 255, 255, 0.9)', 
                    textDecoration: 'none', 
                    padding: '0.5rem 1rem',
                    borderRadius: '8px',
                    transition: 'all 0.3s ease',
                    background: 'rgba(255, 255, 255, 0.05)',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    display: 'inline-block',
                    fontWeight: '500',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)';
                    e.currentTarget.style.borderColor = 'rgba(0, 212, 255, 0.3)';
                    e.currentTarget.style.transform = 'translateY(-2px)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)';
                    e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.1)';
                    e.currentTarget.style.transform = 'translateY(0)';
                  }}
                >
                  Login
                </Link>
                <Link 
                  to="/register" 
                  style={{ 
                    color: 'rgba(255, 255, 255, 0.9)', 
                    textDecoration: 'none', 
                    padding: '0.5rem 1rem',
                    borderRadius: '8px',
                    transition: 'all 0.3s ease',
                    background: 'rgba(255, 255, 255, 0.05)',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    display: 'inline-block',
                    fontWeight: '500',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)';
                    e.currentTarget.style.borderColor = 'rgba(0, 212, 255, 0.3)';
                    e.currentTarget.style.transform = 'translateY(-2px)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)';
                    e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.1)';
                    e.currentTarget.style.transform = 'translateY(0)';
                  }}
                >
                  Register
                </Link>
              </>
            )}
          </nav>

          {/* Mobile Menu Button */}
          {isMobile && (
            <>
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                style={{
                  backgroundColor: 'transparent',
                  border: 'none',
                  color: 'white',
                  fontSize: '1.5rem',
                  cursor: 'pointer',
                  padding: '0.5rem',
                  minWidth: '44px',
                  minHeight: '44px',
                }}
                aria-label="Toggle menu"
              >
                {mobileMenuOpen ? '✕' : '☰'}
              </button>
              
              {/* Overlay */}
              <div 
                style={overlayStyle}
                onClick={() => setMobileMenuOpen(false)}
                aria-hidden="true"
              />
              
              {/* Side Drawer Menu */}
              <nav style={mobileNavStyle}>
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '1rem',
                  paddingBottom: '1rem',
                  borderBottom: '1px solid rgba(255,255,255,0.2)'
                }}>
                  <h2 style={{ 
                    color: 'white', 
                    margin: 0, 
                    fontSize: '1.25rem',
                    fontWeight: 'bold'
                  }}>
                    Menu
                  </h2>
                  <button
                    onClick={() => setMobileMenuOpen(false)}
                    style={{
                      backgroundColor: 'transparent',
                      border: 'none',
                      color: 'white',
                      fontSize: '1.5rem',
                      cursor: 'pointer',
                      padding: '0.25rem',
                      minWidth: '44px',
                      minHeight: '44px',
                    }}
                    aria-label="Close menu"
                  >
                    ✕
                  </button>
                </div>
                {user ? (
                  <>
                    {user.role === 'customer' && (
                      <>
                        <Link 
                          to="/search" 
                          onClick={() => setMobileMenuOpen(false)}
                          style={{ 
                            color: 'rgba(255, 255, 255, 0.9)', 
                            textDecoration: 'none', 
                            padding: '0.875rem',
                            display: 'block',
                            borderRadius: '12px',
                            marginBottom: '0.5rem',
                            background: 'rgba(255, 255, 255, 0.05)',
                            border: '1px solid rgba(255, 255, 255, 0.1)',
                            fontSize: '1rem',
                            fontWeight: '500',
                            wordWrap: 'break-word',
                            overflowWrap: 'break-word',
                            transition: 'all 0.3s ease',
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)';
                            e.currentTarget.style.borderColor = 'rgba(0, 212, 255, 0.3)';
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)';
                            e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.1)';
                          }}
                        >
                          Search
                        </Link>
                        <Link 
                          to="/my-reports" 
                          onClick={() => setMobileMenuOpen(false)}
                          style={{ 
                            color: 'rgba(255, 255, 255, 0.9)', 
                            textDecoration: 'none', 
                            padding: '0.875rem',
                            display: 'block',
                            borderRadius: '12px',
                            marginBottom: '0.5rem',
                            background: 'rgba(255, 255, 255, 0.05)',
                            border: '1px solid rgba(255, 255, 255, 0.1)',
                            fontSize: '1rem',
                            fontWeight: '500',
                            wordWrap: 'break-word',
                            overflowWrap: 'break-word',
                            transition: 'all 0.3s ease',
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)';
                            e.currentTarget.style.borderColor = 'rgba(0, 212, 255, 0.3)';
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)';
                            e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.1)';
                          }}
                        >
                          My Reports
                        </Link>
                        <Link 
                          to="/rewards" 
                          onClick={() => setMobileMenuOpen(false)}
                          style={{ 
                            color: 'rgba(255, 255, 255, 0.9)', 
                            textDecoration: 'none', 
                            padding: '0.875rem',
                            display: 'block',
                            borderRadius: '12px',
                            marginBottom: '0.5rem',
                            background: 'rgba(255, 255, 255, 0.05)',
                            border: '1px solid rgba(255, 255, 255, 0.1)',
                            fontSize: '1rem',
                            fontWeight: '500',
                            wordWrap: 'break-word',
                            overflowWrap: 'break-word',
                            transition: 'all 0.3s ease',
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)';
                            e.currentTarget.style.borderColor = 'rgba(0, 212, 255, 0.3)';
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)';
                            e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.1)';
                          }}
                        >
                          Rewards
                        </Link>
                      </>
                    )}
                    {user.role === 'associate' && (
                      <>
                      <Link 
                        to="/associate/queue" 
                        onClick={() => setMobileMenuOpen(false)}
                        style={{ 
                          color: 'white', 
                          textDecoration: 'none', 
                          padding: '0.75rem',
                          display: 'block',
                            borderBottom: '1px solid rgba(255,255,255,0.1)',
                            fontSize: '1rem',
                            wordWrap: 'break-word',
                            overflowWrap: 'break-word',
                        }}
                      >
                        Queue
                      </Link>
                        <Link 
                          to="/associate/insights" 
                          onClick={() => setMobileMenuOpen(false)}
                          style={{ 
                            color: 'white', 
                            textDecoration: 'none', 
                            padding: '0.75rem',
                            display: 'block',
                            borderBottom: '1px solid rgba(255,255,255,0.1)',
                            fontSize: '1rem',
                            wordWrap: 'break-word',
                            overflowWrap: 'break-word',
                          }}
                        >
                          Insights
                        </Link>
                      </>
                    )}
                    {user.role === 'admin' && (
                      <Link 
                        to="/admin" 
                        onClick={() => setMobileMenuOpen(false)}
                        style={{ 
                          color: 'white', 
                          textDecoration: 'none', 
                          padding: '0.75rem',
                          display: 'block',
                          borderBottom: '1px solid rgba(255,255,255,0.1)',
                          fontSize: '1rem',
                          wordWrap: 'break-word',
                          overflowWrap: 'break-word',
                        }}
                      >
                        Dashboard
                      </Link>
                    )}
                    <div style={{ 
                      color: '#ecf0f1', 
                      padding: '0.75rem',
                      borderBottom: '1px solid rgba(255,255,255,0.1)',
                      fontSize: '0.9rem',
                      wordWrap: 'break-word',
                      overflowWrap: 'break-word',
                    }}>
                      {user.username || user.email}
                    </div>
                    <button
                      onClick={() => {
                        handleLogout();
                        setMobileMenuOpen(false);
                      }}
                      style={{
                        background: 'rgba(255, 71, 87, 0.15)',
                        backdropFilter: 'blur(20px) saturate(180%)',
                        WebkitBackdropFilter: 'blur(20px) saturate(180%)',
                        border: '1px solid rgba(255, 71, 87, 0.3)',
                        color: 'rgba(255, 255, 255, 0.95)',
                        padding: '0.875rem',
                        borderRadius: '12px',
                        cursor: 'pointer',
                        width: '100%',
                        marginTop: '0.5rem',
                        fontWeight: '600',
                        boxShadow: '0 4px 15px rgba(0, 0, 0, 0.2)',
                        transition: 'all 0.3s ease',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.background = 'rgba(255, 71, 87, 0.25)';
                        e.currentTarget.style.borderColor = 'rgba(255, 71, 87, 0.5)';
                        e.currentTarget.style.transform = 'translateY(-2px)';
                        e.currentTarget.style.boxShadow = '0 6px 20px rgba(255, 71, 87, 0.3)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background = 'rgba(255, 71, 87, 0.15)';
                        e.currentTarget.style.borderColor = 'rgba(255, 71, 87, 0.3)';
                        e.currentTarget.style.transform = 'translateY(0)';
                        e.currentTarget.style.boxShadow = '0 4px 15px rgba(0, 0, 0, 0.2)';
                      }}
                    >
                      Logout
                    </button>
                  </>
                ) : (
                  <>
                    <Link 
                      to="/login" 
                      onClick={() => setMobileMenuOpen(false)}
                      style={{ 
                        color: 'white', 
                        textDecoration: 'none', 
                        padding: '0.75rem',
                        display: 'block',
                        borderBottom: '1px solid rgba(255,255,255,0.1)',
                        fontSize: '1rem',
                        wordWrap: 'break-word',
                        overflowWrap: 'break-word',
                      }}
                    >
                      Login
                    </Link>
                    <Link 
                      to="/register" 
                      onClick={() => setMobileMenuOpen(false)}
                      style={{ 
                        color: 'white', 
                        textDecoration: 'none', 
                        padding: '0.75rem',
                        display: 'block',
                        fontSize: '1rem',
                        wordWrap: 'break-word',
                        overflowWrap: 'break-word',
                      }}
                    >
                      Register
                    </Link>
                  </>
                )}
              </nav>
            </>
          )}
        </div>
      </header>
      <main style={{ 
        flex: 1, 
        padding: 'clamp(1rem, 4vw, 2rem)', 
        maxWidth: '1200px', 
        margin: '0 auto', 
        width: '100%',
        position: 'relative',
      }}>
        {children}
      </main>
      <footer style={{
        background: 'rgba(20, 20, 30, 0.75)',
        backdropFilter: 'blur(20px) saturate(180%)',
        WebkitBackdropFilter: 'blur(20px) saturate(180%)',
        borderTop: '1px solid rgba(255, 255, 255, 0.1)',
        color: 'rgba(255, 255, 255, 0.7)',
        padding: '1rem',
        textAlign: 'center',
        marginTop: 'auto',
        fontSize: '0.875rem',
      }}>
        SmartSense - Retail On-Hand Accuracy MVP
      </footer>
    </div>
  );
}

