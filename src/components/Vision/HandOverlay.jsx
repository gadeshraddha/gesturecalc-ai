/**
 * Renders the canvas overlay used by MediaPipe to draw hand landmarks.
 * @param {Object} props - Contains canvasRef to attach to the canvas element.
 */
export default function HandOverlay({ canvasRef }) {
  return (
    <canvas 
      ref={canvasRef} 
      className="hand-overlay-canvas" 
      aria-hidden="true" 
    />
  );
}