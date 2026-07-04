import { useRef, useState, useEffect } from 'react';
import { useWebcam } from '../../hooks/useWebcam';
import { useMediaPipe } from '../../hooks/useMediaPipe';
import { useGestureRecognition } from '../../hooks/useGestureRecognition';
import HandOverlay from './HandOverlay';

/**
 * Main component for the webcam feed and hand tracking overlay.
 */
export default function WebcamFeed() {
  const { videoRef, error } = useWebcam();
  const canvasRef = useRef(null);
  const [videoError, setVideoError] = useState(null);
  const [videoVisible, setVideoVisible] = useState(false);
  
  // Initialize MediaPipe for hand detection
  useMediaPipe(videoRef, canvasRef);
  
  // Initialize gesture recognition (processes landmarks from MediaPipe)
  useGestureRecognition();

  // Handle video play errors and visibility
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const handlePlayError = (e) => {
      console.error("Video play error:", e);
      setVideoError("Video stream failed to load. Please refresh the page.");
    };

    const handleLoadedMetadata = () => {
      console.log("✓ Video metadata loaded:", video.videoWidth, "x", video.videoHeight);
      setVideoError(null);
      setVideoVisible(true);
    };

    const handlePlaying = () => {
      console.log("✓ Video is now playing!");
      setVideoVisible(true);
    };

    const handleWaiting = () => {
      console.log("⚠ Video is waiting/buffering...");
    };

    video.addEventListener('error', handlePlayError);
    video.addEventListener('loadedmetadata', handleLoadedMetadata);
    video.addEventListener('playing', handlePlaying);
    video.addEventListener('waiting', handleWaiting);

    return () => {
      video.removeEventListener('error', handlePlayError);
      video.removeEventListener('loadedmetadata', handleLoadedMetadata);
      video.removeEventListener('playing', handlePlaying);
      video.removeEventListener('waiting', handleWaiting);
    };
  }, [videoRef]);

  return (
    <div className="webcam-container">
      {/* The video element is mirrored via CSS for a natural selfie-camera feel */}
      <video 
        ref={videoRef} 
        className="webcam-video" 
        autoPlay 
        playsInline 
        muted
        aria-label="Webcam feed for gesture recognition"
        style={{ display: videoVisible ? 'block' : 'none' }}
      />
      
      {/* The canvas overlay for drawing landmarks */}
      <HandOverlay canvasRef={canvasRef} />
      
      {/* Error message if camera access fails */}
      {(error || videoError) && (
        <div className="webcam-error" role="alert">
          {error || videoError}
        </div>
      )}
    </div>
  );
}