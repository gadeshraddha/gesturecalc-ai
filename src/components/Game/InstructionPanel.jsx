import { useGame } from '../../context/GameContext';

export default function InstructionPanel() {
  const { message } = useGame();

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
        <h3 className="legend-title mono">LEFT HAND (Builder)</h3>
        <div className="legend-text">
          <p>Show 0-5 fingers to build digits.</p>
        </div>
        
        <h3 className="legend-title mono">RIGHT HAND (Boss)</h3>
        <div className="legend-grid">
          <div className="legend-item">
            <span className="legend-icon">👍</span> 
            <span>OK</span>
            <span className="legend-desc">Confirm Digit</span>
          </div>
          <div className="legend-item">
            <span className="legend-icon">✊</span> 
            <span>+</span>
            <span className="legend-desc">Addition</span>
          </div>
          <div className="legend-item">
            <span className="legend-icon">☝️</span> 
            <span>-</span>
            <span className="legend-desc">Subtract</span>
          </div>
          <div className="legend-item">
            <span className="legend-icon">🤞</span> 
            <span>×</span>
            <span className="legend-desc">Multiply</span>
          </div>
          <div className="legend-item">
            <span className="legend-icon">✋</span> 
            <span>÷</span>
            <span className="legend-desc">Divide</span>
          </div>
        </div>
      </div>
    </div>
  );
}