export function calculateDistance(p1, p2) {
  return Math.sqrt(Math.pow(p1.x - p2.x, 2) + Math.pow(p1.y - p2.y, 2));
}

export function isFingerExtended(landmarks, tipIndex, mcpIndex) {
  const wrist = landmarks[0];
  const tip = landmarks[tipIndex];
  const mcp = landmarks[mcpIndex];
  
  const wristToTip = calculateDistance(wrist, tip);
  const wristToMcp = calculateDistance(wrist, mcp);
  
  // Relaxed threshold for better detection
  return wristToTip > wristToMcp * 1.1;
}

export function recognizeGesture(landmarks) {
  if (!landmarks || landmarks.length < 21) {
    return { gesture: null, confidence: 0, cursor: null };
  }

  const thumbTip = landmarks[4];
  const indexTip = landmarks[8];
  const middleTip = landmarks[12];
  const ringTip = landmarks[16];
  const pinkyTip = landmarks[20];

  // Check extension state of each finger
  const thumbExtended = isFingerExtended(landmarks, 4, 2);
  const indexExtended = isFingerExtended(landmarks, 8, 5);
  const middleExtended = isFingerExtended(landmarks, 12, 9);
  const ringExtended = isFingerExtended(landmarks, 16, 13);
  const pinkyExtended = isFingerExtended(landmarks, 20, 17);

  // Pinch detection: Distance between thumb tip and index tip
  const pinchDistance = calculateDistance(thumbTip, indexTip);
  const isPinching = pinchDistance < 0.08; // Relaxed threshold

  let gesture = 'IDLE';
  let confidence = 0;

  // Debug logging
  console.log('Finger states:', {
    thumb: thumbExtended,
    index: indexExtended,
    middle: middleExtended,
    ring: ringExtended,
    pinky: pinkyExtended,
    pinchDistance: pinchDistance.toFixed(3),
    isPinching
  });

  // Priority 1: Pinch (Click action)
  if (isPinching) {
    gesture = 'PINCH';
    confidence = Math.max(0, 1 - (pinchDistance / 0.08));
    console.log('✓ PINCH detected');
  } 
  // Priority 2: Pointing (Cursor action)
  else if (indexExtended && !middleExtended && !ringExtended && !pinkyExtended) {
    gesture = 'POINTING';
    confidence = 0.95;
    console.log('✓ POINTING detected');
  } 
  // Priority 3: Open Palm (Idle/Reset)
  else if (indexExtended && middleExtended && ringExtended && pinkyExtended) {
    gesture = 'OPEN_PALM';
    confidence = 0.9;
    console.log('✓ OPEN_PALM detected');
  } 
  // Priority 4: Fist (Delete/Clear action)
  else if (!indexExtended && !middleExtended && !ringExtended && !pinkyExtended) {
    gesture = 'FIST';
    confidence = 0.85;
    console.log('✓ FIST detected');
  }
  else {
    console.log('Gesture: IDLE (no match)');
  }

  // The index finger tip acts as the holographic cursor
  const cursor = { x: indexTip.x, y: indexTip.y };

  return { gesture, confidence, cursor };
}