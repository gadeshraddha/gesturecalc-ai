import { createContext, useContext, useReducer, useCallback, useMemo } from 'react';
import { evaluate } from '../services/mathEngine';

const CalculatorContext = createContext(null);

const initialState = {
  expression: '',
  history: [],
  result: null,
  error: null,
};

function calculatorReducer(state, action) {
  switch (action.type) {
    case 'APPEND':
      return { ...state, expression: state.expression + action.payload, error: null };
    case 'CLEAR':
      return { ...initialState };
    case 'DELETE':
      return { ...state, expression: state.expression.slice(0, -1), error: null };
    case 'CALCULATE': {
      if (!state.expression) return state;
      try {
        const res = evaluate(state.expression);
        const formattedRes = Number.isInteger(res) 
          ? res.toString() 
          : parseFloat(res.toFixed(8)).toString();
          
        return {
          ...state,
          result: formattedRes,
          history: [{ expression: state.expression, result: formattedRes }, ...state.history].slice(0, 15),
          expression: '',
          error: null,
        };
      } catch (e) {
        return { ...state, error: e.message };
      }
    }
    default:
      return state;
  }
}

export function CalculatorProvider({ children }) {
  const [state, dispatch] = useReducer(calculatorReducer, initialState);

  const append = useCallback((val) => dispatch({ type: 'APPEND', payload: val }), []);
  const clear = useCallback(() => dispatch({ type: 'CLEAR' }), []);
  const deleteLast = useCallback(() => dispatch({ type: 'DELETE' }), []);
  const calculate = useCallback(() => dispatch({ type: 'CALCULATE' }), []);

  // New method to handle button presses uniformly
  const pressButton = useCallback((value) => {
    if (value === 'C') clear();
    else if (value === 'DEL') deleteLast();
    else if (value === '=') calculate();
    else append(value);
  }, [clear, deleteLast, calculate, append]);

  const value = useMemo(() => ({
    ...state,
    append,
    clear,
    deleteLast,
    calculate,
    pressButton
  }), [state, append, clear, deleteLast, calculate, pressButton]);

  return (
    <CalculatorContext.Provider value={value}>
      {children}
    </CalculatorContext.Provider>
  );
}

export function useCalculator() {
  const context = useContext(CalculatorContext);
  if (!context) {
    throw new Error('useCalculator must be used within a CalculatorProvider');
  }
  return context;
}