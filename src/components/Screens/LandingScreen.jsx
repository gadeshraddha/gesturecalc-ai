import { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { getRandomMathFact } from '../../utils/mathFacts';

export default function LandingScreen() {
  const { navigateTo } = useApp();
  const [fact, setFact] = useState('');

  useEffect(() => {
    setFact(getRandomMathFact());
  }, []);

  return (
    <div className="screen-container landing-screen">
      <div className="landing-content">
        <h1 className="landing-title neon-text">Enter the Math Zone!</h1>
        
        <button 
          className="futuristic-btn primary-btn"
          onClick={() => navigateTo('MODE_SELECT')}
        >
          <span className="btn-text">Vamos</span>
          <span className="btn-glow"></span>
        </button>
      </div>

      <div className="landing-footer">
        <div className="fact-container">
          <span className="fact-label mono">DID YOU KNOW?</span>
          <p className="fact-text mono">{fact}</p>
        </div>
      </div>
    </div>
  );
}
