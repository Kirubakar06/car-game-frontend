import { useEffect, useRef, useState } from "react";
import {
  ArrowDownToLine,
  ArrowLeftRight,
  Clock3,
  Crown,
  Handshake,
  History,
  RotateCcw,
  Shield,
  Sparkles,
  Swords,
} from "lucide-react";
import { Chess, type PieceSymbol, type Square } from "chess.js";

type PlayMode = "ai" | "local";
type PendingPromotion = { from: Square; to: Square };

const files = ["a", "b", "c", "d", "e", "f", "g", "h"];
const pieceSymbols: Record<PieceSymbol, string> = {
  k: "♚",
  q: "♛",
  r: "♜",
  b: "♝",
  n: "♞",
  p: "♟",
};
const material: Record<PieceSymbol, number> = {
  p: 100,
  n: 320,
  b: 330,
  r: 500,
  q: 900,
  k: 0,
};
const timeControls = [
  { label: "1 + 0", seconds: 60 },
  { label: "5 + 0", seconds: 300 },
  { label: "10 + 0", seconds: 600 },
];

function evaluatePosition(game: Chess) {
  if (game.isCheckmate()) return game.turn() === "w" ? -100000 : 100000;
  if (game.isDraw()) return 0;
  let score = 0;
  game.board().forEach((row, rowIndex) => {
    row.forEach((piece) => {
      if (!piece) return;
      const advancement = piece.type === "p"
        ? (piece.color === "w" ? 6 - rowIndex : rowIndex - 1) * 5
        : 0;
      score += (piece.color === "w" ? 1 : -1) * (material[piece.type] + advancement);
    });
  });
  return score;
}

function minimax(game: Chess, depth: number, alpha: number, beta: number): number {
  if (depth === 0 || game.isGameOver()) return evaluatePosition(game);
  const maximizing = game.turn() === "w";
  let best = maximizing ? -Infinity : Infinity;
  for (const move of game.moves({ verbose: true })) {
    const branch = new Chess(game.fen());
    branch.move(move);
    const value = minimax(branch, depth - 1, alpha, beta);
    best = maximizing ? Math.max(best, value) : Math.min(best, value);
    if (maximizing) alpha = Math.max(alpha, best);
    else beta = Math.min(beta, best);
    if (beta <= alpha) break;
  }
  return best;
}

function chooseComputerMove(fen: string) {
  const game = new Chess(fen);
  let bestMove = null;
  let bestScore = Infinity;
  for (const move of game.moves({ verbose: true })) {
    const branch = new Chess(game.fen());
    branch.move(move);
    const score = minimax(branch, 1, -Infinity, Infinity);
    if (score < bestScore) {
      bestScore = score;
      bestMove = move;
    }
  }
  return bestMove;
}

function clockLabel(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  const remainder = seconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(remainder).padStart(2, "0")}`;
}

export default function ChessPage() {
  const gameRef = useRef(new Chess());
  const [position, setPosition] = useState(gameRef.current.fen());
  const [selectedSquare, setSelectedSquare] = useState<Square | null>(null);
  const [legalTargets, setLegalTargets] = useState<Square[]>([]);
  const [moveHistory, setMoveHistory] = useState<string[]>([]);
  const [pendingPromotion, setPendingPromotion] = useState<PendingPromotion | null>(null);
  const [mode, setMode] = useState<PlayMode>("ai");
  const [selectedTime, setSelectedTime] = useState(timeControls[1]);
  const [whiteTime, setWhiteTime] = useState(300);
  const [blackTime, setBlackTime] = useState(300);
  const [started, setStarted] = useState(false);
  const [onlineNotice, setOnlineNotice] = useState("");
  const [result, setResult] = useState("");

  const syncPosition = () => {
    const game = gameRef.current;
    setPosition(game.fen());
    setMoveHistory(game.history());
    setSelectedSquare(null);
    setLegalTargets([]);
    setPendingPromotion(null);
    if (game.isCheckmate()) {
      setResult(game.turn() === "w" ? "Black wins by checkmate" : "White wins by checkmate");
      setStarted(false);
    } else if (game.isStalemate()) {
      setResult("Draw by stalemate");
      setStarted(false);
    } else if (game.isThreefoldRepetition()) {
      setResult("Draw by threefold repetition");
      setStarted(false);
    } else if (game.isDrawByFiftyMoves()) {
      setResult("Draw by the fifty-move rule");
      setStarted(false);
    } else if (game.isInsufficientMaterial()) {
      setResult("Draw by insufficient material");
      setStarted(false);
    } else if (game.isDraw()) {
      setResult("The game is a draw");
      setStarted(false);
    }
  };

  const startNewGame = (
    nextMode: PlayMode = mode,
    timeControl = selectedTime,
  ) => {
    gameRef.current = new Chess();
    setMode(nextMode);
    setPosition(gameRef.current.fen());
    setMoveHistory([]);
    setSelectedSquare(null);
    setLegalTargets([]);
    setPendingPromotion(null);
    setWhiteTime(timeControl.seconds);
    setBlackTime(timeControl.seconds);
    setResult("");
    setStarted(true);
    setOnlineNotice("");
  };

  useEffect(() => {
    if (!started || result) return;
    const timer = window.setInterval(() => {
      const game = gameRef.current;
      if (game.turn() === "w") {
        setWhiteTime((remaining) => {
          if (remaining <= 1) {
            setResult("Black wins on time");
            setStarted(false);
            return 0;
          }
          return remaining - 1;
        });
      } else {
        setBlackTime((remaining) => {
          if (remaining <= 1) {
            setResult("White wins on time");
            setStarted(false);
            return 0;
          }
          return remaining - 1;
        });
      }
    }, 1000);
    return () => window.clearInterval(timer);
  }, [started, position, result]);

  useEffect(() => {
    if (!started || result || mode !== "ai" || gameRef.current.turn() !== "b") return;
    const timer = window.setTimeout(() => {
      const move = chooseComputerMove(gameRef.current.fen());
      if (move) {
        gameRef.current.move(move);
        syncPosition();
      }
    }, 300);
    return () => window.clearTimeout(timer);
  }, [position, mode, started, result]);

  const chooseSquare = (square: Square) => {
    if (!started || result || (mode === "ai" && gameRef.current.turn() !== "w")) return;
    const game = gameRef.current;
    const piece = game.get(square);

    if (selectedSquare && legalTargets.includes(square)) {
      const movingPiece = game.get(selectedSquare);
      if (movingPiece?.type === "p" && (square.endsWith("8") || square.endsWith("1"))) {
        setPendingPromotion({ from: selectedSquare, to: square });
        setSelectedSquare(null);
        setLegalTargets([]);
        return;
      }
      game.move({ from: selectedSquare, to: square });
      syncPosition();
      return;
    }
    if (piece && piece.color === game.turn()) {
      setSelectedSquare(square);
      setLegalTargets(game.moves({ square, verbose: true }).map((move) => move.to));
      return;
    }
    setSelectedSquare(null);
    setLegalTargets([]);
  };

  const promotePawn = (promotion: PieceSymbol) => {
    if (!pendingPromotion) return;
    gameRef.current.move({ ...pendingPromotion, promotion });
    syncPosition();
  };

  const board = gameRef.current.board();
  const lastMove = gameRef.current.history({ verbose: true }).at(-1);

  return (
    <div className="game-page content-wrap chess-page">
      <section className="chess-intro">
        <div className="eyebrow"><span className="eyebrow-line" /> NEXORA ORIGINAL <span className="eyebrow-slash">/</span> STRATEGY</div>
        <div className="game-title-icon chess-title-icon"><Crown size={17} /> NEXORA CHESS</div>
        <h1>Every move<br />has <span>meaning.</span></h1>
        <p>Sharpen your instincts. Outthink the board. Make your move.</p>
        <div className="chess-intro-badges"><span><Shield size={13} /> LEGAL MOVE RULES</span><span><Sparkles size={13} /> LOCAL PLAY</span></div>
      </section>

      <div className="chess-workspace">
        <section className="chess-board-panel">
          <div className="chess-player chess-opponent">
            <span className="chess-player-avatar ai-avatar">{mode === "ai" ? <Sparkles size={17} /> : "B"}</span>
            <span className="chess-player-info"><strong>{mode === "ai" ? "Nexora Engine" : "Black"} <i className={gameRef.current.turn() === "b" && started ? "turn-dot active" : "turn-dot"} /></strong><small>{mode === "ai" ? "LOCAL AI · DEPTH 2" : "LOCAL PLAYER 2"}</small></span>
            <span className={`chess-clock${gameRef.current.turn() === "b" && started ? " is-active" : ""}`}>{clockLabel(blackTime)}</span>
          </div>
          <div className="chess-board-wrap">
            <div className="rank-coordinates">{[8, 7, 6, 5, 4, 3, 2, 1].map((rank) => <span key={rank}>{rank}</span>)}</div>
            <div className="chess-board" role="grid" aria-label="Interactive chessboard">
              {board.map((row, rowIndex) => row.map((piece, columnIndex) => {
                const square = `${files[columnIndex]}${8 - rowIndex}` as Square;
                const isLight = (rowIndex + columnIndex) % 2 === 0;
                const isSelected = selectedSquare === square;
                const isLegal = legalTargets.includes(square);
                const isLastMove = lastMove?.from === square || lastMove?.to === square;
                return (
                  <button
                    className={`chess-square ${isLight ? "square-light" : "square-dark"}${isSelected ? " square-selected" : ""}${isLastMove ? " square-last-move" : ""}${isLegal ? " square-legal" : ""}`}
                    key={square}
                    role="gridcell"
                    aria-label={`${square}${piece ? ` ${piece.color === "w" ? "white" : "black"} ${piece.type}` : ""}`}
                    aria-selected={isSelected}
                    onClick={() => chooseSquare(square)}
                    disabled={!started || Boolean(result) || (mode === "ai" && gameRef.current.turn() !== "w")}
                  >
                    {piece && <span className={`chess-piece ${piece.color === "w" ? "piece-white" : "piece-black"}`}>{pieceSymbols[piece.type]}</span>}
                    {isLegal && !piece && <span className="legal-move-dot" />}
                    {isLegal && piece && <span className="legal-capture-ring" />}
                  </button>
                );
              }))}
            </div>
            <div className="file-coordinates">{files.map((file) => <span key={file}>{file}</span>)}</div>
          </div>
          {pendingPromotion && (
            <div className="promotion-picker" role="dialog" aria-label="Choose pawn promotion">
              <span>Choose your promotion</span>
              {(["q", "r", "b", "n"] as PieceSymbol[]).map((piece) => (
                <button key={piece} onClick={() => promotePawn(piece)} aria-label={`Promote pawn to ${piece}`}>
                  {pieceSymbols[piece]}
                </button>
              ))}
              <button className="promotion-cancel" onClick={() => setPendingPromotion(null)}>CANCEL</button>
            </div>
          )}
          {started && gameRef.current.isCheck() && (
            <div className="chess-check-banner" role="status">
              CHECK — {gameRef.current.turn() === "w" ? "White" : "Black"} king is under attack
            </div>
          )}
          <div className="chess-player chess-self">
            <span className="chess-player-avatar user-avatar">K</span>
            <span className="chess-player-info"><strong>{mode === "ai" ? "You" : "White"} <i className={gameRef.current.turn() === "w" && started ? "turn-dot active" : "turn-dot"} /></strong><small>{mode === "ai" ? "WHITE PIECES" : "LOCAL PLAYER 1"}</small></span>
            <span className={`chess-clock${gameRef.current.turn() === "w" && started ? " is-active" : ""}`}>{clockLabel(whiteTime)}</span>
          </div>
          {result && <div className="chess-result-banner"><TrophyIcon /> {result}</div>}
          <div className="chess-controls">
            <button className="chess-primary-button" onClick={() => startNewGame(mode)}><RotateCcw size={15} /> {started ? "NEW GAME" : result ? "PLAY AGAIN" : "PLAY CHESS"}</button>
            <button className="chess-secondary-button" onClick={() => { gameRef.current = new Chess(); syncPosition(); setStarted(false); setResult(""); }}><ArrowLeftRight size={15} /> RESET BOARD</button>
            {started && <button className="chess-secondary-button resign-button" onClick={() => { const resigningSide = gameRef.current.turn(); setResult(mode === "ai" ? "You resigned — Nexora Engine wins" : `${resigningSide === "w" ? "White" : "Black"} resigned — ${resigningSide === "w" ? "Black" : "White"} wins`); setStarted(false); }}><Handshake size={15} /> RESIGN</button>}
          </div>
        </section>

        <aside className="chess-side-panel">
          <div className="chess-side-card">
            <div className="chess-panel-heading"><span><Swords size={15} /> GAME MODE</span><span className="chess-local-tag">LOCAL</span></div>
            <div className="chess-mode-list">
              <button className={`chess-mode-option${mode === "ai" ? " selected" : ""}`} onClick={() => startNewGame("ai")}><span className="mode-option-symbol"><Sparkles size={16} /></span><span><strong>Play vs AI</strong><small>Single-player · depth 2</small></span>{mode === "ai" && <span className="mode-check">✓</span>}</button>
              <button className={`chess-mode-option${mode === "local" ? " selected" : ""}`} onClick={() => startNewGame("local")}><span className="mode-option-symbol"><Handshake size={16} /></span><span><strong>Play with a friend</strong><small>Local pass-and-play</small></span>{mode === "local" && <span className="mode-check">✓</span>}</button>
              <button className="chess-mode-option online-option" onClick={() => setOnlineNotice("Online matchmaking needs the NEXORA server. Connect the backend to play online.")}><span className="mode-option-symbol"><ArrowDownToLine size={16} /></span><span><strong>Play online</strong><small>Server connection required</small></span><span className="mode-online-indicator">OFFLINE</span></button>
            </div>
            {onlineNotice && <div className="chess-online-notice" role="status">{onlineNotice}</div>}
          </div>

          <div className="chess-side-card">
            <div className="chess-panel-heading"><span><Clock3 size={15} /> TIME CONTROL</span></div>
            <div className="time-control-list">
              {timeControls.map((control) => (
                <button
                  className={selectedTime.label === control.label ? "selected" : ""}
                  key={control.label}
                  onClick={() => {
                    setSelectedTime(control);
                    setWhiteTime(control.seconds);
                    setBlackTime(control.seconds);
                    if (started) startNewGame(mode, control);
                  }}
                  aria-pressed={selectedTime.label === control.label}
                >
                  {control.label}<small>{control.seconds < 120 ? "BULLET" : control.seconds < 500 ? "BLITZ" : "RAPID"}</small>
                </button>
              ))}
            </div>
          </div>

          <div className="chess-side-card moves-card">
            <div className="chess-panel-heading"><span><History size={15} /> MOVE HISTORY</span><span className="move-count">{moveHistory.length} PLIES</span></div>
            <div className="move-history-list">
              {moveHistory.length === 0 ? <p className="move-history-empty">Your opening move is waiting.</p> : (
                Array.from({ length: Math.ceil(moveHistory.length / 2) }, (_, index) => (
                  <div className={`move-pair${index === Math.ceil(moveHistory.length / 2) - 1 ? " latest" : ""}`} key={index}>
                    <span>{String(index + 1).padStart(2, "0")}</span><strong>{moveHistory[index * 2]}</strong><strong>{moveHistory[index * 2 + 1] ?? "…"}</strong>
                  </div>
                ))
              )}
            </div>
            <p className="move-history-footnote"><Shield size={12} /> Legal moves · castling · en passant · promotion</p>
          </div>
        </aside>
      </div>
      <p className="prototype-disclaimer"><Shield size={13} /> Chess rules are validated locally. Online rooms, friends and accounts require the NEXORA backend.</p>
    </div>
  );
}

function TrophyIcon() {
  return <span aria-hidden="true">♛</span>;
}
