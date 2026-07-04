import { useGesture } from '../../context/GestureContext';

export default function DebugInfo() {
  const { webcamStatus, handDetected, confidence, currentGesture, cursor, isClicking } = useGesture();

  return (
    <div className="debug-overlay">
      <div className="debug-item">
        <span className="debug-label">Status:</span>
        <span className={`debug-value ${webcamStatus}`}>{webcamStatus.toUpperCase()}</span>
      </div>
      <div className="debug-item">
        <span className="debug-label">Hand:</span>
        <span className={`debug-value ${handDetected ? 'detected' : 'none'}`}>
          {handDetected ? 'DETECTED' : 'NONE'}
        </span>
      </div>
      <div className="debug-item">
        <span className="debug-label">Gesture:</span>
        <span className={`debug-value ${isClicking ? 'clicking' : ''}`}>
          {isClicking ? 'CLICK!' : (currentGesture || 'IDLE')}
        </span>
      </div>
      <div className="debug-item">
        <span className="debug-label">Confidence:</span>
        <span className="debug-value">{(confidence * 100).toFixed(0)}%</span>
      </div>
      {cursor && (
        <div className="debug-item">
          <span className="debug-label">Cursor:</span>
          <span className="debug-value">{cursor.x.toFixed(2)}, {cursor.y.toFixed(2)}</span>
        </div>
      )}
    </div>
  );
}