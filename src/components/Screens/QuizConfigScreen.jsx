import { useState } from 'react';
import { useApp } from '../../context/AppContext';

export default function QuizConfigScreen() {
  const { goBack, navigateTo, updateQuizSettings, quizSettings } = useApp();
  const [difficulty, setDifficulty] = useState(quizSettings.difficulty);
  const [timer, setTimer] = useState(quizSettings.timer);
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
    updateQuizSettings({ difficulty, timer, operations });
    navigateTo('QUIZ');
  };

  const difficulties = [
    { id: 'easy', label: 'Easy', desc: 'Single Digit' },
    { id: 'medium', label: 'Medium', desc: 'Double Digit' },
    { id: 'hard', label: 'Hard', desc: 'Triple Digit' }
  ];

  const timerOptions = [
    { value: 0, label: 'No Timer' },
    { value: 60, label: '1 Minute' },
    { value: 180, label: '3 Minutes' },
    { value: 300, label: '5 Minutes' },
    { value: 900, label: '15 Minutes' }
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
        <h3 className="section-title">Timer</h3>
        <div className="timer-select">
          {timerOptions.map(t => (
            <button
              key={t.value}
              className={`timer-chip ${timer === t.value ? 'active' : ''}`}
              onClick={() => setTimer(t.value)}
            >
              {t.label}
            </button>
          ))}
        </div>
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