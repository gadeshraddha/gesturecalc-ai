/**
 * Calculates distance between two points.
 */
export function calculateDistance(p1, p2) {
  return Math.sqrt(Math.pow(p1.x - p2.x, 2) + Math.pow(p1.y - p2.y, 2));
}

/**
 * Counts extended fingers (0 to 5).
 * Works correctly for mirrored video feed.
 */
export function countFingers(landmarks, isRightHand) {
  let count = 0;
  const wrist = landmarks[0];

  // Finger tip indices
  const fingerTips = [8, 12, 16, 20];  // Index, Middle, Ring, Pinky
  // MCP (base) joint indices  
  const fingerMCPs = [5, 9, 13, 17];

  // Check fingers 1-4 (Index, Middle, Ring, Pinky)
  for (let i = 0; i < 4; i++) {
    const tipY = landmarks[fingerTips[i]].y;
    const mcpY = landmarks[fingerMCPs[i]].y;
    const tipX = landmarks[fingerTips[i]].x;
    const mcpX = landmarks[fingerMCPs[i]].x;
    
    // Finger is up if tip is above MCP (smaller Y value)
    // OR if finger is extended outward significantly
    if (tipY < mcpY) {
      count++;
    }
  }

  // Thumb detection (more complex)
  const thumbTip = landmarks[4];
  const thumbIP = landmarks[3];  // Interphalangeal joint
  const thumbMCP = landmarks[2]; // MCP joint
  
  // Check if thumb is extended away from palm
  const wristToTip = calculateDistance(wrist, thumbTip);
  const wristToMCP = calculateDistance(wrist, thumbMCP);
  
  // Thumb is extended if distance from wrist increases significantly
  if (wristToTip > wristToMCP * 1.3) {
    // Also check horizontal position relative to hand
    // For right hand (in mirrored view), thumb should be on left side
    // For left hand (in mirrored view), thumb should be on right side
    if (isRightHand) {
      // In mirrored view, right hand thumb points left (smaller x)
      if (thumbTip.x < thumbMCP.x) count++;
    } else {
      // In mirrored view, left hand thumb points right (larger x)
      if (thumbTip.x > thumbMCP.x) count++;
    }
  }

  return Math.min(count, 5); 
}

/**
 * Recognizes math operators based on hand shape.
 * Gestures:
 * ✊🏻 Fist (0 fingers) = Addition (+)
 * ☝ One finger (Index up) = Subtraction (-)
 * 🤞🏻 Crossed fingers (Index + Middle close) = Multiplication (×)
 * ✋ Open palm (5 fingers) = Division (÷)
 */
export function recognizeOperator(landmarks, isRightHand) {
  const fingerCount = countFingers(landmarks, isRightHand);
  
  // Get finger positions
  const indexTip = landmarks[8];
  const middleTip = landmarks[12];
  const indexMCP = landmarks[5];
  const middleMCP = landmarks[9];
  
  // Check if fingers are extended
  const indexUp = indexTip.y < indexMCP.y;
  const middleUp = middleTip.y < middleMCP.y;
  
  // Check for crossed fingers (index and middle fingertips close together)
  const fingersDistance = calculateDistance(indexTip, middleTip);
  const isCrossedFingers = fingersDistance < 0.1; // Normalized distance threshold

  // ✊🏻 Fist (0 fingers) = Addition
  if (fingerCount === 0) return '+';
  
  // ☝ One finger (Index up only) = Subtraction  
  if (indexUp && !middleUp && fingerCount === 1) return '-';
  
  // 🤞🏻 Crossed fingers (Index + Middle both up AND close together) = Multiplication
  if (indexUp && middleUp && isCrossedFingers && fingerCount <= 2) return '*';
  
  // ✋ Open palm (5 fingers) = Division
  if (fingerCount === 5) return '/';

  return null;
}

/**
 * Main engine function.
 * CRITICAL: Handles the mirrored video correctly.
 */
export function analyzeHand(landmarks, mediaPipeHandedness) {
  if (!landmarks) return null;

  // MediaPipe detects handedness from RAW camera (non-mirrored)
  // Our video is MIRRORED via CSS, so we must SWAP the labels
  // If MediaPipe says "Left", it's actually the user's RIGHT hand (in mirror)
  // If MediaPipe says "Right", it's actually the user's LEFT hand (in mirror)
  
  const isRightHand = mediaPipeHandedness === 'Left'; // SWAPPED for mirror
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