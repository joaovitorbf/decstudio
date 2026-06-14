export function Transport({ onPlay, onStop, isPlaying, isReady, compiledString }) {
  const displayString = compiledString?.replace(/^\[:PHONE ON\]/, '');
  return (
    <div class="section">
      <div class="section-title">Transport</div>
      <div class="section-body">
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '6px' }}>
          <button
            onClick={onPlay}
            disabled={!isReady || isPlaying}
            class="btn btn-primary"
          >
            {isPlaying ? 'Playing...' : 'Play'}
          </button>
          <button
            onClick={onStop}
            disabled={!isPlaying}
            class="btn btn-danger"
          >
            Stop
          </button>
          <span class={'status ' + (isReady ? 'status-ready' : 'status-notready')} style={{ marginLeft: '12px' }}>
            {isReady ? 'DECtalk ready' : 'Initializing DECtalk...'}
          </span>
        </div>
        <div class="compiled-box">
          {displayString || <span class="compiled-placeholder">No notes — will speak "Hello world!"</span>}
        </div>
      </div>
    </div>
  );
}
