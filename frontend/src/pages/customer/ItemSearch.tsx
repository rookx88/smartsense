import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useItemsStore } from '../../stores/itemsStore';
import BarcodeScanner from '../../components/customer/BarcodeScanner';

export default function ItemSearch() {
  const [query, setQuery] = useState('');
  const [showScanner, setShowScanner] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);
  const { search, searchResults, loading, getItemByBarcode } = useItemsStore();
  const navigate = useNavigate();

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth <= 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    try {
      await search(query);
    } catch (error: any) {
      alert(error.message || 'Search failed');
    }
  };

  const handleBarcodeScanned = async (barcode: string) => {
    setShowScanner(false);
    try {
      // Try to get item directly by barcode first
      try {
        await getItemByBarcode(barcode);
        // If successful, navigate to the item
        setTimeout(() => {
          const store = useItemsStore.getState();
          if (store.selectedItem) {
            navigate(`/items/${store.selectedItem.id}`);
          }
        }, 100);
      } catch {
        // If direct lookup fails, try search
        await search(barcode);
        // If search returns exactly one result, navigate to it
        setTimeout(() => {
          const store = useItemsStore.getState();
          if (store.searchResults.length === 1) {
            navigate(`/items/${store.searchResults[0].id}`);
          }
        }, 200);
      }
    } catch (error: any) {
      alert(error.message || 'Item not found');
    }
  };

  const handleOpenScanner = () => {
    setShowScanner(true);
  };

  return (
    <div>
      {showScanner && (
        <BarcodeScanner
          onScan={handleBarcodeScanned}
          onClose={() => setShowScanner(false)}
        />
      )}
      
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
        Search Items
      </h1>
      <form onSubmit={handleSearch} style={{ 
        marginTop: '1.5rem', 
        display: 'flex', 
        flexDirection: isMobile ? 'column' : 'row',
        gap: '0.75rem' 
      }}>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by name or barcode..."
          style={{ 
            flex: 1, 
            padding: '0.875rem 1rem', 
            background: 'rgba(255, 255, 255, 0.1)',
            backdropFilter: 'blur(30px) saturate(200%)',
            WebkitBackdropFilter: 'blur(30px) saturate(200%)',
            border: '1px solid rgba(255, 255, 255, 0.15)',
            borderRadius: '12px',
            fontSize: '16px',
            minHeight: '52px',
            color: 'white',
            outline: 'none',
            transition: 'all 0.3s ease',
          }}
          onFocus={(e) => {
            e.currentTarget.style.borderColor = 'rgba(0, 212, 255, 0.5)';
            e.currentTarget.style.background = 'rgba(255, 255, 255, 0.15)';
          }}
          onBlur={(e) => {
            e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.15)';
            e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)';
          }}
        />
        <div style={{ 
          display: 'flex', 
          gap: '0.75rem',
          width: isMobile ? '100%' : 'auto',
        }}>
          <button
            type="submit"
            disabled={loading}
            style={{
              flex: isMobile ? 1 : 'none',
              padding: isMobile ? '0.875rem 1rem' : '0.875rem 1.5rem',
              background: loading 
                ? 'rgba(255, 255, 255, 0.08)' 
                : 'rgba(0, 212, 255, 0.15)',
              backdropFilter: 'blur(20px) saturate(180%)',
              WebkitBackdropFilter: 'blur(20px) saturate(180%)',
              border: loading 
                ? '1px solid rgba(255, 255, 255, 0.1)' 
                : '1px solid rgba(0, 212, 255, 0.3)',
              color: 'white',
              borderRadius: '12px',
              cursor: loading ? 'not-allowed' : 'pointer',
              fontSize: isMobile ? '0.95rem' : '1rem',
              fontWeight: '600',
              minHeight: '52px',
              whiteSpace: 'nowrap',
              boxShadow: '0 4px 15px rgba(0, 0, 0, 0.2)',
              transition: 'all 0.3s ease',
            }}
            onMouseEnter={(e) => {
              if (!loading) {
                e.currentTarget.style.background = 'rgba(0, 212, 255, 0.25)';
                e.currentTarget.style.borderColor = 'rgba(0, 212, 255, 0.5)';
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = '0 6px 20px rgba(0, 212, 255, 0.3)';
              }
            }}
            onMouseLeave={(e) => {
              if (!loading) {
                e.currentTarget.style.background = 'rgba(0, 212, 255, 0.15)';
                e.currentTarget.style.borderColor = 'rgba(0, 212, 255, 0.3)';
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 4px 15px rgba(0, 0, 0, 0.2)';
              }
            }}
          >
            {loading ? 'Searching...' : 'Search'}
          </button>
          <button
            type="button"
            onClick={handleOpenScanner}
            disabled={showScanner}
            style={{
              flex: isMobile ? 1 : 'none',
              padding: isMobile ? '0.875rem 0.75rem' : '0.875rem 1.5rem',
              background: showScanner 
                ? 'rgba(255, 255, 255, 0.08)' 
                : 'rgba(39, 174, 96, 0.15)',
              backdropFilter: 'blur(20px) saturate(180%)',
              WebkitBackdropFilter: 'blur(20px) saturate(180%)',
              border: showScanner 
                ? '1px solid rgba(255, 255, 255, 0.1)' 
                : '1px solid rgba(39, 174, 96, 0.3)',
              color: 'white',
              borderRadius: '12px',
              cursor: showScanner ? 'not-allowed' : 'pointer',
              fontSize: isMobile ? '0.9rem' : '1rem',
              fontWeight: '600',
              minHeight: '52px',
              whiteSpace: isMobile ? 'normal' : 'nowrap',
              boxShadow: '0 4px 15px rgba(0, 0, 0, 0.2)',
              transition: 'all 0.3s ease',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.5rem',
            }}
            onMouseEnter={(e) => {
              if (!showScanner) {
                e.currentTarget.style.background = 'rgba(39, 174, 96, 0.25)';
                e.currentTarget.style.borderColor = 'rgba(39, 174, 96, 0.5)';
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = '0 6px 20px rgba(39, 174, 96, 0.3)';
              }
            }}
            onMouseLeave={(e) => {
              if (!showScanner) {
                e.currentTarget.style.background = 'rgba(39, 174, 96, 0.15)';
                e.currentTarget.style.borderColor = 'rgba(39, 174, 96, 0.3)';
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 4px 15px rgba(0, 0, 0, 0.2)';
              }
            }}
          >
            <span style={{ fontSize: '1.2rem' }}>📷</span>
            {isMobile ? 'Scan' : 'Scan Barcode'}
          </button>
        </div>
      </form>

      {loading && (
        <div style={{ 
          marginTop: '2rem', 
          textAlign: 'center', 
          color: 'rgba(255, 255, 255, 0.7)',
          padding: '2rem',
        }}>
          Searching...
        </div>
      )}

      {!loading && searchResults.length === 0 && query && (
        <div style={{ 
          marginTop: '2rem', 
          padding: '2rem', 
          textAlign: 'center', 
          background: 'rgba(255, 255, 255, 0.1)',
          backdropFilter: 'blur(30px) saturate(200%)',
          WebkitBackdropFilter: 'blur(30px) saturate(200%)',
          border: '1px solid rgba(255, 255, 255, 0.15)',
          borderRadius: '20px',
        }}>
          <p style={{ color: 'rgba(255, 255, 255, 0.9)', fontSize: '1rem' }}>No items found for "{query}"</p>
          <p style={{ color: 'rgba(255, 255, 255, 0.6)', fontSize: '0.9rem', marginTop: '0.5rem' }}>
            Try searching for: "milk", "bananas", "coca cola", or a barcode like "1234567890123"
          </p>
        </div>
      )}

      {searchResults.length > 0 && (
        <div style={{ marginTop: '2rem' }}>
          <h2 style={{ 
            fontSize: 'clamp(1.25rem, 4vw, 1.5rem)',
            color: 'white',
            fontWeight: '700',
            marginBottom: '1rem',
          }}>
            Results ({searchResults.length})
          </h2>
          <div style={{ display: 'grid', gap: '1rem', marginTop: '1rem' }}>
            {searchResults.map((item) => (
              <div
                key={item.id}
                onClick={() => navigate(`/items/${item.id}`)}
                style={{
                  padding: '1.25rem',
                  background: 'rgba(255, 255, 255, 0.1)',
                  backdropFilter: 'blur(30px) saturate(200%)',
                  WebkitBackdropFilter: 'blur(30px) saturate(200%)',
                  border: '1px solid rgba(255, 255, 255, 0.15)',
                  borderRadius: '20px',
                  boxShadow: '0 8px 32px rgba(0, 0, 0, 0.15), 0 1px 0 rgba(255, 255, 255, 0.1) inset',
                  cursor: 'pointer',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  minHeight: '70px',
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
                <div style={{ flex: 1, minWidth: 0 }}>
                  <h3 style={{ 
                    fontSize: 'clamp(1rem, 3vw, 1.1rem)', 
                    wordBreak: 'break-word',
                    color: 'white',
                    fontWeight: '600',
                    margin: 0,
                  }}>
                    {item.name}
                  </h3>
                  <p style={{ 
                    color: 'rgba(255, 255, 255, 0.6)', 
                    marginTop: '0.5rem', 
                    fontSize: '0.9rem', 
                    wordBreak: 'break-word' 
                  }}>
                    {item.barcode} {item.category && `• ${item.category}`}
                  </p>
                </div>
                <span style={{ 
                  color: '#00d4ff', 
                  fontSize: '1.5rem', 
                  marginLeft: '1rem', 
                  flexShrink: 0 
                }}>
                  →
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

