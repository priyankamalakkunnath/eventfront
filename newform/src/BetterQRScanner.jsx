import { useEffect, useRef, useState } from 'react';
import jsQR from 'jsqr';

const BetterQRScanner = ({ onClose, onScanSuccess }) => {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const overlayCanvasRef = useRef(null);
  const fileInputRef = useRef(null);
  const scanningRef = useRef(false); // Use ref for synchronous access
  const [scanning, setScanning] = useState(false); // Keep state for UI
  const [lastScan, setLastScan] = useState(null);
  const [error, setError] = useState(null);
  const animationFrameRef = useRef(null);
  const streamRef = useRef(null);
  const [showImageUpload, setShowImageUpload] = useState(false);
  const scannedCodesRef = useRef(new Map()); // Track scanned codes with timestamps (per-ticket tracking)
  const [continuousMode, setContinuousMode] = useState(true); // Enable continuous scanning

  useEffect(() => {
    console.log('🔧 BetterQRScanner mounted');
    console.log('📦 jsQR library:', jsQR ? 'LOADED ✅' : 'NOT LOADED ❌');
    console.log('📦 jsQR type:', typeof jsQR);
    
    startScanner();
    return () => {
      console.log('🔧 BetterQRScanner unmounting');
      stopScanner();
    };
  }, []);

  const startScanner = async () => {
    try {
      console.log('🎥 Starting camera...');
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: 'environment',
          width: { ideal: 1280 },
          height: { ideal: 720 }
        }
      });

      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        
        // Wait for video to be ready before scanning
        await new Promise((resolve) => {
          videoRef.current.onloadedmetadata = () => {
            console.log('📹 Video metadata loaded');
            resolve();
          };
        });
        
        await videoRef.current.play();
        console.log('▶️ Video playing');
        
        // Set scanning to true (both ref and state)
        scanningRef.current = true; // Synchronous
        setScanning(true); // For UI
        
        console.log('✅ Starting scan loop...');
        console.log('🔧 Video ref:', videoRef.current ? 'EXISTS' : 'NULL');
        console.log('🔧 Canvas ref:', canvasRef.current ? 'EXISTS' : 'NULL');
        console.log('🔧 Scanning ref:', scanningRef.current);
        
        // Start the scanning loop
        requestAnimationFrame(scanFrame);
      }
    } catch (err) {
      console.error('❌ Camera error:', err);
      setError('Failed to access camera. Please check permissions.');
    }
  };

  const scanFrame = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    const overlayCanvas = overlayCanvasRef.current;

    if (!video || !canvas || !scanningRef.current) {
      console.log('⚠️ Scan stopped:', {
        hasVideo: !!video,
        hasCanvas: !!canvas,
        isScanning: scanningRef.current
      });
      return;
    }

    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    const overlayCtx = overlayCanvas?.getContext('2d');

    if (video.readyState === video.HAVE_ENOUGH_DATA) {
      // Set canvas size to match video
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      
      if (overlayCanvas) {
        overlayCanvas.width = video.videoWidth;
        overlayCanvas.height = video.videoHeight;
      }

      // Log every 60 frames (approx every 2 seconds)
      if (!window.scanFrameCount) window.scanFrameCount = 0;
      window.scanFrameCount++;
      
      if (window.scanFrameCount % 60 === 1) {
        console.log(`🔍 Scanning frame #${window.scanFrameCount} | Video: ${video.videoWidth}x${video.videoHeight} | jsQR: ${typeof jsQR}`);
      }

      // Draw video frame to canvas
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      
      // Enhance contrast for better QR detection
      ctx.filter = 'contrast(1.5) brightness(1.1)';
      ctx.drawImage(canvas, 0, 0);
      ctx.filter = 'none';

      // Scan for QR codes with jsQR
      try {
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        
        if (window.scanFrameCount % 60 === 1) {
          console.log(`📊 ImageData: ${imageData.width}x${imageData.height}, ${imageData.data.length} bytes`);
          console.log('🔬 Attempting QR detection (3 methods: attemptBoth, invertFirst, dontInvert)...');
        }
        
        // Sample a few pixels to check image quality
        if (window.scanFrameCount === 1) {
          const centerPixel = Math.floor((imageData.width / 2) * 4 + (imageData.height / 2) * imageData.width * 4);
          console.log('📸 Sample pixel data (center):', {
            r: imageData.data[centerPixel],
            g: imageData.data[centerPixel + 1],
            b: imageData.data[centerPixel + 2],
            a: imageData.data[centerPixel + 3]
          });
        }
        
        // Try multiple detection strategies
        let code = jsQR(imageData.data, imageData.width, imageData.height, {
          inversionAttempts: 'attemptBoth' // Try both normal and inverted
        });
        
        // If not found, try with different inversion
        if (!code) {
          code = jsQR(imageData.data, imageData.width, imageData.height, {
            inversionAttempts: 'invertFirst'
          });
        }
        
        // If still not found, try without any inversion
        if (!code) {
          code = jsQR(imageData.data, imageData.width, imageData.height, {
            inversionAttempts: 'dontInvert'
          });
        }

        if (code && code.data) {
          console.log('🎉 QR CODE DETECTED:', code.data);
          console.log('📍 Location:', code.location);
          
          // Prevent duplicate scans of THE SAME ticket within 3 seconds (per-ticket tracking)
          const now = Date.now();
          const qrCode = code.data;
          const lastScanTime = scannedCodesRef.current.get(qrCode);
          
          if (!lastScanTime || now - lastScanTime > 3000) {
            console.log(`✅ Processing QR code: ${qrCode.substring(0, 30)}... (new or cooldown expired)`);
            
            // Record this scan with timestamp
            scannedCodesRef.current.set(qrCode, now);
            
            // Clean up old entries (older than 10 seconds)
            for (const [key, time] of scannedCodesRef.current.entries()) {
              if (now - time > 10000) {
                scannedCodesRef.current.delete(key);
              }
            }

            // Draw green box around detected QR code
            if (overlayCtx) {
              drawBox(overlayCtx, code.location);
            }

            // Visual and audio feedback
            playBeep();
            flashScreen();

            // Call success callback
            handleScanSuccess(code.data);
          } else {
            const secondsLeft = Math.ceil((3000 - (now - lastScanTime)) / 1000);
            console.log(`⏭️ Skipping duplicate scan of same ticket (${secondsLeft}s cooldown remaining)`);
          }
        } else {
          // Clear overlay when no code detected
          if (overlayCtx) {
            overlayCtx.clearRect(0, 0, overlayCanvas.width, overlayCanvas.height);
          }
        }
      } catch (err) {
        console.error('❌ Error in jsQR scanning:', err);
      }
    } else {
      if (window.scanFrameCount && window.scanFrameCount % 60 === 1) {
        console.log(`⏳ Video not ready yet: readyState = ${video.readyState} (need ${video.HAVE_ENOUGH_DATA})`);
      }
    }

    animationFrameRef.current = requestAnimationFrame(scanFrame);
  };

  const drawBox = (ctx, location) => {
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    ctx.beginPath();
    ctx.moveTo(location.topLeftCorner.x, location.topLeftCorner.y);
    ctx.lineTo(location.topRightCorner.x, location.topRightCorner.y);
    ctx.lineTo(location.bottomRightCorner.x, location.bottomRightCorner.y);
    ctx.lineTo(location.bottomLeftCorner.x, location.bottomLeftCorner.y);
    ctx.lineTo(location.topLeftCorner.x, location.topLeftCorner.y);
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#00FF00';
    ctx.stroke();

    // Add green glow effect
    ctx.shadowBlur = 20;
    ctx.shadowColor = '#00FF00';
    ctx.stroke();
  };

  const playBeep = () => {
    try {
      const audioContext = new (window.AudioContext || window.webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);

      oscillator.frequency.value = 800;
      oscillator.type = 'sine';

      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.2);

      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.2);
    } catch (err) {
      console.log('Audio feedback not available');
    }
  };

  const flashScreen = () => {
    if (overlayCanvasRef.current) {
      const ctx = overlayCanvasRef.current.getContext('2d');
      ctx.fillStyle = 'rgba(0, 255, 0, 0.3)';
      ctx.fillRect(0, 0, overlayCanvasRef.current.width, overlayCanvasRef.current.height);
      
      setTimeout(() => {
        ctx.clearRect(0, 0, overlayCanvasRef.current.width, overlayCanvasRef.current.height);
      }, 200);
    }
  };

  const handleScanSuccess = async (qrData) => {
    console.log('🔄 Processing QR code:', qrData);
    console.log('♾️ Continuous mode:', continuousMode ? 'ENABLED' : 'DISABLED');
    
    // Only stop scanner if continuous mode is OFF
    if (!continuousMode) {
      console.log('🛑 Stopping scanner (single scan mode)');
      stopScanner();
    }

    // Call parent callback
    if (onScanSuccess) {
      try {
        await onScanSuccess(qrData);
        console.log('✅ QR code processed successfully');
        
        if (continuousMode) {
          console.log('♾️ Ready for next scan...');
        }
      } catch (err) {
        console.error('❌ Error processing QR code:', err);
      }
    }
  };

  const stopScanner = () => {
    console.log('🛑 Stopping scanner...');
    
    // Stop scanning (both ref and state)
    scanningRef.current = false;
    setScanning(false);

    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
      console.log('⏹️ Animation frame cancelled');
    }

    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => {
        track.stop();
        console.log('📹 Camera track stopped');
      });
      streamRef.current = null;
    }

    if (videoRef.current) {
      videoRef.current.srcObject = null;
      console.log('📹 Video source cleared');
    }
  };

  const handleClose = () => {
    stopScanner();
    if (onClose) {
      onClose();
    }
  };

  const handleImageUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    console.log('📁 Image file selected:', file.name);

    const reader = new FileReader();
    reader.onload = async (e) => {
      const img = new Image();
      img.onload = async () => {
        console.log('🖼️ Image loaded:', img.width, 'x', img.height);

        // Create canvas and draw image
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        ctx.drawImage(img, 0, 0);

        // Try to detect QR code
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        console.log('🔍 Scanning uploaded image...');

        let code = jsQR(imageData.data, imageData.width, imageData.height, {
          inversionAttempts: 'attemptBoth'
        });

        if (!code) {
          code = jsQR(imageData.data, imageData.width, imageData.height, {
            inversionAttempts: 'invertFirst'
          });
        }

        if (!code) {
          code = jsQR(imageData.data, imageData.width, imageData.height, {
            inversionAttempts: 'dontInvert'
          });
        }

        if (code && code.data) {
          console.log('🎉 QR CODE DETECTED IN IMAGE:', code.data);
          handleScanSuccess(code.data);
        } else {
          console.error('❌ No QR code found in uploaded image');
          setError('No QR code detected in image. Try a clearer photo or use manual entry.');
          setTimeout(() => setError(null), 5000);
        }
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  };

  return (
    <div style={styles.overlay} onClick={handleClose}>
      <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
        <button style={styles.closeBtn} onClick={handleClose}>×</button>

        <div style={styles.header}>
          <h2 style={styles.title}>📱 QR Code Scanner</h2>
          <p style={styles.subtitle}>Point camera at QR code</p>
          {continuousMode && (
            <div style={styles.continuousBadge}>
              ♾️ Continuous Scanning - Each ticket scanned once
            </div>
          )}
        </div>

        {error ? (
          <div style={styles.error}>
            <p>{error}</p>
            <button style={styles.retryBtn} onClick={startScanner}>
              🔄 Retry
            </button>
          </div>
        ) : (
          <div style={styles.videoContainer}>
            <div style={styles.videoWrapper}>
              <video
                ref={videoRef}
                style={styles.video}
                playsInline
                muted
                autoPlay
              />
              <canvas
                ref={canvasRef}
                style={styles.hiddenCanvas}
              />
              <canvas
                ref={overlayCanvasRef}
                style={styles.overlayCanvas}
              />
              
              {/* Targeting box */}
              <div style={styles.targetBox} />

              {/* Status indicator */}
              {scanning && (
                <div style={styles.statusBadge}>
                  <div style={styles.pulse} />
                  <span>🔍 Scanning...</span>
                </div>
              )}
            </div>
          </div>
        )}

        <div style={styles.instructions}>
          <p>✨ Make sure the QR code is well-lit and in focus</p>
          <p>📏 Keep the QR code within the green box</p>
        </div>

        <div style={styles.uploadSection}>
          <p style={styles.orText}>- OR -</p>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleImageUpload}
            style={{ display: 'none' }}
          />
          <button
            style={styles.uploadBtn}
            onClick={() => fileInputRef.current?.click()}
          >
            📁 Upload QR Code Image
          </button>
          <p style={styles.uploadHint}>
            Having trouble? Take a screenshot and upload it
          </p>
        </div>
      </div>

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.5; transform: scale(1.1); }
        }
      `}</style>
    </div>
  );
};

const styles = {
  overlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: 'rgba(0, 0, 0, 0.95)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 9999,
    animation: 'fadeIn 0.3s ease-out',
  },
  modal: {
    background: '#fff',
    borderRadius: '20px',
    padding: '2rem',
    maxWidth: '650px',
    width: '90%',
    maxHeight: '90vh',
    overflow: 'auto',
    position: 'relative',
    boxShadow: '0 20px 60px rgba(0, 0, 0, 0.5)',
  },
  closeBtn: {
    position: 'absolute',
    top: '1rem',
    right: '1rem',
    background: 'rgba(0, 0, 0, 0.1)',
    color: '#333',
    border: '2px solid rgba(0, 0, 0, 0.1)',
    borderRadius: '50%',
    width: '40px',
    height: '40px',
    fontSize: '1.5rem',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
    transition: 'all 0.3s ease',
  },
  header: {
    textAlign: 'center',
    marginBottom: '1.5rem',
  },
  title: {
    color: '#333',
    fontSize: '1.8rem',
    margin: '0 0 0.5rem 0',
  },
  subtitle: {
    color: '#666',
    fontSize: '1rem',
    margin: 0,
  },
  continuousBadge: {
    marginTop: '0.75rem',
    padding: '0.5rem 1rem',
    background: 'linear-gradient(135deg, #4caf50 0%, #66bb6a 100%)',
    color: '#fff',
    borderRadius: '20px',
    fontSize: '0.85rem',
    fontWeight: '600',
    display: 'inline-block',
    boxShadow: '0 2px 8px rgba(76, 175, 80, 0.3)',
  },
  videoContainer: {
    marginBottom: '1.5rem',
  },
  videoWrapper: {
    position: 'relative',
    width: '100%',
    borderRadius: '15px',
    overflow: 'hidden',
    background: '#000',
    boxShadow: '0 0 20px rgba(0, 255, 0, 0.3)',
    border: '3px solid #4caf50',
  },
  video: {
    width: '100%',
    height: 'auto',
    display: 'block',
    minHeight: '400px',
    maxHeight: '500px',
    objectFit: 'cover',
  },
  hiddenCanvas: {
    display: 'none',
  },
  overlayCanvas: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    pointerEvents: 'none',
  },
  targetBox: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    width: '250px',
    height: '250px',
    border: '3px solid rgba(0, 255, 0, 0.8)',
    borderRadius: '15px',
    pointerEvents: 'none',
    boxShadow: '0 0 20px rgba(0, 255, 0, 0.5), inset 0 0 20px rgba(0, 255, 0, 0.2)',
  },
  statusBadge: {
    position: 'absolute',
    top: '1rem',
    left: '50%',
    transform: 'translateX(-50%)',
    background: 'rgba(0, 0, 0, 0.8)',
    color: '#fff',
    padding: '0.5rem 1rem',
    borderRadius: '20px',
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    fontSize: '0.9rem',
    fontWeight: '600',
  },
  pulse: {
    width: '8px',
    height: '8px',
    background: '#4caf50',
    borderRadius: '50%',
    animation: 'pulse 2s infinite',
  },
  instructions: {
    textAlign: 'center',
    color: '#666',
    fontSize: '0.9rem',
    padding: '1rem',
    background: 'rgba(0, 0, 0, 0.05)',
    borderRadius: '10px',
    marginBottom: '0',
  },
  uploadSection: {
    textAlign: 'center',
    padding: '1.5rem 1rem',
    borderTop: '2px dashed #e0e0e0',
    marginTop: '1rem',
  },
  orText: {
    color: '#999',
    fontSize: '0.85rem',
    fontWeight: '600',
    margin: '0 0 1rem 0',
    textTransform: 'uppercase',
    letterSpacing: '1px',
  },
  uploadBtn: {
    padding: '0.75rem 2rem',
    background: 'linear-gradient(135deg, #2196f3 0%, #42a5f5 100%)',
    color: '#fff',
    border: 'none',
    borderRadius: '10px',
    fontSize: '1rem',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    boxShadow: '0 4px 12px rgba(33, 150, 243, 0.3)',
  },
  uploadHint: {
    color: '#999',
    fontSize: '0.8rem',
    margin: '0.75rem 0 0 0',
  },
  error: {
    textAlign: 'center',
    padding: '2rem',
    color: '#f44336',
  },
  retryBtn: {
    marginTop: '1rem',
    padding: '0.75rem 2rem',
    background: '#4caf50',
    color: '#fff',
    border: 'none',
    borderRadius: '10px',
    fontSize: '1rem',
    fontWeight: '600',
    cursor: 'pointer',
  },
};

export default BetterQRScanner;
