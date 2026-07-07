import { createContext, useContext, useReducer, useCallback, useMemo, useEffect, useRef } from 'react';
import { evaluate } from '../services/mathEngine';

const GameContext = createContext(null);

const PHASES = {
  BUILDING_NUM1: 'BUILDING_NUM1',
  SET_OPERATOR: 'SET_OPERATOR',
  BUILDING_NUM2: 'BUILDING_NUM2',
  CALCULATING: 'CALCULATING',
  SHOWING_RESULT: 'SHOWING_RESULT',
};

const initialState = {
  phase: PHASES.BUILDING_NUM1,
  num1Str: '',
  num2Str: '',
  operator: null,
  result: null,
  message: "Show a digit (0-5) with LEFT hand. Use RIGHT hand  to confirm.",
  lastGesture: null,
};

function gameReducer(state, action) {
  switch (action.type) {
    case 'APPEND_DIGIT_1':
      if (state.num1Str.length >= 3) return state; // Max 3 digits
      return {
        ...state,
        num1Str: state.num1Str + action.payload,
        message: `Added ${action.payload}. Show next digit (LEFT) or 👍 to confirm, or an operator (RIGHT) to finish.`,
        lastGesture: `Num1: ${state.num1Str + action.payload}`
      };
    case 'SET_OPERATOR':
      // If there's a pending digit from left hand that wasn't confirmed, we auto-confirm it
      return {
        ...state,
        operator: action.payload,
        phase: PHASES.BUILDING_NUM2,
        num2Str: '',
        message: `Operator ${action.payload} locked! Now build the second number with LEFT hand.`,
        lastGesture: `${state.lastGesture} -> Op: ${action.payload}`
      };
    case 'APPEND_DIGIT_2':
      if (state.num2Str.length >= 3) return state;
      return {
        ...state,
        num2Str: state.num2Str + action.payload,
        message: `Added ${action.payload}. Show next digit (LEFT) or 👍 to confirm.`,
        lastGesture: `Num2: ${state.num2Str + action.payload}`
      };
    case 'START_CALCULATION':
      return { ...state, phase: PHASES.CALCULATING, message: "Calculating..." };
    case 'SHOW_RESULT': {
      try {
        const n1 = parseInt(state.num1Str, 10);
        const n2 = parseInt(state.num2Str, 10);
        const expression = `${n1} ${state.operator} ${n2}`;
        const res = evaluate(expression);
        const formattedRes = Number.isInteger(res) ? res.toString() : parseFloat(res.toFixed(4)).toString();
        return {
          ...state,
          phase: PHASES.SHOWING_RESULT,
          result: formattedRes,
          message: `${expression} = ${formattedRes}. Show  with BOTH hands to reset.`,
          lastGesture: `Result: ${formattedRes}`
        };
      } catch (e) {
        return { ...state, phase: PHASES.BUILDING_NUM1, num1Str: '', num2Str: '', operator: null, message: "Math error! Let's try again." };
      }
    }
    case 'RESET':
      return { ...initialState };
    default:
      return state;
  }
}

export function GameProvider({ children }) {
  const [state, dispatch] = useReducer(gameReducer, initialState);
  const calcTimerRef = useRef(null);

  // Auto-calculate when in CALCULATING phase
  useEffect(() => {
    if (state.phase === PHASES.CALCULATING) {
      calcTimerRef.current = setTimeout(() => {
        dispatch({ type: 'SHOW_RESULT' });
      }, 1500); // 1.5 second dramatic pause
    }
    return () => clearTimeout(calcTimerRef.current);
  }, [state.phase]);

  const appendDigit1 = useCallback((d) => dispatch({ type: 'APPEND_DIGIT_1', payload: d }), []);
  const appendDigit2 = useCallback((d) => dispatch({ type: 'APPEND_DIGIT_2', payload: d }), []);
  const setOperator = useCallback((op) => dispatch({ type: 'SET_OPERATOR', payload: op }), []);
  const startCalculation = useCallback(() => dispatch({ type: 'START_CALCULATION' }), []);
  const resetGame = useCallback(() => dispatch({ type: 'RESET' }), []);

  const value = useMemo(() => ({
    ...state,
    appendDigit1,
    appendDigit2,
    setOperator,
    startCalculation,
    resetGame
  }), [state, appendDigit1, appendDigit2, setOperator, startCalculation, resetGame]);

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}

export function useGame() {
  const context = useContext(GameContext);
  if (!context) throw new Error('useGame must be used within a GameProvider');
  return context;
}