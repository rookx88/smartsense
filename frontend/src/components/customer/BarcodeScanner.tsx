import { useEffect, useRef, useState } from 'react';
import { BrowserMultiFormatReader } from '@zxing/library';

interface BarcodeScannerProps {
  onScan: (barcode: string) => void;
  onClose: () => void;
}

export default function BarcodeScanner({ onScan, onClose }: BarcodeScannerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [error, setError] = useState<string>('');
  const [isScanning, setIsScanning] = useState(false);
  const [manualEntry, setManualEntry] = useState(false);
  const [manualBarcode, setManualBarcode] = useState('');
  const codeReaderRef = useRef<BrowserMultiFormatReader | null>(null);

  useEffect(() => {
    let isMounted = true;
    const codeReader = new BrowserMultiFormatReader();
    codeReaderRef.current = codeReader;

    const startScanning = async () => {
      try {
        setIsScanning(true);
        setError('');

        // Get available video input devices
        let videoInputDevices;
        try {
          videoInputDevices = await codeReader.listVideoInputDevices();
        } catch (listError: any) {
          console.error('Error listing devices:', listError);
          // Try to proceed with undefined deviceId - browser will prompt for camera
          videoInputDevices = [];
        }
        
        if (videoInputDevices.length === 0) {
          // Try to use default camera (undefined deviceId)
          console.log('No devices listed, trying default camera...');
        }

        // Use the first available camera (or rear camera if available)
        const selectedDeviceId = videoInputDevices.length > 0
          ? (videoInputDevices.find(device => 
              device.label.toLowerCase().includes('back') || 
              device.label.toLowerCase().includes('rear') ||
              device.label.toLowerCase().includes('environment')
            )?.deviceId || videoInputDevices[0].deviceId)
          : undefined;

        if (videoRef.current) {
          // Start decoding from video device
          codeReader.decodeFromVideoDevice(
            selectedDeviceId,
            videoRef.current,
            (result, error) => {
              if (!isMounted) return;
              
              if (result) {
                const barcode = result.getText();
                console.log('Barcode scanned:', barcode);
                if (codeReaderRef.current) {
                  codeReaderRef.current.reset();
                }
                onScan(barcode);
                setIsScanning(false);
              }
              if (error) {
                // These errors are normal during scanning - they just mean no barcode detected yet
                // Don't show them in the UI
                const normalErrors = [
                  'NotFoundException',
                  'NoPictureException',
                  'FormatException',
                  'ChecksumException',
                ];
                
                // Also ignore errors that mention "No MultiFormat Readers" or similar scanning messages
                const errorMessage = error.message || '';
                const isNormalScanningError = normalErrors.includes(error.name) ||
                  errorMessage.includes('No MultiFormat Readers') ||
                  errorMessage.includes('No readers') ||
                  errorMessage.includes('unable to detect') ||
                  errorMessage.includes('detect the code');
                
                // Only show actual camera/permission errors, not scanning errors
                if (!isNormalScanningError && isMounted) {
                  // Only set error for real camera/permission issues
                  if (error.name === 'NotAllowedError' || error.name === 'PermissionDeniedError' || 
                      error.name === 'NotFoundError' || error.name === 'NotReadableError' ||
                      error.name === 'DevicesNotFoundError' || error.name === 'TrackStartError') {
                    setError(`Scanning error: ${error.message}`);
                  }
                  // Log other errors but don't show them in UI
                  else {
                    console.log('Scanning attempt (normal):', error.name);
                  }
                }
              }
            }
          );
        }
      } catch (err: any) {
        console.error('Camera error:', err);
        if (!isMounted) return;
        
        if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
          setError('Camera permission denied. Please allow camera access and try again.');
        } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
          setError('No camera found. Please ensure your device has a camera.');
        } else if (err.name === 'NotReadableError' || err.name === 'TrackStartError') {
          setError('Camera is already in use by another application.');
        } else {
          setError(err.message || 'Failed to access camera. Please try again.');
        }
        setIsScanning(false);
      }
    };

    startScanning();

    // Cleanup on unmount
    return () => {
      isMounted = false;
      if (codeReaderRef.current) {
        try {
          codeReaderRef.current.reset();
        } catch (e) {
          console.error('Error resetting scanner:', e);
        }
        codeReaderRef.current = null;
      }
    };
  }, [onScan]);

  const handleClose = () => {
    if (codeReaderRef.current) {
      codeReaderRef.current.reset();
    }
    onClose();
  };

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.9)',
      zIndex: 1000,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
    }}>
      <div style={{
        width: '100%',
        maxWidth: '500px',
        padding: '1rem',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
      }}>
        <button
          onClick={handleClose}
          style={{
            alignSelf: 'flex-end',
            backgroundColor: 'rgba(255, 255, 255, 0.2)',
            color: 'white',
            border: 'none',
            borderRadius: '50%',
            width: '44px',
            height: '44px',
            fontSize: '1.5rem',
            cursor: 'pointer',
            marginBottom: '1rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
          aria-label="Close scanner"
        >
          ✕
        </button>

        <div style={{
          position: 'relative',
          width: '100%',
          maxWidth: '400px',
          aspectRatio: '1',
          borderRadius: '8px',
          overflow: 'hidden',
          border: '2px solid white',
        }}>
          <video
            ref={videoRef}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              transform: 'scaleX(-1)', // Mirror the video for better UX
            }}
            playsInline
            muted
            autoPlay
          />
          {/* Scanning overlay */}
          <div style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: '80%',
            height: '80%',
            border: '2px solid #27ae60',
            borderRadius: '8px',
            boxShadow: '0 0 0 9999px rgba(0, 0, 0, 0.5)',
            pointerEvents: 'none',
          }} />
        </div>

        {error && (
          <div style={{
            marginTop: '1rem',
            padding: '1rem',
            backgroundColor: '#e74c3c',
            color: 'white',
            borderRadius: '8px',
            textAlign: 'center',
            maxWidth: '400px',
            fontSize: '0.9rem',
          }}>
            {error}
          </div>
        )}

        {!error && !manualEntry && (
          <p style={{
            marginTop: '1rem',
            color: 'white',
            textAlign: 'center',
            fontSize: '1rem',
          }}>
            Point your camera at a barcode
          </p>
        )}

        {error && (
          <button
            onClick={() => setManualEntry(true)}
            style={{
              marginTop: '1rem',
              padding: '0.875rem 1.5rem',
              backgroundColor: '#3498db',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              fontSize: '0.95rem',
              cursor: 'pointer',
              minHeight: '44px',
            }}
          >
            Enter Barcode Manually
          </button>
        )}

        {manualEntry && (
          <div style={{
            marginTop: '1.5rem',
            width: '100%',
            maxWidth: '400px',
            display: 'flex',
            flexDirection: 'column',
            gap: '1rem',
          }}>
            <input
              type="text"
              value={manualBarcode}
              onChange={(e) => setManualBarcode(e.target.value)}
              placeholder="Enter barcode"
              style={{
                padding: '0.875rem',
                border: '1px solid #ddd',
                borderRadius: '4px',
                fontSize: '16px',
                minHeight: '44px',
                textAlign: 'center',
              }}
              autoFocus
              onKeyPress={(e) => {
                if (e.key === 'Enter' && manualBarcode.trim()) {
                  onScan(manualBarcode.trim());
                }
              }}
            />
            <button
              onClick={() => {
                if (manualBarcode.trim()) {
                  onScan(manualBarcode.trim());
                }
              }}
              disabled={!manualBarcode.trim()}
              style={{
                padding: '0.875rem 2rem',
                backgroundColor: manualBarcode.trim() ? '#27ae60' : '#95a5a6',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                fontSize: '1rem',
                cursor: manualBarcode.trim() ? 'pointer' : 'not-allowed',
                minHeight: '44px',
              }}
            >
              Search
            </button>
          </div>
        )}

        <button
          onClick={handleClose}
          style={{
            marginTop: '1.5rem',
            padding: '0.875rem 2rem',
            backgroundColor: '#e74c3c',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            fontSize: '1rem',
            cursor: 'pointer',
            minHeight: '44px',
          }}
        >
          Cancel
        </button>
      </div>
    </div>
  );
}

