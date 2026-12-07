import { useEffect, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Flag,
  Gauge,
  Pause,
  Play,
  RotateCcw,
  X,
  Zap,
} from "lucide-react";

export type VehicleType = "car" | "bike";
type RaceEndReason = "finish" | "crash-out";

type RaceGameProps = {
  vehicle: VehicleType;
  mode: string;
  paint: string;
  track: string;
  onExit: () => void;
};

type RaceStats = {
  speed: number;
  distance: number;
  elapsed: number;
  gear: number;
  nitro: number;
  collisions: number;
  position: number;
  stuntPoints: number;
};

type Racer = {
  z: number;
  lane: number;
  color: string;
  raceDistance: number;
  pace: number;
};

const vehicleFootprint: Record<VehicleType, { width: number; height: number }> = {
  car: { width: 44, height: 43 },
  bike: { width: 20, height: 37 },
};

const initialStats: RaceStats = {
  speed: 0,
  distance: 0,
  elapsed: 0,
  gear: 1,
  nitro: 100,
  collisions: 0,
  position: 7,
  stuntPoints: 0,
};

function drawVehicle(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  kind: VehicleType,
  color: string,
  doingStunt = false,
  lean = 0,
) {
  context.save();
  context.translate(x, y);
  context.rotate(lean + (kind === "bike" && doingStunt ? -0.2 : 0));
  context.scale(size, size);
  context.fillStyle = "#05060c80";
  context.beginPath();
  context.ellipse(0, 10, kind === "bike" ? 9 : 23, kind === "bike" ? 17 : 22, 0, 0, Math.PI * 2);
  context.fill();
  if (kind === "bike") {
    context.fillStyle = "#10121b";
    context.beginPath();
    context.ellipse(0, 7, 5, 15, 0, 0, Math.PI * 2);
    context.fill();
    context.strokeStyle = "#9ca6c8";
    context.lineWidth = 1;
    context.stroke();
    context.fillStyle = "#c5d1ff";
    context.beginPath();
    context.arc(0, -2, 8, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = "#1b202b";
    context.beginPath();
    context.ellipse(0, 10, 4.5, 9, 0, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = color;
    context.beginPath();
    context.moveTo(-10, 8);
    context.lineTo(-8, -8);
    context.lineTo(0, -20);
    context.lineTo(8, -8);
    context.lineTo(10, 8);
    context.lineTo(4, 17);
    context.lineTo(-4, 17);
    context.closePath();
    const bikeBody = context.createLinearGradient(-10, -14, 10, 14);
    bikeBody.addColorStop(0, "#ffffffaa");
    bikeBody.addColorStop(0.28, color);
    bikeBody.addColorStop(1, "#10121bcc");
    context.fillStyle = bikeBody;
    context.fill();
    context.fillStyle = "#11131a";
    context.beginPath();
    context.ellipse(0, -10, 6, 8, 0, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = "#75e9ff";
    context.fillRect(-5, 10, 10, 2);
    context.fillStyle = "#ffffffa8";
    context.fillRect(-2, -16, 2, 7);
  } else {
    context.fillStyle = "#10121b";
    context.fillRect(-19, -10, 5, 24);
    context.fillRect(14, -10, 5, 24);
    context.beginPath();
    context.moveTo(-22, 14);
    context.lineTo(-18, -15);
    context.lineTo(-11, -22);
    context.lineTo(11, -22);
    context.lineTo(18, -15);
    context.lineTo(22, 14);
    context.lineTo(14, 21);
    context.lineTo(-14, 21);
    context.closePath();
    const carBody = context.createLinearGradient(-22, -18, 22, 20);
    carBody.addColorStop(0, "#ffffffa8");
    carBody.addColorStop(0.24, color);
    carBody.addColorStop(0.76, color);
    carBody.addColorStop(1, "#090b16d9");
    context.fillStyle = carBody;
    context.fill();
    context.beginPath();
    context.moveTo(-13, -12);
    context.lineTo(-8, -19);
    context.lineTo(8, -19);
    context.lineTo(13, -12);
    context.lineTo(10, -5);
    context.lineTo(-10, -5);
    context.closePath();
    const glass = context.createLinearGradient(0, -19, 0, -5);
    glass.addColorStop(0, "#a9eaff");
    glass.addColorStop(0.22, "#33485f");
    glass.addColorStop(1, "#111722");
    context.fillStyle = glass;
    context.fill();
    context.strokeStyle = "#ffffff70";
    context.lineWidth = 1;
    context.beginPath();
    context.moveTo(-15, -13);
    context.lineTo(-10, -20);
    context.lineTo(10, -20);
    context.lineTo(15, -13);
    context.stroke();
    context.fillStyle = "#e4f6ff";
    context.fillRect(-17, 7, 6, 3);
    context.fillRect(11, 7, 6, 3);
    context.fillStyle = "#ff365f";
    context.fillRect(-5, 14, 10, 3);
  }
  context.restore();
}

function RaceCanvas({
  vehicle,
  mode,
  paint,
  track,
  paused,
  resetKey,
  onUpdate,
  onFinish,
}: {
  vehicle: VehicleType;
  mode: string;
  paint: string;
  track: string;
  paused: boolean;
  resetKey: number;
  onUpdate: (stats: RaceStats) => void;
  onFinish: (stats: RaceStats, reason: RaceEndReason) => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const keys = useRef(new Set<string>());
  const callbacks = useRef({ onUpdate, onFinish });
  const pausedRef = useRef(paused);
  const raceLaps = 5;
  const raceLength = raceLaps * 1000;
  callbacks.current = { onUpdate, onFinish };
  pausedRef.current = paused;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Your browser does not support Canvas 2D.");

    const state = {
      speed: 0,
      distance: 0,
      elapsed: 0,
      lane: 0,
      steer: 0,
      nitro: 100,
      collisions: 0,
      stuntPoints: 0,
      finished: false,
      crashedOut: false,
      lastFrame: 0,
      lastUpdate: 0,
      flashUntil: 0,
    };
    const racers: Racer[] = [
      { z: 0.1, lane: -0.9, color: "#b756ff", raceDistance: 55, pace: 38 },
      { z: 0.28, lane: 0.9, color: "#37d9ff", raceDistance: 110, pace: 40 },
      { z: 0.46, lane: -0.9, color: "#ff456b", raceDistance: 165, pace: 42 },
      { z: 0.64, lane: 0.9, color: "#f7b84a", raceDistance: 220, pace: 44 },
      { z: 0.82, lane: -0.9, color: "#70e5a1", raceDistance: 275, pace: 46 },
      { z: 1, lane: 0.9, color: "#f178c7", raceDistance: 330, pace: 48 },
    ];
    let frameId = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      const bounds = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(bounds.width * dpr));
      canvas.height = Math.max(1, Math.round(bounds.height * dpr));
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    resize();

    const handleKeyDown = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase();
      if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(key)) {
        event.preventDefault();
      }
      keys.current.add(key);
    };
    const handleKeyUp = (event: KeyboardEvent) => keys.current.delete(event.key.toLowerCase());
    const clearKeys = () => keys.current.clear();
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    window.addEventListener("blur", clearKeys);

    const renderFrame = (timestamp: number) => {
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      if (!width || !height) {
        frameId = requestAnimationFrame(renderFrame);
        return;
      }
      const delta = state.lastFrame ? Math.min((timestamp - state.lastFrame) / 1000, 0.04) : 0;
      state.lastFrame = timestamp;
      const horizon = height * 0.37;
      const roadCenterAt = (progress: number) =>
        width / 2 + Math.sin(state.distance / 92 + progress * 2.4) * width * 0.06 * progress;
      const roadWidthAt = (progress: number) => width * (0.08 + 0.54 * Math.pow(progress, 1.05));
      const playerSizeAtSpeed = () => Math.min(width / 220, 3.1) *
        (1 + Math.min(Math.max(state.speed, 0) / 2550, 0.08));
      const playerXAtLane = () => roadCenterAt(1) + state.lane * roadWidthAt(1) * 0.36;
      const playerYAtFrame = () => height * 0.83 +
        Math.sin(timestamp / 65) * (Math.max(state.speed, 0) / 255) * 2;

      if (!pausedRef.current && !state.finished) {
        const accelerating = keys.current.has("arrowup") || keys.current.has("w");
        const braking = keys.current.has("arrowdown") || keys.current.has("s");
        const boosting = keys.current.has(" ");
        const steering = Number(keys.current.has("arrowright") || keys.current.has("d")) -
          Number(keys.current.has("arrowleft") || keys.current.has("a"));
        const doingStunt = vehicle === "bike" && mode === "Stunt Mode" &&
          keys.current.has("shift") && state.speed > 115;

        const maxSpeed = vehicle === "bike" ? 255 : 230;
        const boost = boosting && state.nitro > 0;
        const target = accelerating ? maxSpeed : braking ? -35 : 0;
        state.speed += (target - state.speed) * Math.min(delta * (accelerating ? 0.56 : 0.18), 1);
        if (braking) state.speed = Math.max(-35, state.speed - 180 * delta);
        if (boost) {
          state.speed = Math.min(maxSpeed + 40, state.speed + 75 * delta);
          state.nitro = Math.max(0, state.nitro - 34 * delta);
        } else {
          state.nitro = Math.min(100, state.nitro + 4 * delta);
        }
        state.steer = steering;
        state.lane = Math.max(-1.05, Math.min(1.05, state.lane + steering * delta * (0.82 + state.speed / 290)));
        state.distance += state.speed / 3.6 * delta;
        state.elapsed += delta;
        if (doingStunt) state.stuntPoints += Math.round(delta * state.speed * 0.7);

        racers.forEach((racer) => {
          if (state.finished) return;
          racer.z += delta * (0.009 + Math.abs(state.speed) / 7000);
          racer.raceDistance += racer.pace * delta;
          if (racer.z >= 1.07) {
            racer.z = -0.08;
          }
          const progress = Math.max(0, Math.min(1, racer.z));
          const racerSize = Math.min(width / 220, 3.1) *
            (0.08 + 0.82 * Math.pow(progress, 1.75));
          const racerX = roadCenterAt(progress) + racer.lane * roadWidthAt(progress) * 0.39;
          const racerY = horizon + Math.pow(progress, 1.75) * (height - horizon);
          const footprint = vehicleFootprint[vehicle];
          const overlapsPlayer = Math.abs(racerX - playerXAtLane()) <
              footprint.width * (racerSize + playerSizeAtSpeed()) / 2 &&
            Math.abs(racerY - playerYAtFrame()) <
              footprint.height * (racerSize + playerSizeAtSpeed()) / 2;
          const sharesRacingLine = Math.abs(state.lane - racer.lane) < 0.65;
          if (mode !== "Time Trial" && racer.z > 0.02 && sharesRacingLine && overlapsPlayer) {
            state.collisions += 1;
            state.flashUntil = timestamp + 250;
            racer.z = -0.12;
            if (vehicle === "bike") {
              state.speed = 0;
              state.finished = true;
              state.crashedOut = true;
            } else {
              state.speed *= 0.58;
            }
          }
        });

        if (state.distance >= raceLength) {
          state.finished = true;
        }
      }

      const palette = track === "Alpine Pass"
        ? { sky: "#77b6df", mid: "#c4d9e5", horizon: "#edf0e8", ground: "#587a66", road: "#454b50", kerb: "#f5f4ed" }
        : track === "Sunset Valley"
          ? { sky: "#e98e74", mid: "#f4c39a", horizon: "#f8d7ac", ground: "#77725f", road: "#49494a", kerb: "#f5f4ed" }
          : { sky: "#72b9ed", mid: "#c5e4f5", horizon: "#eef4f2", ground: "#667d70", road: "#494d50", kerb: "#f7f4eb" };
      const background = context.createLinearGradient(0, 0, 0, horizon);
      background.addColorStop(0, palette.sky);
      background.addColorStop(0.65, palette.mid);
      background.addColorStop(1, palette.horizon);
      context.fillStyle = background;
      context.fillRect(0, 0, width, height);

      const sunX = width * 0.75;
      const sunY = height * 0.2;
      const sun = context.createRadialGradient(sunX, sunY, 2, sunX, sunY, height * 0.16);
      sun.addColorStop(0, "#fff9df88");
      sun.addColorStop(1, "#fff9df00");
      context.fillStyle = sun;
      context.fillRect(0, 0, width, horizon);
      context.fillStyle = "#fff5d5";
      context.beginPath();
      context.arc(sunX, sunY, Math.max(12, height * 0.035), 0, Math.PI * 2);
      context.fill();

      context.fillStyle = track === "Alpine Pass" ? "#6c8991" : "#78858a";
      context.beginPath();
      context.moveTo(0, horizon);
      for (let x = 0; x <= width; x += width / 8) {
        context.lineTo(x, horizon - Math.sin(x / width * 8 + 0.8) * height * 0.065 - height * 0.015);
      }
      context.lineTo(width, horizon + height * 0.04);
      context.lineTo(0, horizon + height * 0.04);
      context.closePath();
      context.fill();

      // Trackside scenery gives the perspective road a recognizable place:
      // city blocks for cars, and grandstands for the bike circuit.
      if (vehicle === "car") {
        const buildings = [
          { x: 0.01, w: 0.075, h: 0.19, c: "#c8c4b7" }, { x: 0.09, w: 0.06, h: 0.27, c: "#e2ddd0" },
          { x: 0.16, w: 0.085, h: 0.22, c: "#abb9bd" }, { x: 0.255, w: 0.07, h: 0.31, c: "#d5d2c7" },
          { x: 0.335, w: 0.055, h: 0.2, c: "#aeb9b9" }, { x: 0.61, w: 0.065, h: 0.24, c: "#d6c9b5" },
          { x: 0.685, w: 0.085, h: 0.31, c: "#b8c7c5" }, { x: 0.78, w: 0.065, h: 0.22, c: "#d8d4c8" },
          { x: 0.855, w: 0.08, h: 0.28, c: "#91b7be" }, { x: 0.94, w: 0.07, h: 0.2, c: "#d3c9b8" },
        ];
        buildings.forEach(({ x, w, h, c }, buildingIndex) => {
          const bx = x * width;
          const by = horizon - h * height;
          const bw = w * width;
          const bh = h * height;
          context.fillStyle = c;
          context.fillRect(bx, by, bw, bh);
          context.fillStyle = "#637887";
          context.fillRect(bx, by, bw, Math.max(2, height * 0.008));
          const columns = Math.max(2, Math.floor(bw / 13));
          const rows = Math.max(2, Math.floor(bh / 15));
          for (let row = 0; row < rows; row += 1) {
            for (let col = 0; col < columns; col += 1) {
              context.fillStyle = (row + col + buildingIndex) % 4 === 0 ? "#f7e6b4" : "#7895a1";
              context.fillRect(bx + 4 + col * (bw - 8) / columns, by + 6 + row * (bh - 8) / rows, Math.max(2, bw / columns * 0.42), Math.max(2, bh / rows * 0.35));
            }
          }
        });
      } else {
        const standY = horizon - height * 0.12;
        context.fillStyle = "#c7c6b8";
        context.beginPath();
        context.moveTo(0, horizon);
        context.lineTo(0, standY + height * 0.04);
        context.lineTo(width * 0.37, standY);
        context.lineTo(width * 0.43, horizon);
        context.lineTo(width, horizon);
        context.lineTo(width, standY + height * 0.02);
        context.lineTo(width * 0.64, standY - height * 0.015);
        context.lineTo(width * 0.58, horizon);
        context.closePath();
        context.fill();
        for (let row = 0; row < 5; row += 1) {
          const y = standY + row * height * 0.022;
          context.fillStyle = row % 2 ? "#66747b" : "#8e9695";
          context.fillRect(0, y, width * 0.37, Math.max(2, height * 0.009));
          context.fillRect(width * 0.64, y, width * 0.36, Math.max(2, height * 0.009));
          for (let seat = 0; seat < 38; seat += 1) {
            context.fillStyle = ["#d6dedb", "#8a4f49", "#536d82", "#dbb56f"][((seat * 7 + row * 3) % 4)];
            const sx = seat / 38 * width;
            if (sx < width * 0.37 || sx > width * 0.64) context.fillRect(sx, y - height * 0.014, Math.max(1, width * 0.003), Math.max(2, height * 0.013));
          }
        }
      }

      const ground = context.createLinearGradient(0, horizon, 0, height);
      ground.addColorStop(0, palette.ground);
      ground.addColorStop(1, "#10141a");
      context.fillStyle = ground;
      context.fillRect(0, horizon, width, height - horizon);

      const segments = 92;
      const scrollPhase = state.distance / 3;
      for (let segment = 0; segment < segments; segment += 1) {
        const p1 = segment / segments;
        const p2 = (segment + 1) / segments;
        const y1 = horizon + Math.pow(p1, 1.75) * (height - horizon);
        const y2 = horizon + Math.pow(p2, 1.75) * (height - horizon);
        const center1 = roadCenterAt(p1);
        const center2 = roadCenterAt(p2);
        const road1 = roadWidthAt(p1);
        const road2 = roadWidthAt(p2);
        const stripe = Math.floor((segment + scrollPhase) / 5) % 2 === 0;
        context.fillStyle = stripe ? "#747d7c" : "#e7e5dc";
        context.fillRect(0, y1, width, Math.max(1, y2 - y1 + 1));

        context.fillStyle = stripe ? "#f8f5ed" : "#d84c4c";
        context.beginPath();
        context.moveTo(center1 - road1 / 2 - 7 * p1, y1);
        context.lineTo(center1 - road1 / 2 + 7 * p1, y1);
        context.lineTo(center2 - road2 / 2 + 7 * p2, y2);
        context.lineTo(center2 - road2 / 2 - 7 * p2, y2);
        context.closePath();
        context.fill();
        context.beginPath();
        context.moveTo(center1 + road1 / 2 - 7 * p1, y1);
        context.lineTo(center1 + road1 / 2 + 7 * p1, y1);
        context.lineTo(center2 + road2 / 2 + 7 * p2, y2);
        context.lineTo(center2 + road2 / 2 - 7 * p2, y2);
        context.closePath();
        context.fill();

        context.fillStyle = stripe ? palette.road : "#42464a";
        context.beginPath();
        context.moveTo(center1 - road1 / 2, y1);
        context.lineTo(center1 + road1 / 2, y1);
        context.lineTo(center2 + road2 / 2, y2);
        context.lineTo(center2 - road2 / 2, y2);
        context.closePath();
        context.fill();

        if (Math.floor((segment + scrollPhase) / 8) % 2 === 0) {
          context.strokeStyle = "#f2eee4a8";
          context.lineWidth = Math.max(0.7, p1 * 2);
          for (const laneMarker of [-1 / 6, 1 / 6]) {
            context.beginPath();
            context.moveTo(center1 + road1 * laneMarker, y1);
            context.lineTo(center2 + road2 * laneMarker, y2);
            context.stroke();
          }
        }
      }

      const firstMarker = Math.ceil(state.distance / 95) * 95;
      for (let markerDistance = firstMarker; markerDistance <= state.distance + 850; markerDistance += 95) {
        const progress = 1 - (markerDistance - state.distance) / 850;
        if (progress <= 0 || progress > 1) continue;
        const markerY = horizon + Math.pow(progress, 1.75) * (height - horizon);
        const roadCenter = roadCenterAt(progress);
        const roadWidth = roadWidthAt(progress);
        const markerHeight = 4 + progress * 24;
        const markerWidth = 1 + progress * 3;
        for (const side of [-1, 1]) {
          const markerX = roadCenter + side * (roadWidth / 2 + width * 0.035 * progress);
          context.fillStyle = progress > 0.82 ? "#ecf6ff" : "#b9d1ffb3";
          context.fillRect(markerX, markerY - markerHeight, markerWidth, markerHeight);
          context.fillStyle = "#69dcff";
          context.fillRect(markerX - markerWidth, markerY - markerHeight, markerWidth * 3, Math.max(1, markerHeight * 0.12));
        }
      }

      racers
        .filter((racer) => racer.z > 0.02 && racer.z < 1)
        .sort((a, b) => a.z - b.z)
        .filter(() => mode !== "Time Trial")
        .forEach((racer) => {
          const p = racer.z;
          const y = horizon + Math.pow(p, 1.75) * (height - horizon);
          const center = roadCenterAt(p);
          const x = center + racer.lane * roadWidthAt(p) * 0.39;
          const size = Math.min(width / 220, 3.1) *
            (0.08 + 0.82 * Math.pow(p, 1.75));
          drawVehicle(context, x, y, size, vehicle, racer.color);
        });

      const doingStunt = vehicle === "bike" && mode === "Stunt Mode" &&
        keys.current.has("shift") && state.speed > 115;
      const playerX = playerXAtLane();
      const playerY = playerYAtFrame();
      drawVehicle(
        context,
        playerX,
        playerY,
        playerSizeAtSpeed(),
        vehicle,
        paint,
        doingStunt,
        state.steer * 0.045,
      );

      if (timestamp < state.flashUntil) {
        context.fillStyle = `rgba(255, 67, 115, ${Math.max(0, (state.flashUntil - timestamp) / 900)})`;
        context.fillRect(0, 0, width, height);
      }

      if (pausedRef.current && !state.finished) {
        context.fillStyle = "#080a16aa";
        context.fillRect(0, 0, width, height);
        context.fillStyle = "#ffffff";
        context.textAlign = "center";
        context.font = "600 24px Space Grotesk, sans-serif";
        context.fillText("RACE PAUSED", width / 2, height / 2);
      }

      const stats: RaceStats = {
        speed: Math.round(state.speed),
        distance: state.distance,
        elapsed: state.elapsed,
        gear: Math.max(1, Math.min(6, Math.floor(Math.abs(state.speed) / 38) + 1)),
        nitro: Math.round(state.nitro),
        collisions: state.collisions,
        position: mode === "Time Trial"
          ? 1
          : 1 + racers.filter((racer) => racer.raceDistance > state.distance).length,
        stuntPoints: state.stuntPoints,
      };
      if (timestamp - state.lastUpdate > 150) {
        state.lastUpdate = timestamp;
        callbacks.current.onUpdate(stats);
      }
      if (state.finished) {
        callbacks.current.onFinish(stats, state.crashedOut ? "crash-out" : "finish");
      } else {
        frameId = requestAnimationFrame(renderFrame);
      }
    };

    frameId = requestAnimationFrame(renderFrame);
    return () => {
      cancelAnimationFrame(frameId);
      observer.disconnect();
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
      window.removeEventListener("blur", clearKeys);
      keys.current.clear();
    };
  }, [vehicle, mode, paint, track, resetKey]);

  return <canvas className="race-canvas" ref={canvasRef} aria-label={`${vehicle} racing track. Use arrow keys or WASD to steer and accelerate.`} />;
}

export function RaceGame({ vehicle, mode, paint, track, onExit }: RaceGameProps) {
  const [paused, setPaused] = useState(false);
  const [finishReason, setFinishReason] = useState<RaceEndReason | null>(null);
  const [resetKey, setResetKey] = useState(0);
  const [stats, setStats] = useState(initialStats);
  const finished = finishReason !== null;

  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") onExit();
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [onExit]);

  const restart = () => {
    setStats(initialStats);
    setFinishReason(null);
    setPaused(false);
    setResetKey((current) => current + 1);
  };

  const setTouchControl = (key: string, active: boolean) => {
    const keyboardEvent = new KeyboardEvent(active ? "keydown" : "keyup", { key });
    window.dispatchEvent(keyboardEvent);
  };

  const elapsedSeconds = Math.floor(stats.elapsed);
  const raceLaps = 5;
  const raceLength = raceLaps * 1000;
  const progress = Math.max(0, Math.min(100, (stats.distance / raceLength) * 100));
  const currentLap = Math.max(1, Math.min(raceLaps, Math.floor(stats.distance / 1000) + 1));
  const placeLabel = stats.position === 1 ? "1st" : stats.position === 2 ? "2nd" : stats.position === 3 ? "3rd" : `${stats.position}th`;

  return (
    <div className="race-overlay" role="dialog" aria-modal="true" aria-label={`${vehicle} race`}>
      <header className="race-header">
        <div className="race-brand"><span className="race-brand-mark"><Zap size={17} fill="currentColor" /></span><span>NEXORA <i>RACE SESSION</i></span></div>
        <div className="race-event"><span className="race-live-dot" /> {mode.toUpperCase()} <i>/</i> {track.toUpperCase()}</div>
        <button className="race-exit" onClick={onExit}><X size={17} /> EXIT RACE</button>
      </header>
      <div className="race-stage">
        <RaceCanvas
          key={resetKey}
          vehicle={vehicle}
          mode={mode}
          paint={paint}
          track={track}
          paused={paused}
          resetKey={resetKey}
          onUpdate={setStats}
          onFinish={(finishStats, reason) => {
            setStats(finishStats);
            setFinishReason(reason);
          }}
        />
        <div className="race-hud race-hud-position"><span>{mode === "Time Trial" ? "TIME TRIAL" : "POSITION"}</span><strong>{mode === "Time Trial" ? "—" : `${String(stats.position).padStart(2, "0")} `}<small>{mode === "Time Trial" ? "" : "/ 07"}</small></strong><div><Flag size={12} /> LAP {currentLap} / {raceLaps}</div></div>
        <div className="race-hud race-hud-timer"><span>RACE TIME</span><strong>{String(Math.floor(elapsedSeconds / 60)).padStart(2, "0")}:{String(elapsedSeconds % 60).padStart(2, "0")}</strong></div>
        <div className="race-hud race-hud-speed"><div className="speedometer"><Gauge size={17} /><span>{mode === "Stunt Mode" ? "STUNT RUN" : stats.speed < 0 ? "REVERSE" : "SPEED"}</span></div><strong>{mode === "Stunt Mode" ? stats.stuntPoints.toLocaleString() : Math.abs(stats.speed)}<small>{mode === "Stunt Mode" ? " pts" : " km/h"}</small></strong><div className="speed-sub"><span>GEAR <b>{stats.gear}</b></span><span>IMPACT <b>{stats.collisions}</b></span></div></div>
        <div className="race-hud race-hud-nitro"><div><Zap size={14} /> NITRO</div><span className="nitro-meter"><i style={{ width: `${stats.nitro}%` }} /></span><strong>{stats.nitro}%</strong></div>
        <div className="race-progress"><span>RACE PROGRESS</span><div><i style={{ width: `${progress}%` }} /></div><strong>{Math.floor(progress)}%</strong></div>
        <div className="race-help">WASD / ARROWS <i /> STEER + ACCELERATE <i /> SPACE NITRO {mode === "Stunt Mode" && <> <i /> SHIFT STUNT</>}</div>
        <div className="touch-controls" aria-label="Touch racing controls">
          <div className="touch-steering">
            <button onPointerDown={() => setTouchControl("ArrowLeft", true)} onPointerUp={() => setTouchControl("ArrowLeft", false)} onPointerLeave={() => setTouchControl("ArrowLeft", false)} onPointerCancel={() => setTouchControl("ArrowLeft", false)} aria-label="Steer left"><ArrowLeft /></button>
            <button onPointerDown={() => setTouchControl("ArrowRight", true)} onPointerUp={() => setTouchControl("ArrowRight", false)} onPointerLeave={() => setTouchControl("ArrowRight", false)} onPointerCancel={() => setTouchControl("ArrowRight", false)} aria-label="Steer right"><ArrowRight /></button>
          </div>
          <div className="touch-accelerate">
            <button onPointerDown={() => setTouchControl("ArrowUp", true)} onPointerUp={() => setTouchControl("ArrowUp", false)} onPointerLeave={() => setTouchControl("ArrowUp", false)} onPointerCancel={() => setTouchControl("ArrowUp", false)} aria-label="Accelerate"><ArrowUp /></button>
            <button onPointerDown={() => setTouchControl(" ", true)} onPointerUp={() => setTouchControl(" ", false)} onPointerLeave={() => setTouchControl(" ", false)} onPointerCancel={() => setTouchControl(" ", false)} aria-label="Nitro"><Zap /></button>
            <button onPointerDown={() => setTouchControl("ArrowDown", true)} onPointerUp={() => setTouchControl("ArrowDown", false)} onPointerLeave={() => setTouchControl("ArrowDown", false)} onPointerCancel={() => setTouchControl("ArrowDown", false)} aria-label="Brake and reverse"><ArrowDown /></button>
          </div>
          {vehicle === "bike" && mode === "Stunt Mode" && (
            <button className="touch-stunt-button" onPointerDown={() => setTouchControl("Shift", true)} onPointerUp={() => setTouchControl("Shift", false)} onPointerLeave={() => setTouchControl("Shift", false)} onPointerCancel={() => setTouchControl("Shift", false)} aria-label="Perform bike stunt">STUNT</button>
          )}
        </div>
        {paused && !finished && (
          <div className="race-pause-panel">
            <span className="race-pause-icon"><Pause size={22} /></span>
            <strong>Take a breather.</strong>
            <p>Your race is paused. Jump back in when you&apos;re ready.</p>
            <button onClick={() => setPaused(false)}><Play size={15} fill="currentColor" /> RESUME RACE</button>
            <button className="secondary-race-action" onClick={restart}><RotateCcw size={14} /> RESTART</button>
          </div>
        )}
        {finished && (
          <div className="race-pause-panel race-results-panel">
            <span className="race-pause-icon"><Flag size={22} /></span>
            <span className="results-overline">{finishReason === "crash-out" ? "BIKE DOWN" : "CHECKERED FLAG"}</span>
            <strong>{finishReason === "crash-out" ? "Race over." : mode === "Time Trial" ? "Time trial complete." : mode === "Stunt Mode" ? "Stunt run complete." : stats.position === 1 ? "You win!" : "Race complete."}</strong>
            <p>{finishReason === "crash-out" ? "You hit another rider and are out of this race." : `${placeLabel} place · ${Math.floor(stats.distance)} m · ${stats.collisions} impact${stats.collisions === 1 ? "" : "s"}`}</p>
            <button onClick={restart}><RotateCcw size={15} /> RACE AGAIN</button>
            <button className="secondary-race-action" onClick={onExit}>BACK TO GARAGE</button>
          </div>
        )}
        {!finished && !paused && (
          <button className="race-pause-button" onClick={() => setPaused(true)} aria-label="Pause race"><Pause size={16} /></button>
        )}
      </div>
      <footer className="race-footer"><span><i /> LOCAL ARCADE SESSION</span><span>FINISH LINE <b>{raceLaps} LAPS</b></span><span>NO ONLINE CONNECTION REQUIRED</span></footer>
    </div>
  );
}
