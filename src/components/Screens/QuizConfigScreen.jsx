import { useState } from 'react';
import { useApp } from '../../context/AppContext';

export default function QuizConfigScreen() {
  const { goBack, navigateTo, updateQuizSettings, quizSettings } = useApp();
  const [difficulty, setDifficulty] = useState(quizSettings.difficulty);
  const [noTimer, setNoTimer] = useState(quizSettings.timePerQuestion === 0);
  const [timePerQuestion, setTimePerQuestion] = useState(quizSettings.timePerQuestion || 30);
  const [operations, setOperations] = useState(quizSettings.operations);

  const toggleOperation = (op) => {
    if (operations.includes(op)) {
      if (operations.length > 1) {
        setOperations(operations.filter(o => o !== op));
      }
    } else {
      setOperations([...operations, op]);
    }
  };

  const startQuiz = () => {
    updateQuizSettings({ 
      difficulty, 
      timePerQuestion: noTimer ? 0 : timePerQuestion, 
      operations 
    });
    navigateTo('QUIZ');
  };

  const formatTime = (seconds) => {
    if (seconds < 60) return `${seconds}s`;
    const m = Math.floor(seconds / 60);
    return `${m}m`;
  };

  const handleTimerToggle = () => {
    setNoTimer(!noTimer);
  };

  const difficulties = [
    { id: 'easy', label: 'Easy', desc: 'Single Digit' },
    { id: 'medium', label: 'Medium', desc: 'Double Digit' },
    { id: 'hard', label: 'Hard', desc: 'Triple Digit' }
  ];

  return (
    <div className="screen-container config-screen">
      <button className="back-btn" onClick={goBack}>
        <span className="back-arrow">←</span> Previous Screen
      </button>

      <h2 className="screen-title neon-text">Quiz Configuration</h2>

      <div className="config-section">
        <h3 className="section-title">Difficulty</h3>
        <div className="difficulty-cards">
          {difficulties.map(d => (
            <button
              key={d.id}
              className={`config-card ${difficulty === d.id ? 'active' : ''}`}
              onClick={() => setDifficulty(d.id)}
            >
              <span className="card-label">{d.label}</span>
              <span className="card-sub">{d.desc}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="config-section">
        <h3 className="section-title">Time Per Question</h3>
        
        <div className="no-timer-toggle">
          <input
            type="checkbox"
            id="noTimer"
            checked={noTimer}
            onChange={handleTimerToggle}
            className="toggle-checkbox"
          />
          <label htmlFor="noTimer" className="toggle-label">No Timer (Unlimited)</label>
        </div>

        {!noTimer && (
          <div className="timer-slider-container">
            <div style={{ textAlign: 'center', marginBottom: '10px' }}>
              <span className="neon-text" style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>
                {formatTime(timePerQuestion)}
              </span>
            </div>
            <input
              type="range"
              min="5"
              max="900"
              step="5"
              value={timePerQuestion}
              onChange={(e) => setTimePerQuestion(parseInt(e.target.value))}
              className="timer-slider"
            />
            <div className="slider-labels">
              <span>5s</span>
              <span>30s</span>
              <span>1m</span>
              <span>5m</span>
              <span>15m</span>
            </div>
          </div>
        )}
      </div>

      <div className="config-section">
        <h3 className="section-title">Operations</h3>
        <div className="op-chips">
          {['+', '-', '*', '/'].map(op => (
            <button
              key={op}
              className={`op-chip ${operations.includes(op) ? 'active' : ''}`}
              onClick={() => toggleOperation(op)}
            >
              {op === '*' ? '×' : op === '/' ? '÷' : op}
            </button>
          ))}
        </div>
      </div>

      <button className="futuristic-btn start-btn" onClick={startQuiz}>
        Start Quiz
      </button>
    </div>
  );
}