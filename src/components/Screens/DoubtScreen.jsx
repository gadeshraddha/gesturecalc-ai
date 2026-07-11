import { GestureProvider } from '../../context/GestureContext';
import { GameProvider } from '../../context/GameContext';
import WebcamFeed from '../Vision/WebcamFeed';
import MainDisplay from '../Game/MainDisplay';
import InstructionPanel from '../Game/InstructionPanel';
import { useApp } from '../../context/AppContext';

export default function DoubtScreen() {
  const { goBack } = useApp();

  return (
    <GestureProvider>
      <GameProvider>
        <div className="app-container">
          {/* Background Layer */}
          <div className="layer layer-bg" aria-hidden="true">
            <div className="grid-overlay"></div>
            <div className="scanline"></div>
          </div>

          {/* Vision Layer */}
          <div className="layer layer-vision">
            <WebcamFeed />
          </div>

          {/* UI Layer */}
          <div className="layer layer-ui">
            <header className="app-header">
              <button className="back-btn-header" onClick={goBack}>
                <span className="back-arrow">←</span> Exit Doubt Mode
              </button>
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