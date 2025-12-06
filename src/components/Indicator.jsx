export function BeatIndicator({beatsPerBar, currentBeat}) {
    return(
        <div className="beat-indicator">
        {Array.from({ length: beatsPerBar }).map((_, i) => (
          <div
            key={i}
            className={`beat-circle ${i === 0 ? "accent" : ""} ${currentBeat === i ? "active" : ""}`}
          />
        ))}
      </div>
    );
}