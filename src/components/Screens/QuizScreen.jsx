import { useState, useEffect, useRef, useCallback } from 'react';
import { useApp } from '../../context/AppContext';
import { generateQuestion } from '../../utils/quizGenerator';

export default function QuizScreen() {
  const { goBack, quizSettings } = useApp();
  const [question, setQuestion] = useState(null);
  const [userInput, setUserInput] = useState('');
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(quizSettings.timePerQuestion || 0);
  const [isFinished, setIsFinished] = useState(false);
  const [questionHistory, setQuestionHistory] = useState([]);
  const [showReview, setShowReview] = useState(false);
  const [expandedIndex, setExpandedIndex] = useState(null); // For dropdown review
  const [lastAnswerCorrect, setLastAnswerCorrect] = useState(false);
  const usedQuestionsRef = useRef(new Set());
  const autoAdvanceTimeoutRef = useRef(null);

  // Initialize first question
  useEffect(() => {
    if (!question && !isFinished && !lastAnswerCorrect) {
      const q = generateQuestion(quizSettings.difficulty, quizSettings.operations, usedQuestionsRef.current);
      setQuestion(q);
      if (quizSettings.timePerQuestion > 0) {
        setTimeLeft(quizSettings.timePerQuestion);
      }
    }
  }, [question, isFinished, lastAnswerCorrect, quizSettings]);

  // Timer logic
  useEffect(() => {
    if (quizSettings.timePerQuestion === 0 || isFinished || !question || lastAnswerCorrect) return;
    if (timeLeft <= 0) {
      if (question) {
        setQuestionHistory(prev => [...prev, {
          question: question.question,
          correctAnswer: question.answer,
          userAnswer: null,
          isCorrect: false,
          timedOut: true
        }]);
        setScore(s => s - 1);
      }
      setLastAnswerCorrect(false);
      setQuestion(null);
      return;
    }
    const timerId = setInterval(() => setTimeLeft(t => t - 1), 1000);
    return () => clearInterval(timerId);
  }, [timeLeft, quizSettings.timePerQuestion, isFinished, question, lastAnswerCorrect]);

  // Keyboard support
  const handleKeyDown = useCallback((e) => {
    if (isFinished || showReview || lastAnswerCorrect) return;
    if (e.key >= '0' && e.key <= '9') {
      handleInput(e.key);
    } else if (e.key === 'Enter') {
      handleInput('SUBMIT');
    } else if (e.key === 'Backspace') {
      handleInput('DEL');
    }
  }, [isFinished, showReview, lastAnswerCorrect, userInput, question]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  const handleInput = (val) => {
    if (isFinished || showReview || lastAnswerCorrect) return;
    
    if (val === 'DEL') {
      setUserInput(prev => prev.slice(0, -1));
    } else if (val === 'SUBMIT') {
      if (userInput === '' || !question) return;
      processAnswer(parseInt(userInput));
    } else {
      // INSTANT CHECK: If adding this digit makes the answer correct, trigger immediately
      const newInput = userInput + val;
      const numVal = parseInt(newInput);
      
      if (question && numVal === question.answer) {
        processAnswer(numVal);
      } else {
        setUserInput(newInput);
      }
    }
  };

  const processAnswer = (answerVal) => {
    if (!question) return;
    const isCorrect = answerVal === question.answer;
    
    setQuestionHistory(prev => [...prev, {
      question: question.question,
      correctAnswer: question.answer,
      userAnswer: answerVal,
      isCorrect,
      timedOut: false
    }]);
    
    if (isCorrect) {
      setScore(s => s + 1);
      setLastAnswerCorrect(true);
      setUserInput('');
      autoAdvanceTimeoutRef.current = setTimeout(() => {
        setLastAnswerCorrect(false);
        setQuestion(null);
      }, 600); // Slightly longer delay to see the "Correct" flash
    } else {
      setScore(s => s - 1);
      setUserInput('');
      setQuestion(null); // Move to next even if wrong
    }
  };

  useEffect(() => {
    return () => {
      if (autoAdvanceTimeoutRef.current) clearTimeout(autoAdvanceTimeoutRef.current);
    };
  }, []);

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const finishQuiz = () => {
    setIsFinished(true);
    setShowReview(true);
  };

  // --- REVIEW UI ---
  if (isFinished && showReview) {
    return (
      <div className="screen-container quiz-screen result-screen">
        <button className="back-btn" onClick={goBack}>
          <span className="back-arrow">←</span> Back to Menu
        </button>
        
        <h2 className="screen-title neon-text">Quiz Complete!</h2>
        
        <div className="result-box">
          <p className="result-score">Final Score: <span className={score >= 0 ? 'text-success' : 'text-danger'}>{score}</span></p>
          <div className="result-stats">
            <p className="result-correct">Correct: <span className="text-success">{questionHistory.filter(q => q.isCorrect).length}</span></p>
            <p className="result-wrong">Wrong: <span className="text-danger">{questionHistory.filter(q => !q.isCorrect).length}</span></p>
          </div>
        </div>

        <div className="review-section">
          <h3 className="section-title">History Log (Click to Expand)</h3>
          <div className="review-list">
            {questionHistory.map((item, index) => (
              <div 
                key={index} 
                className={`review-item ${item.isCorrect ? 'correct' : 'wrong'} ${expandedIndex === index ? 'expanded' : ''}`}
                onClick={() => setExpandedIndex(expandedIndex === index ? null : index)}
              >
                <div className="review-header">
                  <span className="review-q-text">{item.question}</span>
                  <span className="review-toggle-icon">{expandedIndex === index ? '−' : '+'}</span>
                </div>
                
                {expandedIndex === index && (
                  <div className="review-details">
                    <div className="detail-row">
                      <span>Your Answer:</span> 
                      <span className={item.isCorrect ? 'text-success' : 'text-danger'}>
                        {item.timedOut ? 'Time Out' : item.userAnswer}
                      </span>
                    </div>
                    {!item.isCorrect && (
                      <div className="detail-row">
                        <span>Correct Answer:</span> 
                        <span className="text-success">{item.correctAnswer}</span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="result-actions">
          <button className="futuristic-btn start-btn" onClick={() => window.location.reload()}>New Quiz</button>
        </div>
      </div>
    );
  }

  // --- QUIZ UI ---
  return (
    <div className="screen-container quiz-screen">
      <button className="back-btn" onClick={goBack}>
        <span className="back-arrow">←</span> Exit Quiz
      </button>

      <div className="quiz-header">
        <div className="quiz-stat">
          <span className="stat-label">Score</span>
          <span className={`stat-value ${score < 0 ? 'text-danger' : 'neon-text'}`}>{score}</span>
        </div>
        {quizSettings.timePerQuestion > 0 && (
          <div className="quiz-stat timer">
            <span className="stat-label">Time</span>
            <span className={`stat-value ${timeLeft < 10 ? 'text-danger' : 'neon-text'}`}>
              {formatTime(timeLeft)}
            </span>
          </div>
        )}
      </div>

      <div className="question-display">
        <h1 className="question-text">{question ? question.question : '...'}</h1>
        <div className={`answer-input mono ${lastAnswerCorrect ? 'correct-answer' : ''}`}>
          {userInput || <span className="placeholder">?</span>}
        </div>
        {lastAnswerCorrect && <p className="correct-message neon-text">✓ Correct!</p>}
      </div>

      <div className="virtual-keypad">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(key => (
          <button key={key} className="key-btn" onClick={() => handleInput(key)}>{key}</button>
        ))}
        <button className="key-btn del-key" onClick={() => handleInput('DEL')}>←</button>
        <button key={0} className="key-btn" onClick={() => handleInput(0)}>0</button>
        <button className="key-btn submit-key" onClick={() => handleInput('SUBMIT')}>✓</button>
      </div>

      <button className="finish-btn" onClick={finishQuiz}>Finish Quiz</button>
    </div>
  );
}