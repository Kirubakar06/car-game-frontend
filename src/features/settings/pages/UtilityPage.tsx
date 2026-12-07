import { useState } from "react";
import {
  ArrowUpRight,
  Bell,
  Gamepad2,
  Headphones,
  Monitor,
  Shield,
  Volume2,
} from "lucide-react";
import { Link } from "react-router-dom";

type UtilityPageProps = {
  type: "settings" | "help";
};

export default function UtilityPage({ type }: UtilityPageProps) {
  const [sound, setSound] = useState(() => localStorage.getItem("nexora-sound") !== "false");
  const [notifications, setNotifications] = useState(() => localStorage.getItem("nexora-notifications") === "true");
  const [saved, setSaved] = useState(false);
  const isHelp = type === "help";

  if (isHelp) {
    return (
      <div className="utility-page content-wrap">
        <div className="eyebrow"><span className="eyebrow-line" /> NEXORA GAMING <span className="eyebrow-slash">/</span> SUPPORT</div>
        <h1>How can we <span>help?</span></h1>
        <p className="utility-lead">Find your way around the arena or get in touch with the team.</p>
        <div className="utility-card-grid">
          <a className="utility-card" href="mailto:support@nexora.gg?subject=NEXORA%20support">
            <span className="utility-icon"><Headphones size={20} /></span><strong>Contact support</strong><p>Send the team an email about a problem or question.</p><span className="utility-card-action">EMAIL SUPPORT <ArrowUpRight size={14} /></span>
          </a>
          <Link className="utility-card" to="/games/chess">
            <span className="utility-icon"><Gamepad2 size={20} /></span><strong>Game help</strong><p>Learn about the available game modes and controls.</p><span className="utility-card-action">EXPLORE GAMES <ArrowUpRight size={14} /></span>
          </Link>
        </div>
        <p className="prototype-disclaimer"><Shield size={13} /> Online service support will be connected when the NEXORA backend is available.</p>
      </div>
    );
  }

  return (
    <div className="utility-page content-wrap">
      <div className="eyebrow"><span className="eyebrow-line" /> NEXORA GAMING <span className="eyebrow-slash">/</span> PREFERENCES</div>
      <h1>Your <span>settings.</span></h1>
      <p className="utility-lead">Tune your arena experience. Preferences are saved in this browser.</p>
      <section className="settings-card">
        <div className="settings-card-heading"><span className="utility-icon"><Monitor size={19} /></span><span><strong>Experience</strong><small>Audio and notification preferences</small></span></div>
        <label className="setting-row"><span><Volume2 size={17} /><span><strong>Interface sounds</strong><small>Sound effects in the arena</small></span></span><input type="checkbox" checked={sound} onChange={(event) => { setSound(event.target.checked); setSaved(false); }} /></label>
        <label className="setting-row"><span><Bell size={17} /><span><strong>Match notifications</strong><small>Show local notification updates</small></span></span><input type="checkbox" checked={notifications} onChange={(event) => { setNotifications(event.target.checked); setSaved(false); }} /></label>
        <div className="settings-card-footer"><span>{saved ? "Preferences saved in this browser." : "Account sync is unavailable while offline."}</span><button className="button-primary" onClick={() => { localStorage.setItem("nexora-sound", String(sound)); localStorage.setItem("nexora-notifications", String(notifications)); setSaved(true); }}>{saved ? "SAVED" : "SAVE PREFERENCES"}</button></div>
      </section>
      <p className="prototype-disclaimer"><Shield size={13} /> Preferences are currently held in this browser session; account sync requires the NEXORA backend.</p>
    </div>
  );
}
