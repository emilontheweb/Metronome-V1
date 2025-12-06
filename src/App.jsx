import { useRef, useState, useEffect } from "react";
import "./App.css";
import { BeatIndicator } from "./components/Indicator";
import { VolumeControl } from "./components/VolumeControl";
import { Controls } from "./components/Controls";
import { TimeSignatureSelector } from "./components/TimeSignatureSelector";

export default function App() {
  
  //Clicks
  const accentClick = useRef(new Audio("/Perc_MetronomeQuartz_hi.wav"));
  const click = useRef(new Audio("/Perc_MetronomeQuartz_lo.wav"));

  //Audio
  const audioCtxRef = useRef(null);
  const gainRef = useRef(null);
  const intervalRef = useRef(null);

  //Toggle and bpm
  const [isPlaying, setIsPlaying] = useState(false);
  const [bpm, setBpm] = useState("100");

  //Volume settings
  const BASE_GAIN = 4;
  const [volume, setVolume] = useState(BASE_GAIN);

  //Beat
  const beatRef = useRef(0);
  const [currentBeat, setCurrentBeat] = useState(0);

  const [timeSignature, setTimeSignature] = useState("4/4");
  const [beatsPerBar, setBeatsPerBar] = useState(4);

  //Time signatures
  const TIME_SIGNATURES = [
    {id: "4/4", label: "4/4", beatsPerBar: 4},
    {id: "1/4", label: "1/4", beatsPerBar: 1},
    {id: "2/4", label: "2/4", beatsPerBar: 2},
    {id: "3/4", label: "3/4", beatsPerBar: 3},
  ]
  
  
  useEffect(() => {
    // update gain if WebAudio graph exists, otherwise set element volume (clamped to 1)
    if (gainRef.current && audioCtxRef.current) {
      gainRef.current.gain.setValueAtTime(volume, audioCtxRef.current.currentTime);
    } else {
      const v = Math.min(volume, 1);
      if (accentClick.current) accentClick.current.volume = v;
      if (click.current) click.current.volume = v;
    }
  }, [volume]);

  const setupAudioGraph = () => {
    if (audioCtxRef.current) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    const ctx = new AudioCtx();

    // create media sources and a single shared gain node
    const accentSrc = ctx.createMediaElementSource(accentClick.current);
    const clickSrc = ctx.createMediaElementSource(click.current);
    const gain = ctx.createGain();
    gain.gain.value = volume;

    accentSrc.connect(gain);
    clickSrc.connect(gain);
    gain.connect(ctx.destination);

    audioCtxRef.current = ctx;
    gainRef.current = gain;
  };

  const playTick = () => {
    const beat = beatRef.current % beatsPerBar;

    if (beat === 0) {
      accentClick.current.currentTime = 0;
      accentClick.current.play();
    } else {
      click.current.currentTime = 0;
      click.current.play();
    }

    setCurrentBeat(beat);
    beatRef.current = beat + 1;
  };

  const start = () => {
    // create audio graph from user gesture and resume if suspended
    setupAudioGraph();
    if (audioCtxRef.current && audioCtxRef.current.state === "suspended") {
      audioCtxRef.current.resume();
    }

    setIsPlaying(true);
    const bpmNumber = parseFloat(bpm) || 100;
    beatRef.current = 0;
    setCurrentBeat(0);
    playTick();
    intervalRef.current = setInterval(playTick, (60 / bpmNumber) * 1000);
  };

  const stop = () => {
    setIsPlaying(false);
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    beatRef.current = 0;
    setCurrentBeat(0);

    accentClick.current.pause();
    accentClick.current.currentTime = 0;
    click.current.pause();
    click.current.currentTime = 0;
  };

  const handleTimeSignatureChange = (id) => {
    const sig = TIME_SIGNATURES.find((s) => s.id === id);
    if (!sig) return;

    setTimeSignature(id);
    setBeatsPerBar(sig.beatsPerBar);
    beatRef.current = 0;
    setCurrentBeat(0);
  }

  return (
    <div className="app">
      <h1>Simple metronome</h1>

      <BeatIndicator
        beatsPerBar={beatsPerBar}
        currentBeat={currentBeat}
      />

      <div className="bpm-module">
        <label>BPM: </label>
        <input
          type="number"
          value={bpm}
          onChange={(e) => setBpm(e.target.value)}
        />
      </div>

      <TimeSignatureSelector
        value={timeSignature}
        onChange={handleTimeSignatureChange}
        options={TIME_SIGNATURES}
      />

      <VolumeControl 
        volume={volume}
        setVolume={setVolume}
        BASE_GAIN={BASE_GAIN}
      />

      <Controls 
        isPlaying={isPlaying}
        start={start}
        stop={stop}
      />
    </div>
  );
}
