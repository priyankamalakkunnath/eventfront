import { useLayoutEffect, useRef, useState, useEffect } from 'react';
import { Html5Qrcode } from 'html5-qrcode';

function QRCodeScanner({ 
  onClose, 
  onScanSuccess, 
  title = 'QR Code Scanner',
  useBackCamera = true,
  autoStart = true,
  showSuccessScreen = false  // Changed default to false for faster workflow
}) {
  const scannerRef = useRef(null);
  const html5QrCodeRef = useRef(null);
  const isScanningRef = useRef(false);
  const scannerIdRef = useRef(`qr-reader-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`);
  
  const [isScanning, setIsScanning] = useState(false);
  const [scanResult, setScanResult] = useState(null);
  const [error, setError] = useState('');
  const [notification, setNotification] = useState({ show: false, message: '', type: 'success' });

  // Cleanup on unmount
  useLayoutEffect(() => {
    console.log('📹 QRCodeScanner component mounted')
    return () => {
      console.log('📹 QRCodeScanner component unmounting')
      cleanupScanner();
    };
  }, []);

  // Auto-start scanner
  useEffect(() => {
    if (autoStart && !isScanningRef.current && !html5QrCodeRef.current) {
      const timer = setTimeout(() => {
        if (scannerRef.current && !isScanningRef.current) {
          startScanning();
        }
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [autoStart]);

  const cleanupScanner = () => {
    try {
      if (html5QrCodeRef.current) {
        const scanner = html5QrCodeRef.current;
        const element = scannerRef.current;
        
        // Stop all video streams
        if (element) {
          const videos = element.querySelectorAll('video');
          videos.forEach(video => {
            try {
              if (video.srcObject) {
                const stream = video.srcObject;
                if (stream instanceof MediaStream) {
                  stream.getTracks().forEach(track => track.stop());
                }
                video.srcObject = null;
              }
              video.pause();
              video.src = '';
              video.load();
            } catch (e) {
              // Ignore video cleanup errors
            }
          });
        }
        
        // Stop scanner
        if (isScanningRef.current) {
          try {
            scanner.stop().catch(() => {});
          } catch (e) {
            // Ignore stop errors
          }
          isScanningRef.current = false;
        }
        
        // Clear scanner DOM
        if (element && element.parentNode) {
          try {
            const children = Array.from(element.children);
            children.forEach(child => {
              try {
                const videos = child.querySelectorAll('video');
                videos.forEach(video => {
                  try {
                    if (video.srcObject) {
                      video.srcObject.getTracks().forEach(track => track.stop());
                      video.srcObject = null;
                    }
                  } catch (e) {}
                });
                if (child.parentNode === element) {
                  element.removeChild(child);
                }
              } catch (e) {}
            });
            
            try {
              scanner.clear();
            } catch (e) {}
          } catch (e) {}
        }
      }
      html5QrCodeRef.current = null;
      isScanningRef.current = false;
    } catch (e) {
      // Ignore all errors during cleanup
    }
  };

  const showNotification = (message, type = 'success') => {
    setNotification({ show: true, message, type });
    setTimeout(() => {
      setNotification({ show: false, message: '', type: 'success' });
    }, 3000);
  };

  const startScanning = async () => {
    try {
      if (isScanningRef.current) return;

      // Clean up any existing scanner
      if (html5QrCodeRef.current) {
        cleanupScanner();
        await new Promise(resolve => setTimeout(resolve, 200));
      }
      
      setError('');
      setScanResult(null);

      if (!scannerRef.current) {
        setError('Scanner element not found');
        return;
      }

      // Set element ID
      const elementId = scannerIdRef.current;
      scannerRef.current.id = elementId;

      await new Promise(resolve => setTimeout(resolve, 100));

      // Verify element exists
      const element = document.getElementById(elementId);
      if (!element) {
        setError('Scanner element not found after initialization');
        return;
      }

      // Create scanner instance
      const html5QrCode = new Html5Qrcode(elementId);
      html5QrCodeRef.current = html5QrCode;

      // Get available cameras
      const devices = await Html5Qrcode.getCameras();
      
      if (devices && devices.length > 0) {
        // Select camera (back camera for scanning QR codes, front for selfies)
        let cameraId = devices[0].id;
        
        // Try to find back camera if requested
        if (useBackCamera && devices.length > 1) {
          const backCamera = devices.find(device => 
            device.label.toLowerCase().includes('back') ||
            device.label.toLowerCase().includes('rear') ||
            device.label.toLowerCase().includes('environment')
          );
          if (backCamera) {
            cameraId = backCamera.id;
          }
        }
        
        await html5QrCode.start(
          cameraId,
          {
            fps: 10,
            qrbox: function(viewfinderWidth, viewfinderHeight) {
              let width = viewfinderWidth || 400;
              let height = viewfinderHeight || 400;
              
              width = Math.max(width, 300);
              height = Math.max(height, 300);
              
              const minEdgeSize = Math.min(width, height);
              let qrboxSize = Math.floor(minEdgeSize * 0.75);
              qrboxSize = Math.max(qrboxSize, 200);
              qrboxSize = Math.min(qrboxSize, minEdgeSize - 20);
              
              return {
                width: qrboxSize,
                height: qrboxSize
              };
            },
            aspectRatio: 1.0,
            videoConstraints: {
              facingMode: useBackCamera ? "environment" : "user"
            }
          },
          (decodedText, decodedResult) => {
            // Success callback
            if (decodedText && decodedText.trim()) {
              handleScanSuccess(decodedText, decodedResult);
            }
          },
          (errorMessage) => {
            // Error callback - suppress common scanning errors
            if (
              errorMessage.includes('video surface') ||
              errorMessage.includes('QR code parse error') ||
              errorMessage.includes('NotFoundException') ||
              errorMessage.includes('No QR code found')
            ) {
              return; // Silently ignore expected scanning errors
            }
          }
        );

        isScanningRef.current = true;
        setIsScanning(true);
        console.log('✅ Scanner started successfully');
      } else {
        setError('No camera found. Please ensure your device has a camera.');
      }
    } catch (err) {
      console.error('Error starting scanner:', err);
      setError('Failed to start camera. Please check permissions.');
      html5QrCodeRef.current = null;
      isScanningRef.current = false;
      setIsScanning(false);
    }
  };

  const stopScanning = async () => {
    try {
      if (html5QrCodeRef.current && isScanningRef.current) {
        await html5QrCodeRef.current.stop();
        isScanningRef.current = false;
        setIsScanning(false);
      }
      await new Promise(resolve => setTimeout(resolve, 150));
      if (html5QrCodeRef.current && scannerRef.current) {
        const element = scannerRef.current;
        const videos = element.querySelectorAll('video');
        videos.forEach(video => {
          try {
            if (video.srcObject) {
              video.srcObject.getTracks().forEach(track => track.stop());
              video.srcObject = null;
            }
            video.pause();
          } catch (e) {}
        });
        
        html5QrCodeRef.current.clear();
        html5QrCodeRef.current = null;
      }
      setScanResult(null);
    } catch (err) {
      html5QrCodeRef.current = null;
      isScanningRef.current = false;
      setIsScanning(false);
    }
  };

  const handleScanSuccess = async (decodedText, decodedResult) => {
    console.log('🎯 QR Code detected:', decodedText);
    
    // Visual feedback
    if (scannerRef.current) {
      const scannerElement = scannerRef.current;
      scannerElement.style.border = '3px solid #4caf50';
      scannerElement.style.boxShadow = '0 0 20px #4caf50';
      setTimeout(() => {
        if (scannerElement) {
          scannerElement.style.border = '2px solid rgba(76, 175, 80, 0.5)';
          scannerElement.style.boxShadow = 'none';
        }
      }, 500);
    }

    // Pause scanning while processing
    try {
      if (html5QrCodeRef.current && isScanningRef.current) {
        await html5QrCodeRef.current.pause(true);
      }
    } catch (e) {
      console.warn('Could not pause scanner:', e);
    }
    
    // Try to parse JSON
    let parsedData = null;
    try {
      parsedData = JSON.parse(decodedText);
    } catch (e) {
      parsedData = { text: decodedText };
    }

    // Show result
    if (showSuccessScreen) {
      setScanResult({
        raw: decodedText,
        parsed: parsedData,
        timestamp: new Date().toISOString()
      });
      showNotification('QR code scanned successfully!', 'success');
      
      // Stop scanner after successful scan
      try {
        if (html5QrCodeRef.current && isScanningRef.current) {
          await html5QrCodeRef.current.stop();
          isScanningRef.current = false;
          setIsScanning(false);
        }
        await new Promise(resolve => setTimeout(resolve, 200));
        if (html5QrCodeRef.current && scannerRef.current) {
          const element = scannerRef.current;
          const videos = element.querySelectorAll('video');
          videos.forEach(video => {
            try {
              if (video.srcObject) {
                video.srcObject.getTracks().forEach(track => track.stop());
                video.srcObject = null;
              }
              video.pause();
            } catch (e) {}
          });
          html5QrCodeRef.current.clear();
          html5QrCodeRef.current = null;
        }
      } catch (e) {
        html5QrCodeRef.current = null;
        isScanningRef.current = false;
        setIsScanning(false);
      }
    }

    // Call callback
    if (onScanSuccess) {
      onScanSuccess(decodedText, parsedData);
    }
  };

  const handleClose = async () => {
    await stopScanning();
    if (onClose) {
      onClose();
    }
  };

  const handleScanAgain = async () => {
    setScanResult(null);
    setError('');
    await new Promise(resolve => setTimeout(resolve, 100));
    startScanning();
  };

  return (
    <div className="qr-scanner-overlay" onClick={handleClose}>
      <div className="qr-scanner-modal" onClick={(e) => e.stopPropagation()}>
        <button className="qr-close-btn" onClick={handleClose}>×</button>

        {/* Notification */}
        {notification.show && (
          <div className={`qr-notification qr-notification-${notification.type}`}>
            <div className="qr-notification-icon">
              {notification.type === 'success' ? '✓' : '✕'}
            </div>
            <div className="qr-notification-message">{notification.message}</div>
            <button 
              className="qr-notification-close" 
              onClick={() => setNotification({ ...notification, show: false })}
            >×</button>
          </div>
        )}

        <div className="qr-scanner-header">
          <h2>{title}</h2>
          <p className="qr-scanner-subtitle">Point your camera at a QR code</p>
        </div>

        {scanResult && showSuccessScreen ? (
          <div className="qr-scan-result">
            <div className="qr-success">
              <div className="qr-success-icon">✓</div>
              <h3>QR Code Scanned!</h3>
              <div className="qr-result-data">
                <strong>Data:</strong>
                <pre>{JSON.stringify(scanResult.parsed, null, 2)}</pre>
              </div>
              <div className="qr-actions">
                <button onClick={handleScanAgain} className="qr-scan-again-btn">
                  Scan Another
                </button>
                <button onClick={handleClose} className="qr-close-modal-btn">
                  Close
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="qr-scanner-content">
            <div className="qr-scanner-wrapper">
              <div 
                className="qr-scanner-view"
                id={scannerIdRef.current} 
                ref={scannerRef}
              >
                <div 
                  className="qr-scanner-placeholder"
                  style={{ 
                    display: (isScanning || html5QrCodeRef.current) ? 'none' : 'flex'
                  }}
                >
                  <div className="qr-loading-spinner"></div>
                  <p>Starting camera...</p>
                </div>
              </div>
            </div>

            {error && (
              <div className="qr-error-message">
                {error}
                <button onClick={startScanning} className="qr-retry-btn">
                  Retry
                </button>
              </div>
            )}

            <div className="qr-scanner-controls">
              {!isScanning ? (
                <button onClick={startScanning} className="qr-start-btn">
                  {error ? 'Retry Scanner' : 'Start Scanner'}
                </button>
              ) : (
                <button onClick={stopScanning} className="qr-stop-btn">
                  Stop Scanner
                </button>
              )}
              <button onClick={handleClose} className="qr-cancel-btn">
                Close
              </button>
            </div>

            <div className="qr-scanner-instructions">
              <p>📱 Point your camera at a QR code</p>
              <p>✨ Make sure the QR code is well-lit and in focus</p>
              <p>🎯 Hold steady for automatic detection</p>
            </div>
          </div>
        )}

        <style>{`
          .qr-scanner-overlay {
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: rgba(0, 0, 0, 0.9);
            display: flex;
            justify-content: center;
            align-items: center;
            z-index: 2000;
            animation: fadeIn 0.3s ease-out;
          }

          .qr-scanner-modal {
            background: #fff;
            border-radius: 20px;
            padding: 2rem;
            max-width: 600px;
            width: 90%;
            max-height: 90vh;
            overflow-y: auto;
            box-shadow: 0 20px 60px rgba(0, 0, 0, 0.4);
            animation: slideUp 0.3s ease-out;
            position: relative;
          }

          .qr-close-btn {
            position: absolute;
            top: 1rem;
            right: 1rem;
            background: rgba(0, 0, 0, 0.1);
            color: #333;
            border: 2px solid rgba(0, 0, 0, 0.1);
            border-radius: 50%;
            width: 40px;
            height: 40px;
            font-size: 1.5rem;
            cursor: pointer;
            transition: all 0.3s ease;
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 10;
          }

          .qr-close-btn:hover {
            background: rgba(0, 0, 0, 0.2);
            transform: rotate(90deg);
          }

          .qr-scanner-header {
            text-align: center;
            margin-bottom: 2rem;
          }

          .qr-scanner-header h2 {
            color: #333;
            font-size: 2rem;
            margin: 0 0 0.5rem 0;
          }

          .qr-scanner-subtitle {
            color: #666;
            font-size: 1rem;
            margin: 0;
          }

          .qr-scanner-content {
            display: flex;
            flex-direction: column;
            gap: 1.5rem;
          }

          .qr-scanner-wrapper {
            position: relative;
            width: 100%;
          }

          .qr-scanner-view {
            width: 100%;
            min-height: 400px;
            height: 500px;
            max-height: 500px;
            border-radius: 15px;
            overflow: hidden;
            background: #000;
            border: 3px solid #4caf50;
            position: relative;
            display: flex;
            align-items: center;
            justify-content: center;
            box-shadow: 0 0 15px rgba(76, 175, 80, 0.3);
          }

          .qr-scanner-placeholder {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            min-height: 400px;
            color: #fff;
            text-align: center;
            padding: 2rem;
          }

          .qr-loading-spinner {
            width: 50px;
            height: 50px;
            border: 4px solid rgba(76, 175, 80, 0.2);
            border-top-color: #4caf50;
            border-radius: 50%;
            animation: spin 1s linear infinite;
            margin-bottom: 1rem;
          }

          .qr-scanner-controls {
            display: flex;
            gap: 1rem;
            justify-content: center;
          }

          .qr-start-btn,
          .qr-stop-btn,
          .qr-cancel-btn,
          .qr-scan-again-btn,
          .qr-close-modal-btn,
          .qr-retry-btn {
            padding: 1rem 2rem;
            border: none;
            border-radius: 10px;
            font-size: 1rem;
            font-weight: 600;
            cursor: pointer;
            transition: all 0.3s ease;
            font-family: inherit;
          }

          .qr-start-btn,
          .qr-scan-again-btn {
            background: linear-gradient(135deg, #4caf50 0%, #66bb6a 100%);
            color: white;
            flex: 1;
          }

          .qr-start-btn:hover,
          .qr-scan-again-btn:hover {
            transform: translateY(-2px);
            box-shadow: 0 10px 20px rgba(76, 175, 80, 0.4);
          }

          .qr-stop-btn {
            background: rgba(255, 0, 0, 0.2);
            color: #f44336;
            border: 2px solid rgba(255, 0, 0, 0.5);
            flex: 1;
          }

          .qr-cancel-btn,
          .qr-close-modal-btn {
            background: #e0e0e0;
            color: #333;
          }

          .qr-error-message {
            padding: 1rem;
            background: rgba(255, 0, 0, 0.1);
            color: #f44336;
            border: 1px solid rgba(255, 0, 0, 0.3);
            border-radius: 10px;
            text-align: center;
            display: flex;
            flex-direction: column;
            gap: 0.5rem;
            align-items: center;
          }

          .qr-retry-btn {
            padding: 0.5rem 1rem;
            margin-top: 0.5rem;
          }

          .qr-scanner-instructions {
            text-align: center;
            color: #666;
            font-size: 0.9rem;
            padding: 1rem;
            background: rgba(0, 0, 0, 0.05);
            border-radius: 10px;
          }

          .qr-scanner-instructions p {
            margin: 0.5rem 0;
          }

          .qr-success {
            text-align: center;
            padding: 2rem;
          }

          .qr-success-icon {
            width: 80px;
            height: 80px;
            background: #4caf50;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 3rem;
            color: white;
            margin: 0 auto 1.5rem;
            animation: scaleIn 0.5s ease-out;
          }

          .qr-success h3 {
            color: #333;
            font-size: 1.8rem;
            margin: 0 0 1rem 0;
          }

          .qr-result-data {
            background: #f5f5f5;
            border-radius: 10px;
            padding: 1rem;
            margin: 1rem 0;
            text-align: left;
          }

          .qr-result-data pre {
            margin: 0.5rem 0 0 0;
            white-space: pre-wrap;
            word-wrap: break-word;
          }

          .qr-actions {
            display: flex;
            gap: 1rem;
            margin-top: 2rem;
          }

          .qr-notification {
            position: fixed;
            top: 20px;
            right: 20px;
            background: #fff;
            border: 2px solid;
            border-radius: 12px;
            padding: 1rem 1.5rem;
            display: flex;
            align-items: center;
            gap: 1rem;
            z-index: 3000;
            min-width: 300px;
            max-width: 500px;
            box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
            animation: slideInRight 0.3s ease-out;
          }

          .qr-notification-success {
            border-color: #4caf50;
          }

          .qr-notification-error {
            border-color: #f44336;
          }

          .qr-notification-icon {
            width: 30px;
            height: 30px;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 1.2rem;
            font-weight: bold;
            flex-shrink: 0;
          }

          .qr-notification-success .qr-notification-icon {
            background: #4caf50;
            color: white;
          }

          .qr-notification-error .qr-notification-icon {
            background: #f44336;
            color: white;
          }

          .qr-notification-message {
            flex: 1;
            color: #333;
            font-size: 1rem;
          }

          .qr-notification-close {
            background: transparent;
            border: none;
            color: #666;
            font-size: 1.5rem;
            cursor: pointer;
            padding: 0;
            width: 24px;
            height: 24px;
          }

          @keyframes fadeIn {
            from { opacity: 0; }
            to { opacity: 1; }
          }

          @keyframes slideUp {
            from {
              opacity: 0;
              transform: translateY(50px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }

          @keyframes slideInRight {
            from {
              transform: translateX(100%);
              opacity: 0;
            }
            to {
              transform: translateX(0);
              opacity: 1;
            }
          }

          @keyframes spin {
            to { transform: rotate(360deg); }
          }

          @keyframes scaleIn {
            from { transform: scale(0); }
            to { transform: scale(1); }
          }

          /* Override html5-qrcode styles */
          :global(div[id*="qr-reader"]) {
            width: 100% !important;
            height: 100% !important;
            border: none !important;
          }

          :global(div[id*="qr-reader"] video) {
            width: 100% !important;
            height: 100% !important;
            object-fit: cover !important;
            border-radius: 12px !important;
          }

          :global(div[id*="qr-reader__dashboard"]) {
            display: none !important;
          }

          @media (max-width: 768px) {
            .qr-scanner-modal {
              padding: 1.5rem;
              width: 95%;
            }

            .qr-scanner-view {
              min-height: 250px;
            }

            .qr-scanner-controls,
            .qr-actions {
              flex-direction: column;
            }
          }
        `}</style>
      </div>
    </div>
  );
}

export default QRCodeScanner;
