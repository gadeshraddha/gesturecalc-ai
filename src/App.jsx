import { AppProvider, useApp, SCREENS } from './context/AppContext';
import LandingScreen from './components/Screens/LandingScreen';
import ModeSelectionScreen from './components/Screens/ModeSelectionScreen';
import DoubtScreen from './components/Screens/DoubtScreen';

function AppRouter() {
  const { currentScreen } = useApp();

  switch (currentScreen) {
    case SCREENS.LANDING:
      return <LandingScreen />;
    case SCREENS.MODE_SELECT:
      return <ModeSelectionScreen />;
    case SCREENS.DOUBT:
      return <DoubtScreen />;
    // Future screens will be added here
    default:
      return <LandingScreen />;
  }
}

function App() {
  return (
    <AppProvider>
      <div className="app-container">
        {/* Global Background Layer (Persists across non-Doubt screens) */}
        <div className="layer layer-bg" aria-hidden="true">
          <div className="grid-overlay"></div>
          <div className="scanline"></div>
        </div>

        {/* Screen Router */}
        <AppRouter />
      </div>
    </AppProvider>
  );
}

export default App;