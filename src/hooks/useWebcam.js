import { useEffect, useRef, useState } from 'react';
import { useGesture } from '../context/GestureContext';

/**
 * Custom hook to handle webcam initialization and stream management.
 * Includes robust error handling to identify exact failure reasons.
 */
export function useWebcam() {
  const videoRef = useRef(null);
  const [error, setError] = useState(null);
  const { setWebcamStatus } = useGesture();

  useEffect(() => {
    let stream = null;
    let isMounted = true;

    async function startWebcam() {
      // 1. Check if the browser supports camera access in this context
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setError("Browser does not support camera access. Ensure you are using 'localhost' or 'https'.");
        setWebcamStatus('error');
        return;
      }

      try {
        setWebcamStatus('loading');
        console.log("Requesting camera access...");
        
        // 2. Request camera access with simplified constraints
        stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: 'user',
            width: { ideal: 640 },
            height: { ideal: 480 }
          },
          audio: false
        });
        
        if (!isMounted) {
          stream.getTracks().forEach(track => track.stop());
          return;
        }
        
        console.log("Camera access granted!");
        
        // 3. Attach stream to video element
        if (videoRef.current) {
          console.log("Attaching stream to video element...");
          videoRef.current.srcObject = stream;
          
          // Force video to load
          videoRef.current.onloadedmetadata = async () => {
            console.log("Video metadata loaded, attempting to play...");
            try {
              await videoRef.current.play();
              console.log("Video playing successfully!");
              setWebcamStatus('active');
            } catch (playError) {
              console.error("Video play failed:", playError);
              // Try again with a small delay
              setTimeout(async () => {
                try {
                  await videoRef.current.play();
                  setWebcamStatus('active');
                } catch (retryError) {
                  console.error("Video play retry failed:", retryError);
                  setError("Video failed to start. Please click on the page and refresh.");
                  setWebcamStatus('error');
                }
              }, 500);
            }
          };
          
          videoRef.current.onerror = (e) => {
            console.error("Video element error:", e);
          };
        }
      } catch (err) {
        // 4. Log the raw error for debugging
        console.error("Webcam access error details:", err);
        
        let errorMessage = "Camera access failed. ";
        
        // 5. Map specific DOMException names to user-friendly messages
        switch (err.name) {
          case 'NotAllowedError':
          case 'SecurityError':
            errorMessage += "Permission denied or insecure context. Please ensure the URL is 'localhost' or 'https', reset permissions in browser settings, and refresh.";
            break;
          case 'NotFoundError':
          case 'DevicesNotFoundError':
            errorMessage += "No camera device found. Please connect a webcam and refresh.";
            break;
          case 'NotReadableError':
          case 'TrackStartError':
            errorMessage += "Camera is currently in use by another application (e.g., Zoom, Teams, OBS). Please close it and try again.";
            break;
          case 'OverconstrainedError':
            errorMessage += "Camera does not support the requested resolution. Please check your camera settings.";
            break;
          default:
            errorMessage += "An unknown error occurred. Check the browser console (F12) for details.";
        }
        
        setError(errorMessage);
        setWebcamStatus('error');
      }
    }

    startWebcam();

    // Cleanup: stop all video tracks when the component unmounts
    return () => {
      isMounted = false;
      if (stream) {
        console.log("Stopping camera stream...");
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [setWebcamStatus]);

  return { videoRef, error };
}