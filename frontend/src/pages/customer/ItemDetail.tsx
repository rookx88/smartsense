import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useItemsStore } from '../../stores/itemsStore';
import { api } from '../../services/api';

export default function ItemDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { getItemById, selectedItem, loading } = useItemsStore();
  const [storeId] = useState(1); // In MVP, use first store
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth <= 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    if (id) {
      getItemById(parseInt(id), storeId);
    }
  }, [id, storeId, getItemById]);

  if (loading) {
    return <div>Loading...</div>;
  }

  if (!selectedItem) {
    return <div>Item not found</div>;
  }

  return (
    <div>
      <button
        onClick={() => navigate(-1)}
        style={{
          marginBottom: '1rem',
          padding: '0.75rem 1rem',
          backgroundColor: '#95a5a6',
          color: 'white',
          border: 'none',
          borderRadius: '4px',
          cursor: 'pointer',
          fontSize: '1rem',
          minHeight: '44px',
        }}
      >
        ← Back
      </button>
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', 
        gap: 'clamp(1rem, 4vw, 2rem)' 
      }}>
        <div>
          <h1 style={{ fontSize: 'clamp(1.5rem, 5vw, 2rem)', wordBreak: 'break-word' }}>{selectedItem.name}</h1>
          <p style={{ color: '#666', marginTop: '0.5rem', fontSize: '0.95rem' }}>Barcode: {selectedItem.barcode}</p>
          {selectedItem.category && (
            <p style={{ color: '#666', fontSize: '0.95rem' }}>Category: {selectedItem.category}</p>
          )}
          {selectedItem.brand && (
            <p style={{ color: '#666', fontSize: '0.95rem' }}>Brand: {selectedItem.brand}</p>
          )}
          {selectedItem.description && (
            <p style={{ marginTop: '1rem', fontSize: '0.95rem' }}>{selectedItem.description}</p>
          )}
        </div>
        <div>
          {selectedItem.store_info && (
            <div style={{ 
              padding: 'clamp(1rem, 3vw, 1.5rem)', 
              backgroundColor: 'white', 
              borderRadius: '8px', 
              boxShadow: '0 2px 4px rgba(0,0,0,0.1)' 
            }}>
              <h2 style={{ fontSize: 'clamp(1.25rem, 4vw, 1.5rem)' }}>Store Information</h2>
              <p style={{ marginTop: '1rem', fontSize: '0.95rem' }}>
                <strong>On Hand:</strong> {selectedItem.store_info.on_hand}
              </p>
              <p style={{ fontSize: '0.95rem' }}>
                <strong>Confidence:</strong> {selectedItem.store_info.confidence}%
              </p>
              {selectedItem.store_info.expected_location && (
                <p style={{ fontSize: '0.95rem' }}>
                  <strong>Location:</strong> Aisle {selectedItem.store_info.expected_location.aisle}, 
                  {selectedItem.store_info.expected_location.section}
                </p>
              )}
            </div>
          )}
          <button
            onClick={() => navigate(`/report/${selectedItem.id}`)}
            style={{
              marginTop: '1.5rem',
              width: '100%',
              padding: '1rem',
              backgroundColor: '#e74c3c',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              fontSize: 'clamp(1rem, 3vw, 1.1rem)',
              cursor: 'pointer',
              minHeight: '44px',
              fontWeight: '500',
            }}
          >
            Report Discrepancy
          </button>
        </div>
      </div>
    </div>
  );
}

