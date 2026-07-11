import { AppProvider, useApp, SCREENS } from './context/AppContext';
import LandingScreen from './components/Screens/LandingScreen';
import ModeSelectionScreen from './components/Screens/ModeSelectionScreen';
import DoubtScreen from './components/Screens/DoubtScreen';
import QuizConfigScreen from './components/Screens/QuizConfigScreen';
import QuizScreen from './components/Screens/QuizScreen';

function AppRouter() {
  const { currentScreen } = useApp();

  switch (currentScreen) {
    case SCREENS.LANDING:
      return <LandingScreen />;
    case SCREENS.MODE_SELECT:
      return <ModeSelectionScreen />;
    case SCREENS.DOUBT:
      return <DoubtScreen />;
    case SCREENS.QUIZ_CONFIG:
      return <QuizConfigScreen />;
    case SCREENS.QUIZ:
      return <QuizScreen />;
    default:
      return <LandingScreen />;
  }
}

function App() {
  return (
    <AppProvider>
      <div className="app-container">
        <div className="layer layer-bg" aria-hidden="true">
          <div className="grid-overlay"></div>
          <div className="scanline"></div>
        </div>
        <AppRouter />
      </div>
    </AppProvider>
  );
}

export default App;