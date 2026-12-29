// ==========================================================================
// Awwwards SOTD Master Motion & Interaction Architecture
// Inspired by Junca Studio, Lenval, and Tarq Studio
// ==========================================================================

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { initSeoGeoProcess } from './scripts/projects.js';
import { initExperienceShowcase } from './scripts/experience.js';
import { initSpotifyWidget } from './scripts/spotifyWidget.js';

gsap.registerPlugin(ScrollTrigger);

// ==========================================================================
// 1. Lenis Smooth Scroll Engine + GSAP ScrollTrigger Synchronization
// ==========================================================================
const initSmoothScroll = () => {
  const lenis = new Lenis({
    duration: 1.25,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), // Exponential ease-out
    orientation: 'vertical',
    gestureOrientation: 'vertical',
    smoothWheel: true,
    wheelMultiplier: 1.1,
    touchMultiplier: 1.8,
  });

  // Synchronize Lenis scroll position with GSAP ScrollTrigger
  lenis.on('scroll', ScrollTrigger.update);

  gsap.ticker.add((time) => {
    lenis.raf(time * 1000);
  });

  // Expose for link anchors
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      e.preventDefault();
      const targetId = anchor.getAttribute('href');
      if (targetId && targetId !== '#') {
        const targetElement = document.querySelector(targetId);
        if (targetElement) {
          lenis.scrollTo(targetElement, { offset: -40, duration: 1.4 });
        }
      }
    });
  });

  return lenis;
};

// ==========================================================================
// 2. High-Performance Trailing Magnetic Accent Cursor (Zero-Lag, 60/120fps)
// ==========================================================================
const initMagneticCursor = () => {
  const cursor = document.getElementById('customCursor');
  const dot = document.getElementById('cursorDot');
  const follower = document.getElementById('cursorFollower');
  const label = document.getElementById('cursorLabel');

  if (!cursor || !dot || !follower || !label) return;

  // Real mouse coordinates
  const mouse = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
  // Smoothed follower coordinates
  const pos = { x: window.innerWidth / 2, y: window.innerHeight / 2 };

  // GSAP quickSetters for high performance 120Hz throughput
  const setDotX = gsap.quickSetter(dot, 'x', 'px');
  const setDotY = gsap.quickSetter(dot, 'y', 'px');
  const setFollowerX = gsap.quickSetter(follower, 'x', 'px');
  const setFollowerY = gsap.quickSetter(follower, 'y', 'px');

  window.addEventListener(
    'mousemove',
    (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      setDotX(mouse.x);
      setDotY(mouse.y);
    },
    { passive: true }
  );

  // Fast, responsive lerp ticker (snappy tracking: factor 0.38)
  const speed = 0.38;
  gsap.ticker.add(() => {
    pos.x += (mouse.x - pos.x) * speed;
    pos.y += (mouse.y - pos.y) * speed;
    setFollowerX(pos.x);
    setFollowerY(pos.y);
  });

  // Mouse down / up micro-physics
  window.addEventListener('mousedown', () => cursor.classList.add('custom-cursor--clicking'), { passive: true });
  window.addEventListener('mouseup', () => cursor.classList.remove('custom-cursor--clicking'), { passive: true });

  // Contextual cursor labels ([data-cursor="Text"])
  const contextElements = document.querySelectorAll('[data-cursor]');
  contextElements.forEach((el) => {
    el.addEventListener('mouseenter', () => {
      const text = el.getAttribute('data-cursor') || 'View';
      label.textContent = text;
      cursor.classList.add('custom-cursor--badge');
    });

    el.addEventListener('mouseleave', () => {
      cursor.classList.remove('custom-cursor--badge');
    });
  });

  // Standard hover state for links and buttons
  const hoverElements = document.querySelectorAll('a, button, .tag, .ctrl-pill, .keycap, [role="button"]');
  hoverElements.forEach((el) => {
    el.addEventListener('mouseenter', () => {
      if (!el.hasAttribute('data-cursor')) {
        cursor.classList.add('custom-cursor--hover');
      }
    });

    el.addEventListener('mouseleave', () => {
      cursor.classList.remove('custom-cursor--hover');
    });
  });

  // Magnetic attraction physics ([data-magnetic]) with RAF throttling
  const magneticElements = document.querySelectorAll('[data-magnetic]');
  magneticElements.forEach((el) => {
    let ticking = false;
    el.addEventListener(
      'mousemove',
      (e) => {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(() => {
          const rect = el.getBoundingClientRect();
          const centerX = rect.left + rect.width / 2;
          const centerY = rect.top + rect.height / 2;
          const deltaX = (e.clientX - centerX) * 0.35;
          const deltaY = (e.clientY - centerY) * 0.35;

          gsap.to(el, {
            x: deltaX,
            y: deltaY,
            duration: 0.25,
            ease: 'power2.out',
            overwrite: 'auto',
          });
          ticking = false;
        });
      },
      { passive: true }
    );

    el.addEventListener('mouseleave', () => {
      gsap.to(el, {
        x: 0,
        y: 0,
        duration: 0.6,
        ease: 'elastic.out(1, 0.4)',
        overwrite: 'auto',
      });
    });
  });
};

// ==========================================================================
// 3. Full-Page Morphing SVG Transition Curtain Entrance Timeline
// ==========================================================================
const initPageIntro = () => {
  const transitionEl = document.getElementById('pageTransition');
  const counter = document.getElementById('transitionCounter');
  const logoSpan = document.querySelector('.page-transition__logo span');

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    if (transitionEl) transitionEl.style.display = "none";
    initHeroEntrance();
    return;
  }

  if (!transitionEl) {
    initHeroEntrance();
    return;
  }

  const tl = gsap.timeline();

  // 1. Counter ticker 00% -> 100%
  const countObj = { val: 0 };
  if (logoSpan) {
    tl.to(logoSpan, {
      y: 0,
      duration: 0.4,
      ease: 'power3.out',
      delay: 0.05,
    });
  }

  if (counter) {
    tl.to(
      countObj,
      {
        val: 100,
        duration: 0.6,
        ease: 'power2.inOut',
        onUpdate: () => {
          const formatted = Math.floor(countObj.val).toString().padStart(2, '0');
          counter.textContent = `${formatted}%`;
        },
      },
      '-=0.2'
    ).to(counter, {
      opacity: 0,
      y: -10,
      duration: 0.25,
      ease: 'power2.in',
    });
  }

  // 2. Wipe up the curtain overlay with smooth exponential easing
  tl.to(
    transitionEl,
    {
      yPercent: -100,
      duration: 0.8,
      ease: 'power4.inOut',
      onComplete: () => {
        transitionEl.style.display = 'none';
      },
    },
    '+=0.05'
  )
    // 3. Trigger Hero Entrance Choreography synchronously as curtain peels up
    .add(() => {
      initHeroEntrance();
    }, '-=0.5');

  // Safety fallback to guarantee curtain disappears smoothly even if frames lag
  setTimeout(() => {
    if (transitionEl && transitionEl.style.display !== 'none') {
      transitionEl.style.display = 'none';
      initHeroEntrance();
    }
  }, 1600);
};

// ==========================================================================
// ==========================================================================
// 4. Creative Harbor Wireframe Hero Architecture
// 3D Sinuous Parametric Waves Canvas, Glowing Indicator, Retained CTAs
// ==========================================================================
let heroWavesInitialized = false;

const initHeroWavesCanvas = () => {
  if (heroWavesInitialized) return;
  const canvas = document.getElementById('heroWavesCanvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  heroWavesInitialized = true;

  let width = 0;
  let height = 0;
  let time = 0;
  let isVisible = true;
  let mouse = { x: 0.5, y: 0.5, targetX: 0.5, targetY: 0.5 };

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    width = canvas.parentElement?.offsetWidth || window.innerWidth;
    height = canvas.parentElement?.offsetHeight || window.innerHeight;
    if (width < 320) width = window.innerWidth;
    if (height < 320) height = window.innerHeight;

    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.scale(dpr, dpr);
  };

  window.addEventListener('resize', resize, { passive: true });
  resize();

  window.addEventListener(
    'mousemove',
    (e) => {
      mouse.targetX = e.clientX / window.innerWidth;
      mouse.targetY = e.clientY / window.innerHeight;
    },
    { passive: true }
  );

  const render = () => {
    if (!isVisible) return;

    time += 0.005;
    mouse.x += (mouse.targetX - mouse.x) * 0.05;
    mouse.y += (mouse.targetY - mouse.y) * 0.05;

    ctx.clearRect(0, 0, width, height);

    // Sky and sand
    const sky = ctx.createLinearGradient(0, 0, 0, height);
    sky.addColorStop(0, '#88dce0');
    sky.addColorStop(.68, '#c4e8de');
    sky.addColorStop(1, '#ffdfac');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, height);

    // Soft Sunlit Radial Glow behind the right vortex
    const glowX = width * 0.88 + (mouse.x - 0.5) * 35;
    const glowY = height * 0.28 + (mouse.y - 0.5) * 25;
    const glow = ctx.createRadialGradient(glowX, glowY, 15, glowX, glowY, width < 768 ? 320 : 620);
    glow.addColorStop(0, 'rgba(255, 249, 233, 0.50)');
    glow.addColorStop(0.35, 'rgba(255, 244, 202, 0.26)');
    glow.addColorStop(1, 'rgba(255, 244, 202, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, height);

    // 1. RIGHT SIDE: 3D Torus Vortex / Folded Wireframe Aperture (Optimized vector density)
    const cx = width * 0.89 + (mouse.x - 0.5) * 35;
    const cy = height * 0.27 + (mouse.y - 0.5) * 25;
    const numVortex = width < 768 ? 32 : 46;

    for (let i = 0; i < numVortex; i++) {
      const k = i / numVortex; // 0 (inner eye) to 1 (outer flare)
      ctx.beginPath();

      const points = width < 768 ? 64 : 96;
      for (let j = 0; j <= points; j++) {
        const theta = (j / points) * Math.PI * 2;
        
        const baseR = (width < 768 ? 30 : 45) + Math.pow(k, 0.82) * (width < 768 ? 260 : 460);

        const pinch = Math.sin(theta + 0.25 + time * 0.4) * 0.36;
        const fold = Math.cos(theta * 2 - 0.15 + time * 0.2) * (0.26 + k * 0.36);
        const ripple = Math.sin(theta * 3 + 0.7 + time * 0.5) * (0.07 + k * 0.05);

        const r = baseR * (1 + pinch + fold + ripple);

        const rot = -0.44;
        const xLocal = r * Math.cos(theta) * 1.08;
        const yLocal = r * Math.sin(theta) * 1.34;

        const px = cx + xLocal * Math.cos(rot) - yLocal * Math.sin(rot);
        const py = cy + xLocal * Math.sin(rot) + yLocal * Math.cos(rot);

        if (j === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }

      const alpha = 0.04 + Math.sin(k * Math.PI) * 0.26;
      const rVal = 22;
      const gVal = Math.floor(112 + k * 28);
      const bVal = 151;
      ctx.strokeStyle = `rgba(${rVal}, ${gVal}, ${bVal}, ${alpha.toFixed(3)})`;
      ctx.lineWidth = 1.0;
      ctx.stroke();
    }

    // 2. TOP-LEFT & LEFT: Smooth Topographic Wireframe Arcs
    const numContour = width < 768 ? 18 : 28;
    const leftOriginX = width * 0.44 + (mouse.x - 0.5) * 25;
    const leftOriginY = -height * 0.24 + (mouse.y - 0.5) * 20;

    for (let c = 0; c < numContour; c++) {
      const p = c / numContour;
      ctx.beginPath();

      const steps = width < 768 ? 45 : 70;
      for (let s = 0; s <= steps; s++) {
        const u = s / steps;
        
        const angle = 0.65 + u * 2.35;
        const rBase = (180 + p * (width < 768 ? 260 : 440)) * (0.65 + u * 1.05);

        const wave = Math.sin(u * 4.2 + p * 2.8 + time * 0.5) * (25 + p * 18)
                   + Math.cos(u * 2.2 - p * 1.5 - time * 0.3) * 22;

        const px = leftOriginX - Math.cos(angle) * (rBase + wave);
        const py = leftOriginY + Math.sin(angle) * (rBase + wave) * 1.35;

        if (s === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }

      const alpha = 0.025 + Math.sin(p * Math.PI) * 0.22;
      ctx.strokeStyle = `rgba(22, 125, 134, ${alpha.toFixed(3)})`;
      ctx.lineWidth = 0.95;
      ctx.stroke();
    }

    requestAnimationFrame(render);
  };

  // Zero-cost off-screen CPU consumption via IntersectionObserver
  const observer = new IntersectionObserver(
    ([entry]) => {
      const wasVisible = isVisible;
      isVisible = entry.isIntersecting;
      if (isVisible && !wasVisible) {
        requestAnimationFrame(render);
      }
    },
    { threshold: 0.05 }
  );

  observer.observe(canvas);
  render();
};

const initHeroEntrance = () => {
  const hero = document.getElementById('hero');
  if (!hero || hero.classList.contains('hero-live')) return;
  hero.classList.add('hero-live');
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    initHeroScrollSubtitles();
    return;
  }
  initHeroWavesCanvas();

  const indicatorDot = document.querySelector('.indicator-dot');
  const indicatorLine = document.querySelector('.indicator-line');
  const title = document.querySelector('.hero-creative__title');
  const subtitlesList = document.getElementById('heroSubtitlesList');
  const actions = document.querySelector('.hero-creative__actions');
  const scrollCue = document.querySelector('.hero-creative__scroll');

  const heroTl = gsap.timeline({ defaults: { ease: 'power3.out' } });

  if (indicatorDot && indicatorLine) {
    heroTl.fromTo(indicatorDot, { scale: 0, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.8 }, 0.1)
      .fromTo(indicatorLine, { scaleY: 0, transformOrigin: 'top center' }, { scaleY: 1, duration: 1.0 }, 0.25);
  }

  if (title) {
    heroTl.fromTo(title.querySelectorAll('.greeting, .name-gradient'),
      { yPercent: 65, rotation: -4, opacity: 0 },
      { yPercent: 0, rotation: 0, opacity: 1, duration: .9, stagger: .13 }, .13);
  }

  if (subtitlesList) {
    heroTl.fromTo(subtitlesList, { y: 25, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9 }, 0.4);
  }

  if (actions) {
    heroTl.fromTo(actions, { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8 }, 0.55);
  }

  if (scrollCue) {
    heroTl.fromTo(scrollCue, { opacity: 0, y: 15 }, { opacity: 0.85, y: 0, duration: 1.0 }, 0.75);
  }

  initHeroScrollSubtitles();
};

// ==========================================================================
// 4c. Scroll-Triggered Subtitles & Dynamic Indicator Line Extension
// Pure CSS Sticky scroll tracking: NO DOM MUTATIONS or PIN SPACERS
// Subtitles appear one by one and indication_line extends down smoothly.
// Completely isolated from SEO & GEO (.pf).
// ==========================================================================
const initHeroScrollSubtitles = () => {
  const heroSection = document.getElementById('hero');
  const line = document.getElementById('heroIndicatorLine');
  const dot = document.querySelector('.hero-creative__indicator .indicator-dot');
  const subtitles = [...document.querySelectorAll('.hero-section__subtitle')];
  const scrollCue = document.querySelector('.hero-creative__scroll');

  if (!heroSection || !line || !dot || subtitles.length === 0) return;

  let activeStep = 0;

  const updateSubtitlesAndLine = (stepIndex) => {
    activeStep = stepIndex;

    // Toggle active and current classes
    subtitles.forEach((s, idx) => {
      s.classList.toggle('is-active', idx <= stepIndex);
      s.classList.toggle('is-current', idx === stepIndex);
    });

    // Compute line height to reach the active subtitle's bottom
    requestAnimationFrame(() => {
      const targetSub = subtitles[stepIndex];
      if (targetSub) {
        const dotRect = dot.getBoundingClientRect();
        const subRect = targetSub.getBoundingClientRect();
        const targetHeight = Math.max(75, Math.round(subRect.bottom - dotRect.bottom));
        line.style.height = `${targetHeight}px`;
      }
    });
  };

  // Initial calculation after layout render
  setTimeout(() => {
    updateSubtitlesAndLine(0);
  }, 150);

  // Recalculate on subtitle transition end
  subtitles.forEach((s) => {
    s.addEventListener('transitionend', () => {
      const targetSub = subtitles[activeStep];
      if (targetSub) {
        const dotRect = dot.getBoundingClientRect();
        const subRect = targetSub.getBoundingClientRect();
        const targetHeight = Math.max(75, Math.round(subRect.bottom - dotRect.bottom));
        line.style.height = `${targetHeight}px`;
      }
    });
  });

  // Re-calculate on resize
  window.addEventListener('resize', () => {
    updateSubtitlesAndLine(activeStep);
  });

  // ScrollTrigger tracking scroll progress through #hero
  // CRITICAL: pin is false! Zero pin-spacers inserted!
  ScrollTrigger.create({
    trigger: heroSection,
    start: 'top top',
    end: 'bottom bottom',
    scrub: 0.1,
    onUpdate: (self) => {
      const p = self.progress;
      let step = 0;
      if (p >= 0.66) {
        step = 2;
      } else if (p >= 0.33) {
        step = 1;
      } else {
        step = 0;
      }

      if (step !== activeStep) {
        updateSubtitlesAndLine(step);
      }

      if (scrollCue) {
        scrollCue.style.opacity = String(Math.max(0, 0.85 - p * 1.2));
      }
    }
  });
};

// ==========================================================================
// Navigation menu
const initMorphingMenu = (lenis) => {
  const toggleBtn = document.getElementById('menuToggle');
  const toggleText = document.getElementById('menuToggleText');
  const overlay = document.getElementById('navOverlay');
  const menuLinks = document.querySelectorAll('.nav-overlay__item a');
  const pageWrapperOverlay = document.getElementById('pageWrapperOverlay');

  if (!toggleBtn || !overlay) return;

  let isOpen = false;

  const openMenu = () => {
    isOpen = true;

    // If scrolled past hero, instantly reset scroll to top so hero card is visible
    if (window.scrollY > 40) {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }

    lenis?.stop();
    document.body.classList.add('menu-open');
    toggleBtn.classList.add('is-active');
    if (toggleText) toggleText.textContent = 'Close';
    overlay.setAttribute('aria-hidden', 'false');

    // Stagger navigation items in
    gsap.fromTo(
      menuLinks,
      { opacity: 0, x: -30 },
      {
        opacity: 1,
        x: 0,
        duration: 0.6,
        stagger: 0.07,
        ease: 'power3.out',
        delay: 0.15,
      }
    );
  };

  const closeMenu = (callback) => {
    isOpen = false;
    document.body.classList.remove('menu-open');
    toggleBtn.classList.remove('is-active');
    if (toggleText) toggleText.textContent = 'Menu';
    overlay.setAttribute('aria-hidden', 'true');

    gsap.to(menuLinks, {
      opacity: 0,
      x: -15,
      duration: 0.25,
      ease: 'power2.in',
    });

    setTimeout(() => {
      lenis?.start();
      ScrollTrigger.refresh();
      if (typeof callback === 'function') callback();
    }, 750);
  };

  const toggleMenu = () => {
    if (isOpen) {
      closeMenu();
    } else {
      openMenu();
    }
  };

  toggleBtn.addEventListener('click', toggleMenu);

  // Clicking the scaled hero card closes the menu
  if (pageWrapperOverlay) {
    pageWrapperOverlay.addEventListener('click', () => {
      if (isOpen) closeMenu();
    });
  }

  // Close menu & smoothly navigate to anchor when link is clicked
  menuLinks.forEach((link) => {
    link.addEventListener('click', (e) => {
      const href = link.getAttribute('href');
      if (href && href.startsWith('#')) {
        e.preventDefault();
        closeMenu(() => {
          const target = document.querySelector(href);
          if (target) {
            if (lenis) {
              lenis.scrollTo(target, { duration: 1.2, offset: -20 });
            } else {
              target.scrollIntoView({ behavior: 'smooth' });
            }
          }
        });
      } else {
        if (isOpen) closeMenu();
      }
    });
  });

  // ESC key closes menu
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isOpen) {
      closeMenu();
    }
  });
};

// ==========================================================================
// 9. Reusable Sinuous Parametric Wave Background Canvas System
// Reuses the Hero's mathematical wave patterns across Skills and Footer
// Equipped with IntersectionObserver for zero off-screen GPU consumption
// ==========================================================================
const initSectionWaveCanvas = (canvasId, options = {}) => {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let width = 0;
  let height = 0;
  let time = 0;
  let isVisible = false;

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = canvas.offsetWidth || canvas.parentElement?.offsetWidth || window.innerWidth;
    height = canvas.offsetHeight || canvas.parentElement?.offsetHeight || 600;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.scale(dpr, dpr);
  };

  window.addEventListener('resize', resize);
  resize();

  const render = () => {
    if (!isVisible) return;
    time += 0.007;
    ctx.clearRect(0, 0, width, height);

    const numLines = options.numLines || 32;
    const baseOffset = options.baseYOffset !== undefined ? options.baseYOffset : 0.5;

    for (let i = 0; i < numLines; i++) {
      const p = i / numLines;
      ctx.beginPath();
      const steps = 50;

      for (let s = 0; s <= steps; s++) {
        const t = s / steps;
        const x = t * width * 1.15 - width * 0.07;
        const wave1 = Math.sin(t * 3.4 + time + p * 2.2) * (45 + p * 35);
        const wave2 = Math.cos(t * 1.9 - time * 0.75 + p * 1.6) * 30;
        const baseY = height * baseOffset + (p - 0.5) * (height * 0.55);
        const y = baseY + wave1 + wave2;

        if (s === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }

      const alpha = 0.025 + Math.sin(p * Math.PI) * 0.18;
      ctx.strokeStyle = `rgba(136, 220, 224, ${alpha})`;
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    requestAnimationFrame(render);
  };

  const observer = new IntersectionObserver(
    ([entry]) => {
      const wasVisible = isVisible;
      isVisible = entry.isIntersecting;
      if (isVisible && !wasVisible) {
        requestAnimationFrame(render);
      }
    },
    { threshold: 0.05 }
  );

  observer.observe(canvas);
};

// ==========================================================================
// Skill names are visible even on devices without an installed speech voice.
const initKeyboard3d = () => {
  const grid = document.getElementById('keyboardGrid');
  const screen = document.getElementById('keyboardScreenText');
  const status = document.getElementById('speechStatus');
  if (!grid || !screen || !status) return;

  const voice = grid.querySelector('[data-id="voice"]');
  const synth = window.speechSynthesis;
  let enabled = Boolean(synth && window.SpeechSynthesisUtterance);
  let current;
  let audio;
  let selected = 'Pick a key';

  function clickSound() {
    if (!enabled) return;
    try {
      const Context = window.AudioContext || window.webkitAudioContext;
      if (!Context) return;
      audio ??= new Context();
      const click = audio.createOscillator();
      const gain = audio.createGain();
      const t = audio.currentTime;
      click.type = 'triangle';
      click.frequency.setValueAtTime(410, t);
      click.frequency.exponentialRampToValueAtTime(95, t + .04);
      gain.gain.setValueAtTime(.08, t);
      gain.gain.exponentialRampToValueAtTime(.001, t + .04);
      click.connect(gain).connect(audio.destination);
      click.start(t);
      click.stop(t + .04);
    } catch { /* Speech can still work without Web Audio. */ }
  }

  function stopSpeech() {
    if (!current) return;
    current = null;
    synth.cancel();
  }

  function speak(text) {
    if (!enabled) return;
    stopSpeech();
    try {
      const phrase = new SpeechSynthesisUtterance(text);
      phrase.lang = 'en-US';
      phrase.rate = .93;
      phrase.onend = () => { if (current === phrase) current = null; };
      phrase.onerror = () => {
        if (current !== phrase) return;
        current = null;
        status.textContent = 'Speech unavailable. Check your device\u2019s English voice settings.';
      };
      current = phrase;
      status.textContent = '';
      synth.speak(phrase);
    } catch {
      current = null;
      status.textContent = 'Speech is unavailable on this device.';
    }
  }

  if (!enabled) {
    voice.disabled = true;
    voice.setAttribute('aria-pressed', 'false');
    status.textContent = 'Speech is unavailable in this browser.';
  }
  voice.addEventListener('click', () => {
    enabled = !enabled;
    voice.setAttribute('aria-pressed', String(enabled));
    status.textContent = enabled ? 'Pronunciation on' : 'Pronunciation off';
    if (!enabled) stopSpeech();
    else clickSound();
  });
  window.addEventListener('pagehide', stopSpeech);
  grid.querySelectorAll('[data-say]').forEach(key => {
    const { label, say, id } = key.dataset;
    const preview = () => { screen.textContent = label; };
    const restore = () => { screen.textContent = selected; };
    key.addEventListener('focus', preview);
    key.addEventListener('blur', restore);
    key.addEventListener('pointerenter', event => {
      preview();
      if (event.pointerType === 'mouse' && audio) clickSound();
    });
    key.addEventListener('pointerleave', restore);
    key.addEventListener('click', () => {
      selected = label;
      preview();
      grid.querySelector('.is-selected')?.classList.remove('is-selected');
      key.classList.add('is-selected');
      clickSound();
      speak(say);
      if (id === 'enter') {
        document.getElementById('seo-geo')?.scrollIntoView({
          behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
          block: 'start',
        });
      }
    });
  });
};

const initSkillsScrollAnimation = () => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  initSectionWaveCanvas('skillsWavesCanvas', { numLines: 36, baseYOffset: .45 });
  gsap.from('.skills-section__header, .keyboard-stage', {
    y: 24, opacity: 0, stagger: .09, duration: .65, ease: 'power3.out',
    clearProps: 'transform,opacity',
    scrollTrigger: { trigger: '#skills', start: 'top 90%', once: true },
  });
};

// 12. Section Unique Animations: Footer Section (#footer)
// Animation: Alternating Slide-Ins & Ambient Purple Glow Expansion
// ==========================================================================
const initFooterSectionAnimation = (lenis) => {
  const footer = document.getElementById('footer');
  if (!footer) return;

  // Initialize matching horizon wave canvas
  initSectionWaveCanvas('footerWavesCanvas', { numLines: 28, baseYOffset: 0.65 });

  // 1. Left Brand Block Slide-In from Left
  const brandBlock = footer.querySelector('.footer__brand-block');
  if (brandBlock) {
    gsap.fromTo(
      brandBlock,
      { x: -50, opacity: 0 },
      {
        x: 0,
        opacity: 1,
        duration: 1.0,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: footer,
          start: 'top 85%',
          toggleActions: 'play none none reverse',
        },
      }
    );
  }

  // 2. Right Nav Columns Slide-In from Right
  const navCols = footer.querySelectorAll('.footer__col');
  if (navCols.length > 0) {
    gsap.fromTo(
      navCols,
      { x: 50, opacity: 0 },
      {
        x: 0,
        opacity: 1,
        duration: 1.0,
        stagger: 0.15,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: footer,
          start: 'top 85%',
          toggleActions: 'play none none reverse',
        },
      }
    );
  }

  // 3. Bottom Copyright Bar Fade-Up
  const bottomBar = footer.querySelector('.footer__bottom');
  if (bottomBar) {
    gsap.fromTo(
      bottomBar,
      { y: 25, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.8,
        delay: 0.2,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: footer,
          start: 'top 85%',
          toggleActions: 'play none none reverse',
        },
      }
    );
  }

  // 4. Ambient Purple Glow Scale & Bloom Expansion
  const glow = footer.querySelector('.footer__glow');
  if (glow) {
    gsap.fromTo(
      glow,
      { scale: 0.7, opacity: 0 },
      {
        scale: 1,
        opacity: 1,
        duration: 1.4,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: footer,
          start: 'top 90%',
          toggleActions: 'play none none reverse',
        },
      }
    );
  }

  // 5. Back to Top Magnetic Link with Lenis Smooth Scroll
  const backToTopBtn = document.getElementById('backToTop');
  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', (e) => {
      e.preventDefault();
      if (lenis) {
        lenis.scrollTo(0, { duration: 1.5 });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });
  }
};

// ==========================================================================
// Bootstrap Architecture on DOM Ready
// ==========================================================================
const init = () => {
  const lenis = initSmoothScroll();
  initMagneticCursor();
  initMorphingMenu(lenis);
  initKeyboard3d();
  initSkillsScrollAnimation();
  initExperienceShowcase();
  initSeoGeoProcess(lenis);
  initFooterSectionAnimation(lenis);
  initPageIntro();
  initSpotifyWidget();

  // The browser can follow the fragment before the keyboard and cards mount.
  // Use the settled DOM position, then sync Lenis to the actual scroll offset.
  const sectionId = location.hash.slice(1);
  if (["experience", "skills", "giveaway"].includes(sectionId)) {
    document.fonts.ready.then(() => requestAnimationFrame(() => {
      if (location.hash.slice(1) !== sectionId) return;
      document.getElementById(sectionId)?.scrollIntoView({ behavior: "instant", block: "start" });
      lenis.resize();
    }));
  }
};

init();
