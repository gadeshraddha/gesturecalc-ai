import { useEffect, useRef } from 'react';
import { recognizeGesture } from '../services/gestureEngine';
import { useGesture } from '../context/GestureContext';

export function useGestureRecognition() {
  const { landmarks, updateGestureData } = useGesture();
  const lastClickTimeRef = useRef(0);
  const COOLDOWN_MS = 800;

  useEffect(() => {
    // No landmarks = no hand
    if (!landmarks || landmarks.length < 21) {
      updateGestureData({
        handDetected: false,
        gesture: null,
        confidence: 0,
        cursor: null,
        isClicking: false
      });
      return;
    }

    // Recognize the gesture from current landmarks
    console.log('Processing landmarks for gesture recognition...');
    const { gesture, confidence, cursor } = recognizeGesture(landmarks);

    // Update gesture state
    updateGestureData({
      handDetected: true,
      gesture,
      confidence,
      cursor,
      isClicking: false
    });

    // Handle PINCH click action
    if (gesture === 'PINCH' && confidence > 0.75) {
      const now = Date.now();
      
      if (now - lastClickTimeRef.current > COOLDOWN_MS) {
        lastClickTimeRef.current = now;
        console.log('🔥 CLICK TRIGGERED!');
        
        updateGestureData({ isClicking: true });
        
        setTimeout(() => {
          updateGestureData({ isClicking: false });
        }, 200);
      }
    }
  }, [landmarks, updateGestureData]);
}