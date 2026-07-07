import { useGame } from '../../context/GameContext';

export default function MainDisplay() {
  const { num1Str, num2Str, operator, result, phase } = useGame();

  return (
    <div className="main-display">
      <div className="equation-container">
        <div className={`equation-part ${num1Str ? 'active' : 'dim'}`}>
          {num1Str || '?'}
        </div>
        <div className={`equation-part ${operator ? 'active' : 'dim'}`}>
          {operator || '?'}
        </div>
        <div className={`equation-part ${num2Str ? 'active' : 'dim'}`}>
          {num2Str || '?'}
        </div>
        <div className="equation-part active">=</div>
        <div className={`equation-part result ${result ? 'active' : 'dim'}`}>
          {result || '?'}
        </div>
      </div>
      {phase === 'SHOWING_RESULT' && <div className="success-flash"></div>}
    </div>
  );
}