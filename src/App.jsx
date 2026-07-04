import { CalculatorProvider } from './context/CalculatorContext';
import { GestureProvider } from './context/GestureContext';
import WebcamFeed from './components/Vision/WebcamFeed';
import DebugInfo from './components/Vision/DebugInfo';

function App() {
  return (
    <GestureProvider>
      <CalculatorProvider>
        <div className="app-container">
          {/* Layer 1: Deep Space Background */}
          <div className="layer layer-bg" aria-hidden="true">
            <div className="grid-overlay"></div>
            <div className="scanline"></div>
          </div>

          {/* Layer 2: Webcam & Vision Processing (Full Screen) */}
          <div className="layer layer-vision">
            <WebcamFeed />
          </div>

          {/* Layer 3: HUD Elements */}
          <div className="layer layer-hud" aria-hidden="true">
            <DebugInfo />
          </div>

          {/* Layer 4: Interactive UI (Side Panel Layout) */}
          <div className="layer layer-ui">
            <header className="app-header">
              <h1 className="app-title neon-text">
                GestureCalc <span className="text-dim">AI</span>
              </h1>
              <div className="system-status">
                <span className="status-dot"></span>
                <span className="status-text">SYSTEM ONLINE</span>
              </div>
            </header>
            
            <main className="app-main">
              {/* Side panel for calculator - no longer blocks the camera feed */}
              <div className="side-panel hud-panel">
                <div className="panel-header">
                  <h2 className="panel-title">Control Module</h2>
                  <div className="panel-indicator"></div>
                </div>
                <div className="panel-content">
                  <p className="mono status-text">AWAITING INPUT MODULES...</p>
                  <div className="gesture-hints">
                    <div className="hint-item"><span className="hint-icon">️</span> Point to Select</div>
                    <div className="hint-item"><span className="hint-icon">👌</span> Pinch to Click</div>
                    <div className="hint-item"><span className="hint-icon">✊</span> Fist to Clear</div>
                  </div>
                </div>
              </div>
            </main>
          </div>
        </div>
      </CalculatorProvider>
    </GestureProvider>
  );
}

export default App;