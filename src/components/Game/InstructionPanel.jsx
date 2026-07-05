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
        <h3 className="legend-title mono">OPERATOR LEGEND (Right Hand)</h3>
        <div className="legend-grid">
          <div className="legend-item"><span className="legend-icon">✋</span> <span>+</span></div>
          <div className="legend-item"><span className="legend-icon">☝️</span> <span>-</span></div>
          <div className="legend-item"><span className="legend-icon">👍</span> <span>*</span></div>
          <div className="legend-item"><span className="legend-icon">🤟</span> <span>/</span></div>
        </div>
      </div>
    </div>
  );
}