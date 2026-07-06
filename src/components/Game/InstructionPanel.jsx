import { useGame } from '../../context/GameContext';

export default function InstructionPanel() {
  const { message, phase } = useGame();

  return (
    <div className="instruction-panel">
      <div className="panel-header">
        <h2 className="panel-title">MISSION CONTROL</h2>
        <div className="panel-indicator"></div>
      </div>
      
      <div className="current-instruction">
        <p className="mono status-text">{message}</p>
      </div>

      <div className="gesture-legend">
        <h3 className="legend-title mono">NUMBER GESTURES (Left Hand)</h3>
        <div className="legend-text">
          <p>Show 0-5 fingers to input numbers</p>
        </div>
        
        <h3 className="legend-title mono">OPERATOR GESTURES (Right Hand)</h3>
        <div className="legend-grid">
          <div className="legend-item">
            <span className="legend-icon">✊</span> 
            <span>+</span>
            <span className="legend-desc">Fist</span>
          </div>
          <div className="legend-item">
            <span className="legend-icon">☝️</span> 
            <span>-</span>
            <span className="legend-desc">One Finger</span>
          </div>
          <div className="legend-item">
            <span className="legend-icon">🤞</span> 
            <span>×</span>
            <span className="legend-desc">Crossed</span>
          </div>
          <div className="legend-item">
            <span className="legend-icon">✋</span> 
            <span>÷</span>
            <span className="legend-desc">Open Palm</span>
          </div>
        </div>
      </div>
    </div>
  );
}