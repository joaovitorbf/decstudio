export function Transport({ onPlay, onStop, isPlaying, isReady, compiledString }) {
  return (
    <div style={{ padding: '8px 0' }}>
      <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '6px' }}>
        <button
          onClick={onPlay}
          disabled={!isReady || isPlaying}
          style={{
            padding: '8px 20px',
            background: isReady && !isPlaying ? '#2a5' : '#444',
            color: '#fff',
            border: 'none',
            borderRadius: '4px',
            cursor: isReady && !isPlaying ? 'pointer' : 'not-allowed',
            fontSize: '14px',
          }}
        >
          {isPlaying ? 'Playing...' : 'Play'}
        </button>
        <button
          onClick={onStop}
          disabled={!isPlaying}
          style={{
            padding: '8px 20px',
            background: isPlaying ? '#a33' : '#444',
            color: '#fff',
            border: 'none',
            borderRadius: '4px',
            cursor: isPlaying ? 'pointer' : 'not-allowed',
            fontSize: '14px',
          }}
        >
          Stop
        </button>
        <span style={{ color: isReady ? '#4a4' : '#a44', fontSize: '12px', marginLeft: '12px' }}>
          {isReady ? 'DECtalk ready' : 'Initializing DECtalk...'}
        </span>
      </div>
      <div
        style={{
          background: '#1a1a1a',
          border: '1px solid #333',
          borderRadius: '4px',
          padding: '6px 10px',
          fontFamily: 'monospace',
          fontSize: '13px',
          color: '#8c8',
          overflowX: 'auto',
          whiteSpace: 'pre',
        }}
      >
        {compiledString || <span style={{ color: '#666' }}>No notes — will speak "Hello world!"</span>}
      </div>
    </div>
  );
}
