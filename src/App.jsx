import { GameProvider } from './context/GameContext';
import { GestureProvider } from './context/GestureContext';
import WebcamFeed from './components/Vision/WebcamFeed';
import MainDisplay from './components/Game/MainDisplay';
import InstructionPanel from './components/Game/InstructionPanel';

function App() {
  return (
    <GestureProvider>
      <GameProvider>
        <div className="app-container">
          <div className="layer layer-bg" aria-hidden="true">
            <div className="grid-overlay"></div>
            <div className="scanline"></div>
          </div>

          <div className="layer layer-vision">
            <WebcamFeed />
          </div>

          <div className="layer layer-ui">
            <header className="app-header">
              <h1 className="app-title neon-text">
                GestureMath <span className="text-dim">AI</span>
              </h1>
              <div className="system-status">
                <span className="status-dot"></span>
                <span className="status-text">SYSTEM ONLINE</span>
              </div>
            </header>
            
            <main className="app-main-game">
              <MainDisplay />
              <InstructionPanel />
            </main>
          </div>
        </div>
      </GameProvider>
    </GestureProvider>
  );
}

export default App;