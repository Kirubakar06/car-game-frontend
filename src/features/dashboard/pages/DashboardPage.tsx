import { motion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  Bike,
  CarFront,
  ChessKnight,
  ChevronRight,
  CirclePlay,
  Crosshair,
  Sparkles,
  Trophy,
  Zap,
} from "lucide-react";
import { Link } from "react-router-dom";
import { GameCard, gameLibrary } from "../../../components/ui/GameCard";

export default function DashboardPage() {
  const featuredGame = gameLibrary[0];

  return (
    <div className="dashboard-page content-wrap">
      <section className="dashboard-welcome">
        <div>
          <div className="eyebrow"><span className="eyebrow-line" /> NEXORA GAMING <span className="eyebrow-slash">/</span> YOUR ARENA</div>
          <h1>Play beyond <span>limits.</span></h1>
          <p>One arena. Three ways to prove yourself.</p>
        </div>
        <div className="welcome-season">
          <span className="season-emblem"><Trophy size={18} /></span>
          <span><small>YOUR GAME LIBRARY</small><strong>Three games <i /> Ready</strong></span>
          <ChevronRight size={17} />
        </div>
      </section>

      <section className="section-block game-library-section">
        <div className="section-heading">
          <div>
            <div className="section-kicker"><Sparkles size={13} /> YOUR GAME LIBRARY</div>
            <h2>Choose your arena<span>.</span></h2>
          </div>
          <div className="library-count">03 <i /> GAMES</div>
        </div>
        <div className="library-grid">
          {gameLibrary.map((game, index) => (
            <GameCard key={game.id} game={game} index={index} />
          ))}
        </div>
      </section>

      <motion.section
        className="hero-banner"
        initial={{ opacity: 0, scale: 0.99 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
      >
        <img className="hero-image" src={featuredGame.image} alt="Performance car ready for the race" />
        <div className="hero-scrim" />
        <div className="hero-grid-lines" />
        <div className="hero-content">
          <div className="hero-pill"><span /> FEATURED GAME <i /> THIS WEEK</div>
          <h2>Own the road.<br /><span>Defy the ordinary.</span></h2>
          <p>Push your limits in Car Racing. Choose your machine,<br className="desktop-break" /> tune your setup, and chase the perfect lap.</p>
          <div className="hero-actions">
            <Link className="button-primary" to={featuredGame.route}>Explore Car Racing <ArrowRight size={16} /></Link>
            <span className="hero-game-label"><CarFront size={15} /> CAR RACING</span>
          </div>
        </div>
        <div className="hero-side-note"><span>01</span><i /> 03</div>
        <div className="hero-bottom-meta"><span><Crosshair size={13} /> BUILT FOR THE COMPETITIVE</span><span>PLAY BEYOND LIMITS <Zap size={13} /></span></div>
      </motion.section>

      <section className="dashboard-bottom">
        <div className="dashboard-callout">
          <div className="callout-icon"><CirclePlay size={19} /></div>
          <div><span>READY WHEN YOU ARE</span><strong>Pick a game. Make your move.</strong></div>
          <Link to="/games/chess" aria-label="Explore Chess"><ArrowUpRight size={19} /></Link>
        </div>
        <div className="dashboard-quick-links">
          <Link to="/games/car-racing"><CarFront size={17} /><span>CAR RACING</span><ArrowRight size={14} /></Link>
          <Link to="/games/bike-racing"><Bike size={17} /><span>BIKE RACING</span><ArrowRight size={14} /></Link>
          <Link to="/games/chess"><ChessKnight size={17} /><span>CHESS</span><ArrowRight size={14} /></Link>
        </div>
      </section>

      <footer className="dashboard-footer"><span>© 2026 NEXORA GAMING</span><span>PLAY BEYOND LIMITS.</span><Link to="/help">HELP &amp; SUPPORT <ArrowUpRight size={12} /></Link></footer>
    </div>
  );
}
