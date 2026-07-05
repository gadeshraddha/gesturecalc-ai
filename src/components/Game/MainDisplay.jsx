import { useGame } from '../../context/GameContext';

export default function MainDisplay() {
  const { num1, operator, num2, result, phase } = useGame();

  return (
    <div className="main-display">
      <div className="equation-container">
        <div className={`equation-part ${num1 !== null ? 'active' : 'dim'}`}>
          {num1 !== null ? num1 : '?'}
        </div>
        <div className={`equation-part ${operator ? 'active' : 'dim'}`}>
          {operator || '?'}
        </div>
        <div className={`equation-part ${num2 !== null ? 'active' : 'dim'}`}>
          {num2 !== null ? num2 : '?'}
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