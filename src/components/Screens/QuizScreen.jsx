import { useState, useEffect, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import { generateQuestion } from '../../utils/quizGenerator';

export default function QuizScreen() {
  const { goBack, quizSettings } = useApp();
  const [question, setQuestion] = useState(null);
  const [userInput, setUserInput] = useState('');
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(quizSettings.timer);
  const [isFinished, setIsFinished] = useState(false);
  const usedQuestionsRef = useRef(new Set());

  // Initialize first question
  useEffect(() => {
    if (!question && !isFinished) {
      const q = generateQuestion(quizSettings.difficulty, quizSettings.operations, usedQuestionsRef.current);
      setQuestion(q);
    }
  }, [question, isFinished, quizSettings]);

  // Timer logic
  useEffect(() => {
    if (quizSettings.timer === 0 || isFinished) return;
    if (timeLeft <= 0) {
      setIsFinished(true);
      return;
    }
    const timerId = setInterval(() => setTimeLeft(t => t - 1), 1000);
    return () => clearInterval(timerId);
  }, [timeLeft, quizSettings.timer, isFinished]);

  const handleInput = (val) => {
    if (isFinished) return;
    if (val === 'DEL') setUserInput(prev => prev.slice(0, -1));
    else if (val === 'SUBMIT') {
      if (userInput === '' || !question) return;
      if (parseInt(userInput) === question.answer) {
        setScore(s => s + 1);
      }
      setUserInput('');
      setQuestion(null); // Triggers new question generation
    } else {
      setUserInput(prev => prev + val);
    }
  };

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  if (isFinished) {
    return (
      <div className="screen-container quiz-screen result-screen">
        <h2 className="screen-title neon-text">Quiz Complete!</h2>
        <div className="result-box">
          <p className="result-score">Score: <span>{score}</span></p>
          <p className="result-total">Questions Attempted: <span>{usedQuestionsRef.current.size}</span></p>
        </div>
        <div className="result-actions">
          <button className="futuristic-btn" onClick={goBack}>Back to Config</button>
        </div>
      </div>
    );
  }

  return (
    <div className="screen-container quiz-screen">
      <button className="back-btn" onClick={goBack}>
        <span className="back-arrow">←</span> Exit Quiz
      </button>

      <div className="quiz-header">
        <div className="quiz-stat">
          <span className="stat-label">Score</span>
          <span className="stat-value neon-text">{score}</span>
        </div>
        {quizSettings.timer > 0 && (
          <div className="quiz-stat timer">
            <span className="stat-label">Time</span>
            <span className={`stat-value ${timeLeft < 30 ? 'text-danger' : 'neon-text'}`}>
              {formatTime(timeLeft)}
            </span>
          </div>
        )}
      </div>

      <div className="question-display">
        <h1 className="question-text">{question ? question.question : '...'}</h1>
        <div className="answer-input mono">
          {userInput || <span className="placeholder">?</span>}
        </div>
      </div>

      <div className="virtual-keypad">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 'DEL', 0, 'SUBMIT'].map(key => (
          <button
            key={key}
            className={`key-btn ${key === 'SUBMIT' ? 'submit-key' : ''} ${key === 'DEL' ? 'del-key' : ''}`}
            onClick={() => handleInput(key)}
          >
            {key === 'DEL' ? '' : key === 'SUBMIT' ? '✓' : key}
          </button>
        ))}
      </div>
    </div>
  );
}