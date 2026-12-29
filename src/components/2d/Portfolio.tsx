import Giveaway from "./giveaway/Giveaway";
import SkillsKeyboard from "./SkillsKeyboard";
import SpotifyWidget from "./SpotifyWidget";
import Neighborhood from "./Neighborhood";
import { ModeMark } from "../ModeTransition";
import type { CSSProperties } from "react";

export default function Portfolio() {
  return (
    <>
      <div className="noise-overlay"></div>

      <div className="ambient-glow ambient-glow--1"></div>
      <div className="ambient-glow ambient-glow--2"></div>
      <div className="ambient-glow ambient-glow--3"></div>

      <div className="custom-cursor" id="customCursor">
        <div className="custom-cursor__dot" id="cursorDot"></div>
        <div className="custom-cursor__follower" id="cursorFollower">
          <span className="cursor-label" id="cursorLabel">View</span>
        </div>
      </div>

      <div className="page-transition" id="pageTransition">
        <svg className="page-transition__svg" viewBox="0 0 100 100" preserveAspectRatio="none">
          <path id="transitionPath" d="M 0 0 L 100 0 L 100 100 L 0 100 Z" />
        </svg>
        <div className="page-transition__content" id="transitionContent">
          <ModeMark />
          <div className="page-transition__logo">
            <span>Kehad</span>
          </div>
          <div className="page-transition__counter" id="transitionCounter">00%</div>
        </div>
      </div>

      <header className="header">
        <a href="https://github.com/Kehad" target="_blank" rel="noopener noreferrer" className="header__brand" data-magnetic=""
          data-cursor="GitHub">
          <span className="brand-dot"></span>
          <span>Kehad</span>
        </a>

        <div className="header__meta">
          <span>Full Stack Developer / Creative Technologist</span>
        </div>

        <a className="header__toggle header__switch" href="/3d" aria-label="Explore the 3D portfolio">3D ↗</a>
        <button className="header__toggle" id="menuToggle" data-magnetic="" aria-label="Toggle navigation menu">
          <span className="toggle-text" id="menuToggleText">Menu</span>
          <div className="toggle-icon">
            <span></span>
            <span></span>
          </div>
        </button>
      </header>

      <div className="nav-overlay" id="navOverlay" aria-hidden="true">
        <div className="nav-overlay__inner">
          <div className="nav-overlay__top">
            <span className="nav-overlay__tag">[INDEX / NAVIGATION]</span>
          </div>

          <nav className="nav-overlay__links">
            <div className="nav-overlay__item">
              <a href="#hero" className="menu-link" data-cursor="Genesis">
                <span className="item-num">01</span>
                <span className="item-text">Genesis</span>
              </a>
            </div>
            <div className="nav-overlay__item">
              <a href="#skills" className="menu-link" data-cursor="Skills">
                <span className="item-num">02</span>
                <span className="item-text">Skills</span>
              </a>
            </div>
            <div className="nav-overlay__item">
              <a href="#experience" className="menu-link" data-cursor="Experience">
                <span className="item-num">03</span>
                <span className="item-text">Experience</span>
              </a>
            </div>
            <div className="nav-overlay__item">
              <a href="#seo-geo" className="menu-link" data-cursor="Projects">
                <span className="item-num">04</span>
                <span className="item-text">Projects</span>
              </a>
            </div>
            <div className="nav-overlay__item">
              <a href="#giveaway" className="menu-link" data-cursor="Play">
                <span className="item-num">05</span>
                <span className="item-text">Giveaway</span>
              </a>
            </div>
            <div className="nav-overlay__item">
              <a href="https://github.com/Kehad" target="_blank" rel="noopener noreferrer" className="menu-link"
                data-cursor="GitHub">
                <span className="item-num">06</span>
                <span className="item-text">Open Source</span>
              </a>
            </div>
            <div className="nav-overlay__item">
              <a href="https://kehad.onrender.com/#contact" target="_blank" rel="noopener noreferrer" className="menu-link"
                data-cursor="Connect">
                <span className="item-num">07</span>
                <span className="item-text">Contact</span>
              </a>
            </div>
          </nav>

          <div className="nav-overlay__footer">
            <div className="nav-overlay__socials">
              <a href="https://github.com/Kehad" target="_blank" rel="noopener noreferrer">GITHUB</a>
              <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer">LINKEDIN</a>
              <a href="https://x.com" target="_blank" rel="noopener noreferrer">TWITTER / X</a>
            </div>
            <div className="nav-overlay__meta">
              <span>Kehinde Adigun (Kehad) — Developer Portfolio</span>
              <span>Worldwide • Available for Projects</span>
            </div>
          </div>
        </div>
      </div>

      <div className="page-wrapper" id="pageWrapper">
        <div className="page-wrapper__overlay" id="pageWrapperOverlay" aria-label="Close menu" data-cursor="Close"></div>

        <section className="hero-creative" id="hero">
          <div className="hero-creative__track">

            <canvas className="hero-creative__canvas" id="heroWavesCanvas"></canvas>

            <div className="hero-creative__container">

              <div className="hero-creative__content">
                <div className="hero-creative__indicator">
                  <span className="indicator-dot"></span>
                  <div className="indicator-track">
                    <span className="indicator-line" id="heroIndicatorLine"></span>
                  </div>
                </div>

                <div className="hero-creative__text-block">
                  <h1 className="hero-creative__title">
                    <span className="greeting">Hi, I'm</span>
                    <span className="name-gradient" id="typedName">Kehad</span>
                  </h1>
                  <div className="hero-creative__subtitles" id="heroSubtitlesList">
                    <p className="hero-creative__subtitle hero-section__subtitle is-active is-current" data-step="0">
                      I develop websites and<br />mobile applications
                    </p>
                    <p className="hero-creative__subtitle hero-section__subtitle" data-step="1">
                      I develop mobile applications
                    </p>
                    <p className="hero-creative__subtitle hero-section__subtitle" data-step="2">
                      I develop desktop applications
                    </p>
                  </div>

                  <div className="hero-creative__actions">
                    <div className="hero-creative__btns">
                      <a href="/Kehinde-Adigun-Resume.pdf" download="Kehinde-Adigun-Resume.pdf"
                        className="btn-hero btn-hero--resume" data-cursor="Download">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"
                          strokeLinecap="round" strokeLinejoin="round">
                          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                          <polyline points="7 10 12 15 17 10"></polyline>
                          <line x1="12" y1="15" x2="12" y2="3"></line>
                        </svg>
                        <span>Resume</span>
                      </a>

                      <a href="https://kehad.onrender.com/#contact" target="_blank" rel="noopener noreferrer"
                        className="btn-hero btn-hero--hire" data-cursor="Connect">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"
                          strokeLinecap="round" strokeLinejoin="round">
                          <rect x="2" y="7" width="20" height="14" rx="2" ry="2"></rect>
                          <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path>
                        </svg>
                        <span>Hire Me</span>
                      </a>
                    </div>

                    <div className="hero-creative__socials">
                      <a href="https://twitter.com/devKehad" target="_blank" rel="noopener noreferrer" className="social-pill"
                        data-cursor="Twitter" title="Twitter / X">
                        <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor">
                          <path
                            d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                        </svg>
                      </a>
                      <a href="https://github.com/Kehad" target="_blank" rel="noopener noreferrer" className="social-pill"
                        data-cursor="GitHub" title="GitHub">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                          <path
                            d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
                        </svg>
                      </a>
                      <a href="https://linkedin.com/in/kehinde-adigun" target="_blank" rel="noopener noreferrer"
                        className="social-pill" data-cursor="LinkedIn" title="LinkedIn">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                          <path
                            d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
                        </svg>
                      </a>
                    </div>
                  </div>
                </div>
              </div>

              <Neighborhood />
            <a href="#skills" className="hero-creative__scroll" aria-label="Scroll Down">
                <div className="mouse-pill">
                  <span className="mouse-wheel"></span>
                </div>
              </a>
            </div>

          </div>
        </section>

        <SkillsKeyboard />

        <section className="experience-section" id="experience" aria-labelledby="experienceTitle"
          aria-roledescription="carousel">
          <header className="experience-header">
            <div>
              <h2 id="experienceTitle">Experience</h2>
              <span className="hint-text">Swipe, drag or use the arrows</span>
            </div>
            <div className="human-eye-stage" aria-hidden="true">
              <canvas id="humanEyeCanvas" width="180" height="180" />
            </div>
          </header>
          <div className="viewport" id="experienceViewport" tabIndex={0}
            aria-label="Work history. Use the left and right arrow keys to change roles.">
            <div className="carousel" id="experienceCarousel" />
          </div>
          <footer className="experience-footer">
            <button type="button" id="previousRole" aria-label="Previous role">←</button>
            <div className="dots-container" id="experienceDotsContainer" />
            <span id="experienceIndexIndicator" aria-live="polite" aria-atomic="true" />
            <button type="button" id="nextRole" aria-label="Next role">→</button>
          </footer>
        </section>

        <div className="pf-wrapper" id="seo-geo">

          <div className="scurve" aria-hidden="true">
            <svg className="scurve__svg" preserveAspectRatio="none" viewBox="0 0 1561 160">
              <path fill="currentColor"
                d="M0,160 V71.2 A28,28 0 0 0 28,99.2 Q780.5,18.6 1533.0,99.2 A28,28 0 0 0 1561,71.2 V160 Z"></path>
            </svg>
          </div>

          <section className="pf" data-pf="" data-seed="3.1" style={{ "--n": 5 } as CSSProperties}>

            <div className="pf__track" data-pf-track="">
              <div className="pf__stage">

                <canvas className="pf__bg" data-pf-bg="" aria-hidden="true"></canvas>

                <p className="pf__num" aria-hidden="true">
                  <span className="pf__lbl">Project</span>
                  <span className="pf__roll">
                    <span className="pf__digits" data-pf-digits=""></span>
                  </span>
                  <span className="pf__lbl" data-pf-total="">/ 05</span>
                </p>

                <ol className="pf__steps" id="pfSteps"></ol>
              </div>
            </div>
          </section>

          <div className="scurve scurve--bottom" aria-hidden="true">
            <svg className="scurve__svg" preserveAspectRatio="none" viewBox="0 0 1561 160">
              <path fill="currentColor"
                d="M0,160 V71.2 A28,28 0 0 0 28,99.2 Q780.5,18.6 1533.0,99.2 A28,28 0 0 0 1561,71.2 V160 Z"></path>
            </svg>
          </div>
        </div>

        <Giveaway />

        <footer className="footer" id="footer">
          <canvas className="footer__canvas" id="footerWavesCanvas" aria-hidden="true"></canvas>
          <div className="footer__glow" aria-hidden="true"></div>

          <div className="footer__container">
            <div className="footer__top">
              <div className="footer__brand-block">
                <a href="#hero" className="footer__brand" data-cursor="Top">
                  <span className="brand-dot"></span>
                  <span className="brand-name">Kehad</span>
                </a>
                <p className="footer__tagline">
                  Crafting high-impact digital experiences, bespoke web applications, and resilient software architectures.
                </p>
              </div>

              <div className="footer__nav">
                <div className="footer__col">
                  <span className="footer__col-title">Navigation</span>
                  <a href="#hero" className="footer__link">Genesis</a>
                  <a href="#skills" className="footer__link">Toolchain</a>
                  <a href="#seo-geo" className="footer__link">Projects</a>
                  <a href="#giveaway" className="footer__link">Giveaway</a>
                </div>

                <div className="footer__col">
                  <span className="footer__col-title">Connect</span>
                  <a href="https://twitter.com/devKehad" target="_blank" rel="noopener noreferrer"
                    className="footer__link">Twitter / X</a>
                  <a href="https://github.com/Kehad" target="_blank" rel="noopener noreferrer"
                    className="footer__link">GitHub</a>
                  <a href="https://linkedin.com/in/kehinde-adigun" target="_blank" rel="noopener noreferrer"
                    className="footer__link">LinkedIn</a>
                  <a href="/Kehinde-Adigun-Resume.pdf" download="Kehinde-Adigun-Resume.pdf" className="footer__link">Resume</a>
                </div>
              </div>
            </div>

            <div className="footer__bottom">
              <div className="footer__copy">
                <span>© 2026 KEHINDE ADIGUN (KEHAD). ALL RIGHTS RESERVED.</span>
                <span className="footer__location">Worldwide • Available for Projects</span>
              </div>

              <a href="#hero" className="footer__back-to-top" id="backToTop" data-magnetic="" data-cursor="Top"
                aria-label="Back to top">
                <span>Back to top</span>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"
                  strokeLinecap="round" strokeLinejoin="round">
                  <line x1="12" y1="19" x2="12" y2="5"></line>
                  <polyline points="5 12 12 5 19 12"></polyline>
                </svg>
              </a>
            </div>
          </div>
        </footer>
      </div>

      <SpotifyWidget />
    </>
  );
}
