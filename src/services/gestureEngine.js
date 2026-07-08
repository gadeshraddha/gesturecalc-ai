export function calculateDistance(p1, p2) {
  return Math.sqrt(Math.pow(p1.x - p2.x, 2) + Math.pow(p1.y - p2.y, 2));
}

export function countFingers(landmarks, isRightHand) {
  let count = 0;
  const fingerTips = [8, 12, 16, 20];
  const fingerMCPs = [5, 9, 13, 17];

  // Check fingers 1-4 (Index, Middle, Ring, Pinky)
  for (let i = 0; i < 4; i++) {
    if (landmarks[fingerTips[i]].y < landmarks[fingerMCPs[i]].y) {
      count++;
    }
  }

    // Improved Thumb Detection
  const thumbTip = landmarks[4];
  const indexMCP = landmarks[5]; // Base of the index finger
  
  // If the thumb tip is far away from the base of the index finger, it is extended.
  const thumbExtended = calculateDistance(thumbTip, indexMCP) > 0.12; 
  
  if (thumbExtended) {
    count++;
  }

  return Math.min(count, 5); 
}

export function isThumbsUp(landmarks, isRightHand) {
  const thumbTip = landmarks[4];
  const thumbIP = landmarks[3];
  const indexTip = landmarks[8];
  const indexPIP = landmarks[6];
  
  const thumbPointingUp = thumbTip.y < thumbIP.y;
  const indexCurled = indexTip.y > indexPIP.y;
  const middleCurled = landmarks[12].y > landmarks[10].y;
  const ringCurled = landmarks[16].y > landmarks[14].y;
  const pinkyCurled = landmarks[20].y > landmarks[18].y;
  
  const otherFingersCurled = indexCurled && middleCurled && ringCurled && pinkyCurled;
  
  return thumbPointingUp && otherFingersCurled;
}

export function recognizeOperator(landmarks, isRightHand) {
  const fingerCount = countFingers(landmarks, isRightHand);
  const indexTip = landmarks[8];
  const middleTip = landmarks[12];
  const indexMCP = landmarks[5];
  const middleMCP = landmarks[9];
  
  const indexUp = indexTip.y < indexMCP.y;
  const middleUp = middleTip.y < middleMCP.y;
  const fingersDistance = calculateDistance(indexTip, middleTip);
  const isCrossedFingers = fingersDistance < 0.1;

  if (fingerCount === 0) return '+';
  if (indexUp && !middleUp && fingerCount === 1) return '-';
  if (indexUp && middleUp && isCrossedFingers && fingerCount <= 2) return '*';
  if (fingerCount === 5) return '/';

  return null;
}

export function analyzeHand(landmarks, mediaPipeHandedness) {
  if (!landmarks) return null;

  const isRightHand = mediaPipeHandedness === 'Left'; 
  const displayHand = isRightHand ? 'Right' : 'Left';

  const fingerCount = countFingers(landmarks, isRightHand);
  const operator = recognizeOperator(landmarks, isRightHand);
  const thumbsUp = isThumbsUp(landmarks, isRightHand);

  return {
    displayHand,
    isRightHand,
    fingerCount,
    operator,
    thumbsUp,
    isFist: fingerCount === 0
  };
}