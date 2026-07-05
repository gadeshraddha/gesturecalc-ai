/**
 * Calculates distance between two points.
 */
export function calculateDistance(p1, p2) {
  return Math.sqrt(Math.pow(p1.x - p2.x, 2) + Math.pow(p1.y - p2.y, 2));
}

/**
 * Counts extended fingers (0 to 5).
 */
export function countFingers(landmarks, isRightHand) {
  let count = 0;
  const wrist = landmarks[0];

  // Fingers: Index(8), Middle(12), Ring(16), Pinky(20)
  // MCP joints: 5, 9, 13, 17
  const fingerTips = [8, 12, 16, 20];
  const fingerMCPs = [5, 9, 13, 17];

  for (let i = 0; i < 4; i++) {
    // In image coordinates, y increases downwards. If tip is higher (smaller y) than MCP, it's up.
    if (landmarks[fingerTips[i]].y < landmarks[fingerMCPs[i]].y) {
      count++;
    }
  }

  // Thumb logic
  const thumbTip = landmarks[4];
  const thumbIP = landmarks[3];
  const wristToTip = calculateDistance(wrist, thumbTip);
  const wristToIP = calculateDistance(wrist, thumbIP);
  
  if (wristToTip > wristToIP * 1.2) {
    // Thumb extended
    if (isRightHand && thumbTip.x < landmarks[5].x) count++; 
    if (!isRightHand && thumbTip.x > landmarks[5].x) count++; 
  }

  return Math.min(count, 5); 
}

/**
 * Recognizes math operators based on hand shape.
 * New gestures:
 * - Fist (0 fingers) = Addition (+)
 * - One finger (Index up) = Subtraction (-)
 * - Crossed fingers (Index + Middle close) = Multiplication (×)
 * - Open palm (5 fingers) = Division (÷)
 */
export function recognizeOperator(landmarks, isRightHand) {
  const fingerCount = countFingers(landmarks, isRightHand);
  const indexUp = landmarks[8].y < landmarks[5].y;
  const middleUp = landmarks[12].y < landmarks[9].y;
  
  // Check for crossed fingers (index and middle fingertips close together)
  const indexTip = landmarks[8];
  const middleTip = landmarks[12];
  const fingersClose = calculateDistance(indexTip, middleTip) < 0.08; // Normalized distance
  
  // Fist (0 fingers) = Addition
  if (fingerCount === 0) return '+';
  
  // One finger (Index up only) = Subtraction
  if (indexUp && !middleUp && fingerCount === 1) return '-';
  
  // Crossed fingers (Index + Middle both up AND close together) = Multiplication
  if (indexUp && middleUp && fingersClose && fingerCount <= 2) return '*';
  
  // Open palm (5 fingers) = Division
  if (fingerCount === 5) return '/';

  return null;
}

/**
 * Main engine function. Returns finger count, operator, and corrected handedness.
 * IMPORTANT: Since we mirror the video with CSS, we swap the handedness labels.
 */
export function analyzeHand(landmarks, mediaPipeHandedness) {
  if (!landmarks) return null;

  // MediaPipe detects based on RAW camera (non-mirrored)
  // But we display mirrored video, so we SWAP the labels
  const isRightHand = mediaPipeHandedness === 'Left'; // SWAPPED!
  const displayHand = isRightHand ? 'Right' : 'Left';

  const fingerCount = countFingers(landmarks, isRightHand);
  const operator = recognizeOperator(landmarks, isRightHand);

  return {
    displayHand,
    isRightHand,
    fingerCount,
    operator,
    isFist: fingerCount === 0
  };
}