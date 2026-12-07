import { motion } from "framer-motion";
import { ArrowUpRight, Bike, CarFront, ChessKnight } from "lucide-react";
import { Link } from "react-router-dom";

export type GameId = "car-racing" | "bike-racing" | "chess";

export type GameInfo = {
  id: GameId;
  title: string;
  subtitle: string;
  description: string;
  image: string;
  accent: "purple" | "cyan" | "gold";
  route: string;
  tag: string;
};

export const gameLibrary: GameInfo[] = [
  {
    id: "car-racing",
    title: "Car Racing",
    subtitle: "SPEED HAS NO LIMIT",
    description: "Take the lead. Tune your ride. Own every corner.",
    image: "/images/cars/car-race.jpg",
    accent: "purple",
    route: "/games/car-racing",
    tag: "RACING",
  },
  {
    id: "bike-racing",
    title: "Bike Racing",
    subtitle: "RIDE THE EDGE",
    description: "Lean into the turn and chase the perfect line.",
    image: "/images/bikes/bike-race.jpg",
    accent: "cyan",
    route: "/games/bike-racing",
    tag: "MOTORSPORT",
  },
  {
    id: "chess",
    title: "Chess",
    subtitle: "THINK. PLAN. PREVAIL.",
    description: "Outplay your rival, one brilliant move at a time.",
    image: "",
    accent: "gold",
    route: "/games/chess",
    tag: "STRATEGY",
  },
];

const gameIcons = {
  "car-racing": CarFront,
  "bike-racing": Bike,
  chess: ChessKnight,
};

type GameCardProps = {
  game: GameInfo;
  featured?: boolean;
  index?: number;
};

export function GameCard({ game, featured = false, index = 0 }: GameCardProps) {
  const Icon = gameIcons[game.id];

  return (
    <motion.article
      className={`library-card accent-${game.accent}${featured ? " is-featured" : ""}`}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06, duration: 0.32 }}
      whileHover={{ y: -4 }}
    >
      <Link to={game.route} className="library-card-link" aria-label={`Open ${game.title}`}>
        <div className={`library-card-art art-${game.id}`}>
          {game.image ? (
            <img src={game.image} alt="" loading="lazy" />
          ) : (
            <div className="chess-art-visual" aria-hidden="true">
              <span>♞</span><i>♟</i><b>♜</b><em>♛</em>
            </div>
          )}
          <div className="card-art-vignette" />
          <span className="library-card-tag"><Icon size={12} /> {game.tag}</span>
          <span className="card-open-indicator"><ArrowUpRight size={17} /></span>
          <span className="card-art-title">{game.subtitle}</span>
        </div>
        <div className="library-card-copy">
          <div>
            <h3>{game.title}</h3>
            <p>{game.description}</p>
          </div>
          <span className="library-card-arrow"><ArrowUpRight size={16} /></span>
        </div>
      </Link>
    </motion.article>
  );
}

export function GameTypeMark({ game }: { game: GameInfo }) {
  const Icon = gameIcons[game.id];
  return <span className={`game-type-mark accent-${game.accent}`}><Icon size={18} /></span>;
}
