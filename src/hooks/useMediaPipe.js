import { useEffect, useRef } from 'react';
import { HandLandmarker, FilesetResolver } from '@mediapipe/tasks-vision';
import { useGesture } from '../context/GestureContext';
import { analyzeHand } from '../services/gestureEngine';
import { useGame } from '../context/GameContext';

export function useMediaPipe(videoRef, canvasRef) {
  const { updateGestureData } = useGesture();
  const { phase, setNumber1, setOperator, setNumber2, resetGame } = useGame();
  
  const landmarkerRef = useRef(null);
  const rafIdRef = useRef(null);
  const isInitializedRef = useRef(false);
  const lastActionTimeRef = useRef(0);
  const CONFIRMATION_DELAY = 2000; // 2 seconds cooldown
  const gestureHoldTimeRef = useRef(0);
  const currentGestureRef = useRef(null);

  useEffect(() => {
    let isMounted = true;

    async function initializeMediaPipe() {
      if (isInitializedRef.current) return;
      try {
        const filesetResolver = await FilesetResolver.forVisionTasks(
          "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm"
        );
        const handLandmarker = await HandLandmarker.createFromOptions(filesetResolver, {
          baseOptions: {
            modelAssetPath: "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task",
            delegate: "CPU"
          },
          runningMode: "VIDEO",
          numHands: 2,
          minHandDetectionConfidence: 0.5,
          minTrackingConfidence: 0.5
        });
        if (!isMounted) { handLandmarker.close(); return; }
        landmarkerRef.current = handLandmarker;
        isInitializedRef.current = true;
        
        const video = videoRef.current;
        if (video && video.readyState >= 2) startDetection();
        else if (video) video.addEventListener('canplay', startDetection, { once: true });
      } catch (error) { console.error("MediaPipe init failed:", error); }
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
          
          let leftHandData = null;
          let rightHandData = null;

          if (results.landmarks) {
            results.landmarks.forEach((landmarks, index) => {
              const handedness = results.handednesses[index][0].categoryName;
              const data = analyzeHand(landmarks, handedness);
              
              drawHand(ctx, landmarks, video.videoWidth, video.videoHeight, data.displayHand);

              if (data.displayHand === 'Left') leftHandData = data;
              else rightHandData = data;
            });
          }

          // Process Game Logic with confirmation delay
          const now = Date.now();
          
          if (phase === 'AWAITING_NUM1' && leftHandData) {
            const gestureKey = `num1-${leftHandData.fingerCount}`;
            if (currentGestureRef.current === gestureKey) {
              // Holding same gesture
              if (now - gestureHoldTimeRef.current > CONFIRMATION_DELAY) {
                setNumber1(leftHandData.fingerCount);
                currentGestureRef.current = null;
              }
            } else {
              // New gesture
              currentGestureRef.current = gestureKey;
              gestureHoldTimeRef.current = now;
            }
          } 
          else if (phase === 'AWAITING_OP' && rightHandData?.operator) {
            const gestureKey = `op-${rightHandData.operator}`;
            if (currentGestureRef.current === gestureKey) {
              if (now - gestureHoldTimeRef.current > CONFIRMATION_DELAY) {
                setOperator(rightHandData.operator);
                currentGestureRef.current = null;
              }
            } else {
              currentGestureRef.current = gestureKey;
              gestureHoldTimeRef.current = now;
            }
          } 
          else if (phase === 'AWAITING_NUM2' && leftHandData) {
            const gestureKey = `num2-${leftHandData.fingerCount}`;
            if (currentGestureRef.current === gestureKey) {
              if (now - gestureHoldTimeRef.current > CONFIRMATION_DELAY) {
                setNumber2(leftHandData.fingerCount);
                currentGestureRef.current = null;
              }
            } else {
              currentGestureRef.current = gestureKey;
              gestureHoldTimeRef.current = now;
            }
          } 
          else if (phase === 'SHOWING_RESULT') {
            if (leftHandData?.fingerCount === 5 && rightHandData?.fingerCount === 5) {
              if (now - lastActionTimeRef.current > CONFIRMATION_DELAY) {
                resetGame();
                lastActionTimeRef.current = now;
              }
            }
          }

          updateGestureData({ 
            handDetected: !!(leftHandData || rightHandData),
            gesture: leftHandData ? `L:${leftHandData.fingerCount}` : '',
            confidence: 1
          });
        } catch (err) { console.error("Detection error:", err); }
        rafIdRef.current = requestAnimationFrame(detect);
      }
      detect();
    }

    function drawHand(ctx, landmarks, width, height, handName) {
      const color = handName === 'Left' ? '#00f3ff' : '#ff00aa';
      ctx.fillStyle = color;
      ctx.strokeStyle = color;
      ctx.lineWidth = 3;
      ctx.shadowColor = color;
      ctx.shadowBlur = 12;
      
      const connections = [
        [0,1],[1,2],[2,3],[3,4], [0,5],[5,6],[6,7],[7,8],
        [5,9],[9,10],[10,11],[11,12], [9,13],[13,14],[14,15],[15,16],
        [13,17],[17,18],[18,19],[19,20], [0,17]
      ];

      ctx.beginPath();
      connections.forEach(([i, j]) => {
        ctx.moveTo(landmarks[i].x * width, landmarks[i].y * height);
        ctx.lineTo(landmarks[j].x * width, landmarks[j].y * height);
      });
      ctx.stroke();

      landmarks.forEach((point) => {
        ctx.beginPath();
        ctx.arc(point.x * width, point.y * height, 8, 0, 2 * Math.PI); // Larger dots
        ctx.fill();
      });
      ctx.shadowBlur = 0;
    }

    initializeMediaPipe();
    return () => {
      isMounted = false;
      if (rafIdRef.current) cancelAnimationFrame(rafIdRef.current);
      if (landmarkerRef.current) { landmarkerRef.current.close(); isInitializedRef.current = false; }
    };
  }, [videoRef, canvasRef, updateGestureData, phase, setNumber1, setOperator, setNumber2, resetGame]);
}