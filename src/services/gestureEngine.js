export function calculateDistance(p1, p2) {
  return Math.sqrt(Math.pow(p1.x - p2.x, 2) + Math.pow(p1.y - p2.y, 2));
}

export function countFingers(landmarks, isRightHand) {
  let count = 0;
  const wrist = landmarks[0];
  const fingerTips = [8, 12, 16, 20];
  const fingerMCPs = [5, 9, 13, 17];

  for (let i = 0; i < 4; i++) {
    if (landmarks[fingerTips[i]].y < landmarks[fingerMCPs[i]].y) {
      count++;
    }
  }

  const thumbTip = landmarks[4];
  const thumbMCP = landmarks[2];
  const wristToTip = calculateDistance(wrist, thumbTip);
  const wristToMCP = calculateDistance(wrist, thumbMCP);
  
  if (wristToTip > wristToMCP * 1.3) {
    if (isRightHand && thumbTip.x < thumbMCP.x) count++;
    if (!isRightHand && thumbTip.x > thumbMCP.x) count++;
  }

  return Math.min(count, 5); 
}

/**
 * Detects a Thumbs Up gesture.
 * More lenient detection for better UX.
 */
export function isThumbsUp(landmarks, isRightHand) {
  const thumbTip = landmarks[4];
  const thumbIP = landmarks[3];
  const thumbMCP = landmarks[2];
  const wrist = landmarks[0];
  
  const indexTip = landmarks[8];
  const indexPIP = landmarks[6];
  const indexMCP = landmarks[5];
  
  // Thumb must be pointing UP (tip higher than IP joint)
  const thumbPointingUp = thumbTip.y < thumbIP.y;
  
  // Thumb must be extended away from palm
  const thumbExtended = calculateDistance(wrist, thumbTip) > calculateDistance(wrist, thumbMCP) * 1.1;
  
  // Index finger must be curled down (tip below PIP)
  const indexCurled = indexTip.y > indexPIP.y;
  
  // Other fingers (middle, ring, pinky) should also be curled
  const middleCurled = landmarks[12].y > landmarks[10].y;
  const ringCurled = landmarks[16].y > landmarks[14].y;
  const pinkyCurled = landmarks[20].y > landmarks[18].y;
  
  const otherFingersCurled = indexCurled && middleCurled && ringCurled && pinkyCurled;
  
  return thumbPointingUp && thumbExtended && otherFingersCurled;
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

  // ✊ Fist (0 fingers) = Addition
  if (fingerCount === 0) return '+';
  // ☝ One finger (Index up only) = Subtraction  
  if (indexUp && !middleUp && fingerCount === 1) return '-';
  // 🤞 Crossed fingers = Multiplication
  if (indexUp && middleUp && isCrossedFingers && fingerCount <= 2) return '*';
  // ✋ Open palm (5 fingers) = Division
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