import { useState } from "react";
import type { ReactNode } from "react";
import {
  Bell,
  ChevronDown,
  CircleHelp,
  Gamepad2,
  Menu,
  Search,
  Settings,
  Shield,
  X,
  CarFront,
  Bike,
  ChessKnight,
  LayoutDashboard,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { NavLink, useLocation, useNavigate } from "react-router-dom";

type AppShellProps = {
  children: ReactNode;
};

const navigation = [
  { label: "Dashboard", to: "/dashboard", icon: LayoutDashboard },
  { label: "Car Racing", to: "/games/car-racing", icon: CarFront },
  { label: "Bike Racing", to: "/games/bike-racing", icon: Bike },
  { label: "Chess", to: "/games/chess", icon: ChessKnight },
];

const searchableGames = [
  { label: "Car Racing", to: "/games/car-racing" },
  { label: "Bike Racing", to: "/games/bike-racing" },
  { label: "Chess", to: "/games/chess" },
];

export function AppShell({ children }: AppShellProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const location = useLocation();
  const navigate = useNavigate();

  const searchResults = query.trim()
    ? searchableGames.filter((game) =>
        game.label.toLowerCase().includes(query.trim().toLowerCase()),
      )
    : [];

  const pageTitle =
    navigation.find((item) => item.to === location.pathname)?.label ??
    (location.pathname === "/settings" ? "Settings" : "Help & Support");

  const navContent = (
    <>
      <div className="sidebar-section-label">MENU</div>
      <nav className="sidebar-nav" aria-label="Main navigation">
        {navigation.map(({ label, to, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === "/dashboard"}
            className={({ isActive }) =>
              `sidebar-link${isActive ? " is-active" : ""}`
            }
            onClick={() => setMobileMenuOpen(false)}
          >
            <Icon size={18} strokeWidth={1.8} />
            <span>{label}</span>
            {label === "Chess" && <span className="nav-live-dot" />}
          </NavLink>
        ))}
      </nav>
      <div className="sidebar-section-label sidebar-section-spaced">SUPPORT</div>
      <nav className="sidebar-nav" aria-label="Support navigation">
        <NavLink
          to="/settings"
          className={({ isActive }) =>
            `sidebar-link${isActive ? " is-active" : ""}`
          }
          onClick={() => setMobileMenuOpen(false)}
        >
          <Settings size={18} strokeWidth={1.8} />
          <span>Settings</span>
        </NavLink>
        <NavLink
          to="/help"
          className={({ isActive }) =>
            `sidebar-link${isActive ? " is-active" : ""}`
          }
          onClick={() => setMobileMenuOpen(false)}
        >
          <CircleHelp size={18} strokeWidth={1.8} />
          <span>Help &amp; Support</span>
        </NavLink>
      </nav>
    </>
  );

  return (
    <div className="nexora-app">
      <aside className="desktop-sidebar">
        <NavLink to="/dashboard" className="nexora-brand" aria-label="Nexora home">
          <span className="brand-symbol"><Gamepad2 size={21} /></span>
          <span>NEXORA<span className="brand-accent">.</span></span>
        </NavLink>
        <div className="sidebar-plan">
          <span className="plan-icon"><Shield size={15} /></span>
          <span><strong>GAME LIBRARY</strong><small>Three worlds. One arena.</small></span>
          <ChevronDown size={14} />
        </div>
        {navContent}
        <div className="sidebar-bottom">
          <div className="sidebar-status"><span /> ALL SYSTEMS OPERATIONAL</div>
          <button className="sidebar-profile" onClick={() => navigate("/settings")}>
            <span className="profile-avatar">N</span>
            <span className="profile-details"><strong>Guest Player</strong><small>LOCAL PROFILE</small></span>
            <ChevronDown size={15} />
          </button>
        </div>
      </aside>

      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            className="mobile-sidebar-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setMobileMenuOpen(false)}
          >
            <motion.aside
              className="mobile-sidebar"
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: "spring", damping: 27, stiffness: 280 }}
              onClick={(event) => event.stopPropagation()}
            >
              <div className="mobile-sidebar-heading">
                <NavLink to="/dashboard" className="nexora-brand" onClick={() => setMobileMenuOpen(false)}>
                  <span className="brand-symbol"><Gamepad2 size={21} /></span>
                  <span>NEXORA<span className="brand-accent">.</span></span>
                </NavLink>
                <button className="icon-button" onClick={() => setMobileMenuOpen(false)} aria-label="Close menu"><X size={19} /></button>
              </div>
              {navContent}
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="main-column">
        <header className="topbar">
          <div className="topbar-left">
            <button className="icon-button mobile-menu-button" onClick={() => setMobileMenuOpen(true)} aria-label="Open menu"><Menu size={20} /></button>
            <div className="topbar-breadcrumb"><span>ARENA</span><i>/</i><strong>{pageTitle}</strong></div>
          </div>
          <div className="topbar-actions">
            <div className="global-search">
              <Search size={16} />
              <input
                type="search"
                placeholder="Search games..."
                aria-label="Search games"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && searchResults[0]) {
                    navigate(searchResults[0].to);
                    setQuery("");
                  }
                  if (event.key === "Escape") setQuery("");
                }}
              />
              <kbd>/</kbd>
              <AnimatePresence>
                {query && (
                  <motion.div
                    className="search-results"
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 5 }}
                  >
                    {searchResults.length ? searchResults.map((game) => (
                      <button key={game.to} onClick={() => { navigate(game.to); setQuery(""); }}>
                        <Gamepad2 size={15} /><span>{game.label}</span>
                      </button>
                    )) : <p>No games found</p>}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            <div className="notification-wrap">
              <button
                className={`icon-button notification-button${notificationsOpen ? " is-open" : ""}`}
                onClick={() => setNotificationsOpen((open) => !open)}
                aria-label="Notifications"
                aria-expanded={notificationsOpen}
              >
                <Bell size={18} /><span className="notification-dot" />
              </button>
              <AnimatePresence>
                {notificationsOpen && (
                  <motion.div className="notification-popover" initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 5 }}>
                    <strong>Notifications</strong>
                    <p>You&apos;re all caught up.</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            <div className="topbar-divider" />
            <button className="topbar-player" onClick={() => navigate("/settings")}>
              <span className="profile-avatar top-avatar">N</span>
              <span className="topbar-player-name">Player</span>
              <ChevronDown size={14} />
            </button>
          </div>
        </header>
        <main className="page-main" key={location.pathname}>
          <motion.div
            className="page-transition"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28, ease: "easeOut" }}
          >
            {children}
          </motion.div>
        </main>
      </div>
    </div>
  );
}
