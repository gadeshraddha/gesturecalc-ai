import { useApp } from '../../context/AppContext';

export default function ModeSelectionScreen() {
  const { navigateTo, goBack } = useApp();

  return (
    <div className="screen-container mode-screen">
      <button className="back-btn" onClick={goBack}>
        <span className="back-arrow">←</span> Previous Screen
      </button>

      <h2 className="screen-title neon-text">Select Your Mode</h2>

      <div className="mode-cards">
        <button 
          className="mode-card doubt-card"
          onClick={() => navigateTo('DOUBT')}
        >
          <div className="card-icon">🤔</div>
          <h3 className="card-title">Doubt</h3>
          <p className="card-desc">Gesture Calculator</p>
          <div className="card-glow"></div>
        </button>

        <button 
          className="mode-card quiz-card"
          onClick={() => navigateTo('QUIZ_CONFIG')}
        >
          <div className="card-icon">🎯</div>
          <h3 className="card-title">Quiz</h3>
          <p className="card-desc">Test Your Skills</p>
          <div className="card-glow"></div>
        </button>
      </div>
    </div>
  );
}