import { createContext, useContext, useReducer, useCallback, useMemo } from 'react';
import { evaluate } from '../services/mathEngine';

const GameContext = createContext(null);

const PHASES = {
  AWAITING_NUM1: 'AWAITING_NUM1',
  AWAITING_OP: 'AWAITING_OP',
  AWAITING_NUM2: 'AWAITING_NUM2',
  SHOWING_RESULT: 'SHOWING_RESULT',
};

const initialState = {
  phase: PHASES.AWAITING_NUM1,
  num1: null,
  operator: null,
  num2: null,
  result: null,
  message: "Show a number (0-5) with your LEFT hand!",
  lastGesture: null,
};

function gameReducer(state, action) {
  switch (action.type) {
    case 'SET_NUMBER_1':
      return {
        ...state,
        num1: action.payload,
        phase: PHASES.AWAITING_OP,
        message: "Great! Now show an operator (+, -, *, /) with your RIGHT hand.",
        lastGesture: `Left Hand: ${action.payload}`
      };
    case 'SET_OPERATOR':
      return {
        ...state,
        operator: action.payload,
        phase: PHASES.AWAITING_NUM2,
        message: `Operator ${action.payload} locked! Show the next number (0-5) with your LEFT hand.`,
        lastGesture: `${state.lastGesture} -> Right Hand: ${action.payload}`
      };
    case 'SET_NUMBER_2':
      try {
        const expression = `${state.num1} ${state.operator} ${action.payload}`;
        const res = evaluate(expression);
        const formattedRes = Number.isInteger(res) ? res.toString() : parseFloat(res.toFixed(4)).toString();
        
        return {
          ...state,
          num2: action.payload,
          result: formattedRes,
          phase: PHASES.SHOWING_RESULT,
          message: `Correct! ${expression} = ${formattedRes}. Open both hands to reset.`,
          lastGesture: `${state.lastGesture} -> Left Hand: ${action.payload}`
        };
      } catch (e) {
        return { ...state, message: "Calculation error. Try again.", phase: PHASES.AWAITING_NUM1 };
      }
    case 'RESET':
      return { ...initialState, message: "Show a number (0-5) with your LEFT hand!" };
    case 'UPDATE_LAST_GESTURE':
      return { ...state, lastGesture: action.payload };
    default:
      return state;
  }
}

export function GameProvider({ children }) {
  const [state, dispatch] = useReducer(gameReducer, initialState);

  const setNumber1 = useCallback((n) => dispatch({ type: 'SET_NUMBER_1', payload: n }), []);
  const setOperator = useCallback((op) => dispatch({ type: 'SET_OPERATOR', payload: op }), []);
  const setNumber2 = useCallback((n) => dispatch({ type: 'SET_NUMBER_2', payload: n }), []);
  const resetGame = useCallback(() => dispatch({ type: 'RESET' }), []);
  const updateLastGesture = useCallback((g) => dispatch({ type: 'UPDATE_LAST_GESTURE', payload: g }), []);

  const value = useMemo(() => ({
    ...state,
    setNumber1,
    setOperator,
    setNumber2,
    resetGame,
    updateLastGesture
  }), [state, setNumber1, setOperator, setNumber2, resetGame, updateLastGesture]);

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}

export function useGame() {
  const context = useContext(GameContext);
  if (!context) throw new Error('useGame must be used within a GameProvider');
  return context;
}