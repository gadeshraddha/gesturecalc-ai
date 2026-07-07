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
 * Thumb is extended, but Index, Middle, Ring, and Pinky are curled.
 */
export function isThumbsUp(landmarks, isRightHand) {
  const thumbTip = landmarks[4];
  const thumbMCP = landmarks[2];
  const wrist = landmarks[0];
  
  // Thumb must be extended upwards (tip higher than MCP) and away from wrist
  const thumbExtendedUp = thumbTip.y < thumbMCP.y;
  const thumbExtendedOut = calculateDistance(wrist, thumbTip) > calculateDistance(wrist, thumbMCP) * 1.2;

  // Other 4 fingers must be curled (tips below their MCPs)
  const fingersCurled = 
    landmarks[8].y > landmarks[5].y &&   // Index
    landmarks[12].y > landmarks[9].y &&  // Middle
    landmarks[16].y > landmarks[13].y && // Ring
    landmarks[20].y > landmarks[17].y;   // Pinky

  return thumbExtendedUp && thumbExtendedOut && fingersCurled;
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