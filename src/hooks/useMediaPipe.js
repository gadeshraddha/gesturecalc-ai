import { useEffect, useRef } from 'react';
import { HandLandmarker, FilesetResolver } from '@mediapipe/tasks-vision';
import { useGesture } from '../context/GestureContext';

export function useMediaPipe(videoRef, canvasRef) {
  const { updateGestureData } = useGesture();
  const landmarkerRef = useRef(null);
  const rafIdRef = useRef(null);
  const isInitializedRef = useRef(false);

  useEffect(() => {
    let isMounted = true;

    async function initializeMediaPipe() {
      if (isInitializedRef.current) return;
      
      try {
        console.log("Initializing MediaPipe Hand Landmarker...");
        
        const filesetResolver = await FilesetResolver.forVisionTasks(
          "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm"
        );
        
        const handLandmarker = await HandLandmarker.createFromOptions(filesetResolver, {
          baseOptions: {
            modelAssetPath: "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task",
            delegate: "CPU"
          },
          runningMode: "VIDEO",
          numHands: 1,
          minHandDetectionConfidence: 0.5,
          minHandPresenceConfidence: 0.5,
          minTrackingConfidence: 0.5
        });

        if (!isMounted) {
          handLandmarker.close();
          return;
        }
        
        landmarkerRef.current = handLandmarker;
        isInitializedRef.current = true;
        console.log("✓ MediaPipe initialized successfully!");
        
        const video = videoRef.current;
        if (video && video.readyState >= 2) {
          startDetection();
        } else if (video) {
          video.addEventListener('canplay', startDetection, { once: true });
        }
      } catch (error) {
        console.error("✗ Failed to initialize MediaPipe:", error);
      }
    }

    function startDetection() {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      if (!video || !canvas || !landmarkerRef.current) return;

      const ctx = canvas.getContext('2d');
      
      function detect() {
        if (!isMounted || !landmarkerRef.current || video.readyState < 2) {
          rafIdRef.current = requestAnimationFrame(detect);
          return;
        }
        
        try {
          const results = landmarkerRef.current.detectForVideo(video, performance.now());
          
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          canvas.width = video.videoWidth;
          canvas.height = video.videoHeight;
          
          if (results.landmarks && results.landmarks.length > 0) {
            const detectedLandmarks = results.landmarks[0];
            
            // FIX: Extract confidence correctly from MediaPipe API
            let confidence = 0;
            if (results.handednesses && results.handednesses[0] && results.handednesses[0][0]) {
              confidence = results.handednesses[0][0].score || 0;
            }
            
            console.log(`Hand detected - Confidence: ${(confidence * 100).toFixed(1)}%`);
            
            drawHand(ctx, detectedLandmarks, video.videoWidth, video.videoHeight);
            
            // Pass landmarks to gesture recognition system
            updateGestureData({ 
              landmarks: detectedLandmarks,
              confidence: confidence
            });
          } else {
            // No hand detected
            updateGestureData({ 
              landmarks: null,
              confidence: 0
            });
          }
          
        } catch (err) {
          console.error("Detection error:", err);
        }
        
        rafIdRef.current = requestAnimationFrame(detect);
      }
      
      detect();
    }

    function drawHand(ctx, landmarks, width, height) {
      ctx.fillStyle = '#00f3ff';
      ctx.strokeStyle = '#00f3ff';
      ctx.lineWidth = 2;
      ctx.shadowColor = '#00f3ff';
      ctx.shadowBlur = 8;
      
      const connections = [
        [0,1],[1,2],[2,3],[3,4], [0,5],[5,6],[6,7],[7,8],
        [5,9],[9,10],[10,11],[11,12], [9,13],[13,14],[14,15],[15,16],
        [13,17],[17,18],[18,19],[19,20], [0,17]
      ];

      ctx.beginPath();
      connections.forEach(([i, j]) => {
        const p1 = landmarks[i];
        const p2 = landmarks[j];
        ctx.moveTo(p1.x * width, p1.y * height);
        ctx.lineTo(p2.x * width, p2.y * height);
      });
      ctx.stroke();

      landmarks.forEach((point, index) => {
        ctx.beginPath();
        ctx.arc(point.x * width, point.y * height, 4, 0, 2 * Math.PI);
        ctx.fill();
      });
      
      ctx.shadowBlur = 0;
    }

    initializeMediaPipe();

    return () => {
      isMounted = false;
      if (rafIdRef.current) cancelAnimationFrame(rafIdRef.current);
      if (landmarkerRef.current) {
        landmarkerRef.current.close();
        isInitializedRef.current = false;
      }
    };
  }, [videoRef, canvasRef, updateGestureData]);
}