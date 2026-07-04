import { createContext, useContext, useReducer, useCallback, useMemo, useRef, useEffect } from 'react';

const GestureContext = createContext(null);

const initialState = {
  webcamStatus: 'idle',
  handDetected: false,
  currentGesture: null,
  confidence: 0,
  landmarks: null,
  cursor: null,
  isClicking: false,
};

function gestureReducer(state, action) {
  switch (action.type) {
    case 'SET_WEBCAM_STATUS':
      return { ...state, webcamStatus: action.payload };
      
    case 'UPDATE_GESTURE_DATA':
      // Always update if landmarks are provided (for vision pipeline)
      if (action.payload.landmarks !== undefined) {
        const handDetected = action.payload.landmarks !== null;
        return {
          ...state,
          handDetected,
          landmarks: action.payload.landmarks,
          // Also update other fields if provided
          currentGesture: action.payload.gesture !== undefined ? action.payload.gesture : state.currentGesture,
          confidence: action.payload.confidence !== undefined ? action.payload.confidence : state.confidence,
          cursor: action.payload.cursor !== undefined ? action.payload.cursor : state.cursor,
          isClicking: action.payload.isClicking !== undefined ? action.payload.isClicking : state.isClicking,
        };
      }
      
      // For gesture recognition updates (no landmarks)
      return {
        ...state,
        currentGesture: action.payload.gesture !== undefined ? action.payload.gesture : state.currentGesture,
        confidence: action.payload.confidence !== undefined ? action.payload.confidence : state.confidence,
        cursor: action.payload.cursor !== undefined ? action.payload.cursor : state.cursor,
        isClicking: action.payload.isClicking !== undefined ? action.payload.isClicking : state.isClicking,
      };
      
    default:
      return state;
  }
}

export function GestureProvider({ children }) {
  const [state, dispatch] = useReducer(gestureReducer, initialState);
  const stateRef = useRef(state);

  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  const setWebcamStatus = useCallback((status) => {
    dispatch({ type: 'SET_WEBCAM_STATUS', payload: status });
  }, []);

  const updateGestureData = useCallback((data) => {
    dispatch({ type: 'UPDATE_GESTURE_DATA', payload: data });
  }, []);

  const value = useMemo(() => ({
    ...state,
    setWebcamStatus,
    updateGestureData
  }), [state, setWebcamStatus, updateGestureData]);

  return (
    <GestureContext.Provider value={value}>
      {children}
    </GestureContext.Provider>
  );
}

export function useGesture() {
  const context = useContext(GestureContext);
  if (!context) {
    throw new Error('useGesture must be used within a GestureProvider');
  }
  return context;
}