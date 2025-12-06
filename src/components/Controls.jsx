export function Controls({ isPlaying, start, stop }){
    return(
        <div className="controls">
        {!isPlaying ? (
          <button onClick={start}>Start</button>
        ) : (
          <button onClick={stop}>Stop</button>
        )}
      </div>
    )
}