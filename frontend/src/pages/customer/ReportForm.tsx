import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useItemsStore } from '../../stores/itemsStore';
import { useReportsStore } from '../../stores/reportsStore';
import { useAuthStore } from '../../stores/authStore';

export default function ReportForm() {
  const { itemId } = useParams<{ itemId: string }>();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [issueType, setIssueType] = useState('');
  const [locationText, setLocationText] = useState('');
  const [photo, setPhoto] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const { getItemById, selectedItem } = useItemsStore();
  const { createReport } = useReportsStore();
  const { user } = useAuthStore();
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (itemId) {
      getItemById(parseInt(itemId), 1);
    }
  }, [itemId, getItemById]);

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setPhoto(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async () => {
    if (!issueType || !photo) {
      setError('Please select an issue type and upload a photo');
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      const formData = new FormData();
      formData.append('item_id', itemId!);
      formData.append('store_id', '1');
      formData.append('issue_type', issueType);
      if (locationText) {
        formData.append('location_text', locationText);
      }
      formData.append('photo', photo);

      const reportId = await createReport(formData);
      navigate(`/my-reports?success=${reportId}`);
    } catch (err: any) {
      setError(err.message || 'Failed to submit report');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <h1 style={{ fontSize: 'clamp(1.5rem, 5vw, 2rem)' }}>Report Discrepancy</h1>
      {selectedItem && (
        <p style={{ color: '#666', marginTop: '0.5rem', fontSize: '0.95rem', wordBreak: 'break-word' }}>Item: {selectedItem.name}</p>
      )}

      {error && (
        <div style={{ marginTop: '1rem', padding: '1rem', backgroundColor: '#fee', color: '#c33', borderRadius: '4px', fontSize: '0.9rem' }}>
          {error}
        </div>
      )}

      {step === 1 && (
        <div style={{ marginTop: '2rem' }}>
          <h2 style={{ fontSize: 'clamp(1.25rem, 4vw, 1.5rem)' }}>What's the issue?</h2>
          <div style={{ display: 'grid', gap: '1rem', marginTop: '1rem' }}>
            <button
              onClick={() => { setIssueType('empty_shelf'); setStep(2); }}
              style={{
                padding: 'clamp(1.25rem, 4vw, 1.5rem)',
                backgroundColor: 'white',
                border: '2px solid #3498db',
                borderRadius: '8px',
                cursor: 'pointer',
                fontSize: 'clamp(1rem, 3vw, 1.1rem)',
                minHeight: '60px',
                textAlign: 'left',
              }}
            >
              Empty Shelf
            </button>
            <button
              onClick={() => { setIssueType('wrong_item'); setStep(2); }}
              style={{
                padding: 'clamp(1.25rem, 4vw, 1.5rem)',
                backgroundColor: 'white',
                border: '2px solid #3498db',
                borderRadius: '8px',
                cursor: 'pointer',
                fontSize: 'clamp(1rem, 3vw, 1.1rem)',
                minHeight: '60px',
                textAlign: 'left',
              }}
            >
              Wrong Item
            </button>
            <button
              onClick={() => { setIssueType('wrong_location'); setStep(2); }}
              style={{
                padding: 'clamp(1.25rem, 4vw, 1.5rem)',
                backgroundColor: 'white',
                border: '2px solid #3498db',
                borderRadius: '8px',
                cursor: 'pointer',
                fontSize: 'clamp(1rem, 3vw, 1.1rem)',
                minHeight: '60px',
                textAlign: 'left',
              }}
            >
              Wrong Location
            </button>
          </div>
        </div>
      )}

      {step === 2 && (
        <div style={{ marginTop: '2rem' }}>
          <button
            onClick={() => setStep(1)}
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
          <h2 style={{ fontSize: 'clamp(1.25rem, 4vw, 1.5rem)' }}>Add Details</h2>
          
          <div style={{ marginTop: '1rem' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>Location (optional)</label>
            <input
              type="text"
              value={locationText}
              onChange={(e) => setLocationText(e.target.value)}
              placeholder="e.g., Aisle A3, Dairy section"
              style={{ 
                width: '100%', 
                padding: '0.875rem', 
                border: '1px solid #ddd', 
                borderRadius: '4px',
                fontSize: '16px',
                minHeight: '44px',
              }}
            />
          </div>

          <div style={{ marginTop: '1.5rem' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>Photo (required)</label>
            <input
              type="file"
              accept="image/*"
              onChange={handlePhotoChange}
              capture="environment"
              style={{ 
                width: '100%', 
                padding: '0.75rem', 
                border: '1px solid #ddd', 
                borderRadius: '4px',
                fontSize: '16px',
              }}
            />
            {photoPreview && (
              <img
                src={photoPreview}
                alt="Preview"
                style={{ 
                  marginTop: '1rem', 
                  maxWidth: '100%', 
                  maxHeight: '400px', 
                  borderRadius: '8px',
                  display: 'block',
                }}
              />
            )}
          </div>

          <button
            onClick={handleSubmit}
            disabled={submitting || !photo}
            style={{
              marginTop: '2rem',
              width: '100%',
              padding: '1rem',
              backgroundColor: submitting ? '#95a5a6' : '#27ae60',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              fontSize: 'clamp(1rem, 3vw, 1.1rem)',
              cursor: submitting || !photo ? 'not-allowed' : 'pointer',
              minHeight: '44px',
              fontWeight: '500',
            }}
          >
            {submitting ? 'Submitting...' : 'Submit Report'}
          </button>
        </div>
      )}
    </div>
  );
}

