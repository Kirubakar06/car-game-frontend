import { useEffect, useState } from "react";
import {
  ArrowDown,
  ArrowRight,
  Bike,
  CarFront,
  Check,
  CirclePlay,
  Clock3,
  Flag,
  Gauge,
  MapPin,
  Paintbrush,
  Shield,
  Sparkles,
  Trophy,
  Wrench,
  Zap,
} from "lucide-react";
import { motion } from "framer-motion";
import type { CSSProperties } from "react";
import { RaceGame, type VehicleType } from "./RaceGame";

type RacingPageProps = {
  vehicle: VehicleType;
};

const paintOptions = [
  { name: "Ultraviolet", color: "#9d7aff" },
  { name: "Ion Blue", color: "#32d7ff" },
  { name: "Crimson", color: "#ff476f" },
  { name: "Solar", color: "#ffba50" },
  { name: "Phantom", color: "#dce2f4" },
];

const carModels = ["Vortex GT", "Apex R", "Nightfall RS"];
const bikeModels = ["Valkyrie 900", "Apex RR", "Phantom X"];
const trackOptions = [
  { name: "Neon Coast", detail: "CITY CIRCUIT", style: "neon-coast" },
  { name: "Alpine Pass", detail: "MOUNTAIN RUN", style: "alpine-pass" },
  { name: "Sunset Valley", detail: "CANYON LOOP", style: "sunset-valley" },
];

const carModes = [
  { name: "Quick Race", detail: "Jump straight into the race.", icon: Zap },
  { name: "Career Mode", detail: "Build your racing legacy.", icon: Trophy },
  { name: "Time Trial", detail: "Beat your best lap.", icon: Clock3 },
];

const bikeModes = [
  { name: "Quick Race", detail: "Jump straight into the race.", icon: Zap },
  { name: "Career Mode", detail: "Build your riding legacy.", icon: Trophy },
  { name: "Stunt Mode", detail: "Take the line. Chase the air.", icon: Sparkles },
  { name: "Time Trial", detail: "Find the fastest line.", icon: Clock3 },
];

export default function RacingPage({ vehicle }: RacingPageProps) {
  const isBike = vehicle === "bike";
  const title = isBike ? "Bike Racing" : "Car Racing";
  const Icon = isBike ? Bike : CarFront;
  const image = isBike ? "/images/bikes/bike-race.jpg" : "/images/cars/car-race.jpg";
  const modes = isBike ? bikeModes : carModes;
  const models = isBike ? bikeModels : carModels;
  const [selectedMode, setSelectedMode] = useState("Quick Race");
  const [selectedModel, setSelectedModel] = useState(models[0]);
  const [selectedTrack, setSelectedTrack] = useState(trackOptions[0].name);
  const [selectedPaint, setSelectedPaint] = useState(paintOptions[0]);
  const [raceOpen, setRaceOpen] = useState(false);

  useEffect(() => {
    setSelectedMode("Quick Race");
    setSelectedModel(models[0]);
    setRaceOpen(false);
  }, [vehicle, models]);

  const startRace = () => setRaceOpen(true);

  return (
    <div className="game-page content-wrap">
      <section className={`game-intro game-intro-${vehicle}`}>
        <img src={image} alt={isBike ? "Motorcycle on a mountain road" : "Performance car on the road"} />
        <div className="game-intro-scrim" />
        <div className="game-intro-content">
          <div className="eyebrow"><span className="eyebrow-line" /> NEXORA ORIGINAL <span className="eyebrow-slash">/</span> {isBike ? "MOTORSPORT" : "MOTORSPORT"}</div>
          <div className="game-title-icon"><Icon size={17} /> {title.toUpperCase()}</div>
          <h1>{isBike ? <>Ride beyond<br /><span>the edge.</span></> : <>Own every<br /><span>corner.</span></>}</h1>
          <p>{isBike
            ? "Feel every shift. Lean into every turn. Your next perfect lap starts here."
            : "Build your machine, master the circuit, and make the road yours."}</p>
          <div className="intro-actions">
            <button className="button-primary" onClick={startRace}><CirclePlay size={16} /> START {selectedMode.toUpperCase()} <ArrowRight size={15} /></button>
            <a className="button-quiet" href="#garage">EXPLORE GARAGE <ArrowDown size={14} /></a>
          </div>
        </div>
        <div className="game-intro-meta"><span><span className="local-session-dot" /> LOCAL RACE CLIENT</span><span>ARCADE SIMULATION <i /> {isBike ? "BIKE" : "CAR"} SERIES</span></div>
      </section>

      <section className="race-setup-section" id="race-modes">
        <div className="section-heading">
          <div><div className="section-kicker"><Flag size={13} /> YOUR NEXT SESSION</div><h2>Choose your mode<span>.</span></h2></div>
          <span className="setup-local-badge"><Shield size={13} /> LOCAL PLAY</span>
        </div>
        <div className={`mode-grid mode-grid-${modes.length}`}>
          {modes.map(({ name, detail, icon: ModeIcon }) => (
            <button
              className={`mode-card${selectedMode === name ? " is-selected" : ""}`}
              key={name}
              onClick={() => setSelectedMode(name)}
              aria-pressed={selectedMode === name}
            >
              <span className="mode-card-icon"><ModeIcon size={17} /></span>
              <span className="mode-card-copy"><strong>{name}</strong><small>{detail}</small></span>
              <span className="mode-select-indicator">{selectedMode === name && <Check size={12} />}</span>
            </button>
          ))}
        </div>
        <p className="race-rule-note"><Shield size={13} /> {isBike
          ? "5 LAPS · HIT A RIDER AND YOU ARE OUT · ↑ ACCELERATE · ↓ BRAKE / REVERSE · ← → STEER"
          : "5 LAPS · CAR IMPACTS REDUCE SPEED · ↑ ACCELERATE · ↓ BRAKE / REVERSE · ← → STEER"}</p>
      </section>

      <section className="garage-section" id="garage">
        <div className="section-heading">
          <div><div className="section-kicker"><Wrench size={13} /> THE GARAGE</div><h2>Your machine<span>.</span></h2></div>
          <span className="garage-collection-count">COLLECTION <b>{models.length.toString().padStart(2, "0")}</b></span>
        </div>
        <div className="garage-layout">
          <div className={`garage-showcase garage-showcase-${vehicle}`} style={{ "--paint-color": selectedPaint.color } as CSSProperties}>
            <img src={image} alt="" />
            <div className="garage-showcase-overlay" />
            <div className="garage-showcase-heading"><span>SELECTED MACHINE</span><strong>{selectedModel}</strong><small><Icon size={13} /> {isBike ? "SUPERSPORT" : "PERFORMANCE"} CLASS</small></div>
            <div className="garage-showcase-serial">NX-{isBike ? "B" : "C"} 0084 <i /> FACTORY SERIES</div>
            <div className="paint-preview" aria-label={`Selected paint: ${selectedPaint.name}`}><span /></div>
          </div>
          <div className="garage-controls">
            <div className="garage-control-group">
              <div className="control-heading"><span><Icon size={15} /> VEHICLE COLLECTION</span><span>{models.length} AVAILABLE</span></div>
              <div className="vehicle-picker">
                {models.map((model, index) => (
                  <button className={`vehicle-option${selectedModel === model ? " is-selected" : ""}`} key={model} onClick={() => setSelectedModel(model)}>
                    <span className="vehicle-option-icon"><Icon size={19} /></span>
                    <span><strong>{model}</strong><small>{index === 0 ? "FACTORY EDITION" : index === 1 ? "TRACK PACKAGE" : "NIGHT SERIES"}</small></span>
                    {selectedModel === model && <Check size={14} />}
                  </button>
                ))}
              </div>
            </div>
            <div className="garage-control-group paint-group">
              <div className="control-heading"><span><Paintbrush size={15} /> PAINT &amp; FINISH</span><span>{selectedPaint.name.toUpperCase()}</span></div>
              <div className="paint-options" aria-label="Choose paint">
                {paintOptions.map((paint) => (
                  <button
                    className={`paint-swatch${selectedPaint.name === paint.name ? " is-selected" : ""}`}
                    key={paint.name}
                    style={{ "--swatch-color": paint.color } as CSSProperties}
                    onClick={() => setSelectedPaint(paint)}
                    aria-label={`Select ${paint.name} paint`}
                    aria-pressed={selectedPaint.name === paint.name}
                  >
                    {selectedPaint.name === paint.name && <Check size={13} />}
                  </button>
                ))}
              </div>
            </div>
            <button className="garage-save-button" onClick={() => document.getElementById("track-selection")?.scrollIntoView({ behavior: "smooth" })}>
              USE THIS SETUP <ArrowRight size={15} />
            </button>
          </div>
        </div>
      </section>

      <section className="track-section" id="track-selection">
        <div className="section-heading">
          <div><div className="section-kicker"><MapPin size={13} /> CIRCUIT SELECT</div><h2>Pick your track<span>.</span></h2></div>
          <span className="track-selected-label">SELECTED <b>{selectedTrack.toUpperCase()}</b></span>
        </div>
        <div className="track-grid">
          {trackOptions.map((track, index) => (
            <motion.button
              className={`track-card track-${track.style}${selectedTrack === track.name ? " is-selected" : ""}`}
              key={track.name}
              onClick={() => setSelectedTrack(track.name)}
              whileHover={{ y: -3 }}
              aria-pressed={selectedTrack === track.name}
            >
              <span className="track-art">
                <i className="track-sun" />
                <i className="track-mountain track-mountain-back" />
                <i className="track-mountain track-mountain-front" />
                <i className="track-road" />
                <span className="track-number">0{index + 1}</span>
                {selectedTrack === track.name && <span className="track-check"><Check size={13} /></span>}
              </span>
              <span className="track-copy"><span><small>{track.detail}</small><strong>{track.name}</strong></span><ArrowRight size={15} /></span>
            </motion.button>
          ))}
        </div>
      </section>

      <section className="game-ready-banner">
        <div className="ready-emblem"><Gauge size={19} /></div>
        <div className="ready-copy"><span>READY TO RACE?</span><strong>{selectedModel} <i /> {selectedTrack}</strong></div>
        <button className="button-primary" onClick={startRace}><CirclePlay size={16} /> PLAY GAME <ArrowRight size={15} /></button>
      </section>

      <p className="prototype-disclaimer"><Shield size={13} /> Local arcade race simulation. Online multiplayer and licensed 3D game clients are not connected.</p>

      {raceOpen && (
        <RaceGame
          vehicle={vehicle}
          mode={selectedMode}
          paint={selectedPaint.color}
          track={selectedTrack}
          onExit={() => setRaceOpen(false)}
        />
      )}
    </div>
  );
}
