import { keyboardGrid } from "./data/skillsData";
import { CornerDownLeft, Volume2, VolumeX } from "lucide-react";

export default function SkillsKeyboard() {
  return (
    <section className="skills-section" id="skills" aria-labelledby="skillsHeading">
      <canvas className="skills-section__canvas" id="skillsWavesCanvas" aria-hidden="true" />
      <div className="skills-section__inner">
        <div className="skills-section__header">
          <span className="skills-section__tag">Expertise</span>
          <h2 id="skillsHeading">Tech <em>Skills</em></h2>
          <p>Tap a key to hear the name of a tool I use. Press Enter to see my projects.</p>
        </div>
        <div className="keyboard-stage">
          <div className="keyboard-chassis" id="keyboard3d">
            <div className="keyboard-console">
              <span aria-hidden="true" className="keyboard-leds"><i /><i /><i /></span>
              <div className="keyboard-screen">
                <span id="keyboardScreenText">Pick a key</span>
              </div>
              <div className="keyboard-grille" aria-hidden="true" />
            </div>
            <div className="keyboard-grid" id="keyboardGrid">
              {keyboardGrid.map(([id, label, icon, color, speech]) => (
                  <button key={id} type="button" data-id={id} data-label={label} data-say={speech || label}
                    className="keycap" aria-label={label} title={label}>
                    <svg viewBox="0 0 24 24" aria-hidden="true" width="32" height="32" fill={color}>
                      <path d={icon.path} />
                    </svg>
                    <span>{label}</span>
                  </button>
              ))}
              <button className="keycap keycap--voice" type="button" aria-label="Skill pronunciation"
                aria-pressed="true" title="Toggle pronunciation" data-id="voice">
                <Volume2 aria-hidden="true" /><VolumeX aria-hidden="true" />
              </button>
              <button className="keycap keycap--space" type="button" data-id="space" data-label="Space" data-say="Space">Space</button>
              <button className="keycap keycap--enter" type="button" data-id="enter" data-label="Enter" data-say="Enter"
                aria-label="Enter, view projects">Enter <CornerDownLeft size={18} aria-hidden="true" /></button>
            </div>
          </div>
          <span className="keyboard-status" id="speechStatus" role="status" />
        </div>
      </div>
    </section>
  );
}
