import { createContext, useContext, useState, useMemo } from 'react';

const AppContext = createContext(null);

export const SCREENS = {
  LANDING: 'LANDING',
  MODE_SELECT: 'MODE_SELECT',
  DOUBT: 'DOUBT',
  QUIZ_CONFIG: 'QUIZ_CONFIG',
  QUIZ: 'QUIZ',
};

export function AppProvider({ children }) {
  const [currentScreen, setCurrentScreen] = useState(SCREENS.LANDING);
  
  // Future quiz settings will be stored here
  const [quizSettings, setQuizSettings] = useState({
    difficulty: 'easy',
    timer: 0, // 0 means no timer
    operations: ['+', '-', '*', '/']
  });

  const navigateTo = (screen) => setCurrentScreen(screen);
  const goBack = () => {
    if (currentScreen === SCREENS.MODE_SELECT) setCurrentScreen(SCREENS.LANDING);
    else if (currentScreen === SCREENS.QUIZ_CONFIG) setCurrentScreen(SCREENS.MODE_SELECT);
    else if (currentScreen === SCREENS.QUIZ) setCurrentScreen(SCREENS.QUIZ_CONFIG);
    else if (currentScreen === SCREENS.DOUBT) setCurrentScreen(SCREENS.MODE_SELECT);
  };

  const updateQuizSettings = (newSettings) => {
    setQuizSettings(prev => ({ ...prev, ...newSettings }));
  };

  const value = useMemo(() => ({
    currentScreen,
    navigateTo,
    goBack,
    quizSettings,
    updateQuizSettings
  }), [currentScreen, quizSettings]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within an AppProvider');
  return context;
}