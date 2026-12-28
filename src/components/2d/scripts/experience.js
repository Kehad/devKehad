// ==========================================================================
// 3D Experience Showcase Interactive Engine
// Dark Image Theme & Pure 3D Human Eyeball Sphere (No Background Added)
// Features 3D Sclera Volume, Vascular Network, Fibrous Iris,
// Dynamic Pupil Light Reflex, Wet Cornea Speculars & Organic Blinking
// ==========================================================================

export const experiences = [
  {
    id: "quidrop",
    themeClass: "theme-quidrop",
    role: "Mobile Application Developer",
    company: "QUIDROP",
    duration: "Jan 2025 - Dec 2025",
    description: [
      "Collaborated with backend developers to integrate APIs for dynamic data management.",
      "Developed the Quidrop interface, ensuring a seamless user experience.",
      "Implemented responsive design to ensure optimal performance across all devices.",
      "Worked closely with UI/UX designers to translate designs into functional, user-friendly interfaces.",
      "Optimized website performance, enhancing load times and interactivity.",
      "Ensured cross-browser compatibility for a consistent user experience."
    ],
    skills: [
      { name: "React Native", color: "61DAFB" },
      { name: "TypeScript", color: "3178C6" },
      { name: "Next.js", color: "ffffff" },
      { name: "Node.js", color: "339933" },
      { name: "Tailwind", color: "06B6D4" }
    ]
  },
  {
    id: "lokatalent",
    themeClass: "theme-lokatalent",
    role: "Junior Frontend Developer (Contract)",
    company: "LOKATALENT",
    duration: "Aug 2024 - Jan 2025",
    description: [
      "Built the dashboard for both the user and the service provider.",
      "Collaborated with the backend developer to integrate the API.",
      "Worked with UX/UI designers to implement visually appealing and user-friendly interfaces.",
      "Ensured the website was mobile responsive.",
      "Integrated third-party APIs seamlessly into existing systems, expanding feature sets and capabilities."
    ],
    skills: [
      { name: "React", color: "61DAFB" },
      { name: "Next.js", color: "ffffff" },
      { name: "TypeScript", color: "3178C6" },
      { name: "Tailwind", color: "06B6D4" }
    ]
  },
  {
    id: "cr8iviti",
    themeClass: "theme-cr8iviti",
    role: "Web Developer Intern",
    company: "CR8IVITI",
    duration: "July 2023 - Aug 2024",
    description: [
      "Created custom websites by harnessing HTML, CSS and JavaScript skills.",
      "Collaborated with web designers to match visual design intent.",
      "Designed web pages to enhance branding and navigation."
    ],
    skills: [
      { name: "HTML5", color: "E34F26" },
      { name: "CSS3", color: "1572B6" },
      { name: "JavaScript", color: "F7DF1E" },
      { name: "React", color: "61DAFB" }
    ]
  }
];

// ==========================================================================
// Photorealistic 3D Human Eyeball Sphere (No Background Image / Box Added)
// ==========================================================================
function setupRealisticHumanEye(canvas) {
  if (!canvas) return null;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  let width = 170;
  let height = 170;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    width = rect.width || 170;
    height = rect.height || 170;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.scale(dpr, dpr);
  };
  resize();
  window.addEventListener('resize', resize);

  // Pre-generate static biological vascular network (capillaries around the eyeball globe)
  const vessels = [];
  const rng = (seed) => {
    let s = seed;
    return () => {
      s = (s * 9301 + 49297) % 233280;
      return s / 233280;
    };
  };
  const random = rng(88);

  for (let i = 0; i < 28; i++) {
    const angle = random() * Math.PI * 2;
    const startDist = 0.55 + random() * 0.38; // Emerging from outer edges
    const segments = [];
    let curDist = startDist;
    let curAngle = angle;
    const steps = 3 + Math.floor(random() * 4);

    for (let s = 0; s < steps; s++) {
      curDist -= (0.07 + random() * 0.08); // Crawling towards iris
      curAngle += (random() - 0.5) * 0.15;
      segments.push({ dist: curDist, angle: curAngle });
    }

    vessels.push({
      startAngle: angle,
      startDist,
      segments,
      width: 0.5 + random() * 0.7,
      alpha: 0.22 + random() * 0.38,
    });
  }

  // Pre-generate iris radial fibers (220 fine trabecular fibers)
  const irisFibers = [];
  for (let i = 0; i < 220; i++) {
    const angle = (i / 220) * Math.PI * 2 + (random() - 0.5) * 0.02;
    const lengthFactor = 0.55 + random() * 0.45;
    const width = 0.5 + random() * 1.1;
    const type = random();
    let color;
    if (type < 0.38) {
      color = `rgba(180, 215, 255, ${0.12 + random() * 0.22})`; // Light cyan/cerulean fiber
    } else if (type < 0.72) {
      color = `rgba(215, 175, 105, ${0.14 + random() * 0.28})`; // Amber/golden collarette fiber
    } else {
      color = `rgba(40, 75, 140, ${0.2 + random() * 0.3})`; // Deep navy fiber
    }
    irisFibers.push({ angle, lengthFactor, width, color });
  }

  // Eye State & Kinematics
  let targetGazeX = 0;
  let targetGazeY = 0;
  let currentGazeX = 0;
  let currentGazeY = 0;
  let pupilDilation = 1.0;
  let targetPupilDilation = 1.0;

  // Blinking State (0 = fully open, 1 = fully closed)
  let blinkProgress = 0;
  let isBlinking = false;
  let blinkStartTime = 0;
  let isDoubleBlink = false;

  const triggerBlink = () => {
    if (isBlinking) return;
    isBlinking = true;
    blinkStartTime = performance.now();
    isDoubleBlink = Math.random() < 0.25;
  };

  // Natural human blink timer (2.8s to 5.2s interval)
  let nextBlinkTimeout = null;
  const scheduleNextBlink = () => {
    const interval = 2800 + Math.random() * 2600;
    nextBlinkTimeout = setTimeout(() => {
      triggerBlink();
      scheduleNextBlink();
    }, interval);
  };
  scheduleNextBlink();

  // Micro-saccades (fine natural eye tremors/darts)
  let saccadeX = 0;
  let saccadeY = 0;
  let saccadeTimer;
  const triggerSaccade = () => {
    saccadeX = (Math.random() - 0.5) * 3.5;
    saccadeY = (Math.random() - 0.5) * 2.5;
    saccadeTimer = setTimeout(triggerSaccade, 1600 + Math.random() * 2200);
  };
  triggerSaccade();

  // Mouse cursor tracking
  const handleMouseMove = (e) => {
    const rect = canvas.getBoundingClientRect();
    const eyeCenterX = rect.left + rect.width / 2;
    const eyeCenterY = rect.top + rect.height / 2;

    const deltaX = e.clientX - eyeCenterX;
    const deltaY = e.clientY - eyeCenterY;
    const dist = Math.hypot(deltaX, deltaY);

    // Natural physical ocular boundary clamp on eyeball sphere surface
    const maxRadius = 18;
    const clampedDist = Math.min(dist * 0.045, maxRadius);
    const angle = Math.atan2(deltaY, deltaX);

    targetGazeX = Math.cos(angle) * clampedDist;
    targetGazeY = Math.sin(angle) * clampedDist;

    // Pupillary light reflex: constrict slightly when cursor is close
    targetPupilDilation = Math.max(0.78, Math.min(1.2, 0.82 + (dist / 1000) * 0.35));
  };
  window.addEventListener('mousemove', handleMouseMove, { passive: true });

  // Main Render Routine
  let frame;
  function render(now) {
    // 1. Update Blinking Physics
    if (isBlinking) {
      const elapsed = now - blinkStartTime;
      const totalBlinkDuration = isDoubleBlink ? 310 : 200;

      if (elapsed < totalBlinkDuration) {
        if (!isDoubleBlink) {
          // Standard single blink
          if (elapsed < 65) {
            blinkProgress = Math.min(1, elapsed / 65);
          } else if (elapsed < 85) {
            blinkProgress = 1;
          } else {
            const openT = (elapsed - 85) / 115;
            blinkProgress = Math.max(0, 1 - Math.sin((openT * Math.PI) / 2));
          }
        } else {
          // Natural human double-blink
          if (elapsed < 60) {
            blinkProgress = elapsed / 60;
          } else if (elapsed < 110) {
            blinkProgress = 1 - (elapsed - 60) / 100;
          } else if (elapsed < 165) {
            blinkProgress = 0.5 + ((elapsed - 110) / 55) * 0.5;
          } else if (elapsed < 190) {
            blinkProgress = 1;
          } else {
            const openT = (elapsed - 190) / 120;
            blinkProgress = Math.max(0, 1 - Math.sin((openT * Math.PI) / 2));
          }
        }
      } else {
        blinkProgress = 0;
        isBlinking = false;
      }
    }

    // 2. Gaze Lerp Smoothing
    currentGazeX += (targetGazeX + saccadeX - currentGazeX) * 0.12;
    currentGazeY += (targetGazeY + saccadeY - currentGazeY) * 0.12;
    pupilDilation += (targetPupilDilation - pupilDilation) * 0.08;

    // Zero background box/image: transparent canvas clear
    ctx.clearRect(0, 0, width, height);

    const cx = width / 2;
    const cy = height / 2;
    const eyeR = Math.min(width, height) * 0.45; // Perfectly spherical eyeball radius

    // =======================================================================
    // 3. Spherical Clip: Everything is strictly confined to the Eyeball Sphere
    // =======================================================================
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, eyeR, 0, Math.PI * 2);
    ctx.clip();

    // 3D Spherical Sclera Shading (White of Eye)
    const scleraGrad = ctx.createRadialGradient(
      cx - eyeR * 0.35 + currentGazeX * 0.3,
      cy - eyeR * 0.35 + currentGazeY * 0.3,
      eyeR * 0.1,
      cx,
      cy,
      eyeR
    );
    scleraGrad.addColorStop(0, '#ffffff');
    scleraGrad.addColorStop(0.38, '#f7f8fb');
    scleraGrad.addColorStop(0.72, '#e0e2ed');
    scleraGrad.addColorStop(0.92, '#b8bcc9');
    scleraGrad.addColorStop(1, '#8e92a2'); // Spherical ambient limb darkening
    ctx.fillStyle = scleraGrad;
    ctx.fill();

    // Pinkish/vascular hue around perimeter of the eyeball globe
    const limbRim = ctx.createRadialGradient(cx, cy, eyeR * 0.72, cx, cy, eyeR);
    limbRim.addColorStop(0, 'rgba(235, 90, 90, 0)');
    limbRim.addColorStop(0.7, 'rgba(235, 90, 90, 0.16)');
    limbRim.addColorStop(1, 'rgba(180, 50, 50, 0.35)');
    ctx.fillStyle = limbRim;
    ctx.fill();

    // Draw realistic branching blood vessels (capillaries winding across the eyeball)
    vessels.forEach((v) => {
      ctx.beginPath();
      const sX = cx + Math.cos(v.startAngle) * (eyeR * v.startDist);
      const sY = cy + Math.sin(v.startAngle) * (eyeR * v.startDist);
      ctx.moveTo(sX, sY);

      v.segments.forEach((seg) => {
        const segX = cx + Math.cos(seg.angle) * (eyeR * seg.dist);
        const segY = cy + Math.sin(seg.angle) * (eyeR * seg.dist);
        ctx.lineTo(segX, segY);
      });

      ctx.strokeStyle = `rgba(185, 38, 48, ${v.alpha})`;
      ctx.lineWidth = v.width;
      ctx.stroke();
    });

    // =======================================================================
    // 4. Iris & Pupil Assembly (Tracking Gaze along Spherical Surface)
    // =======================================================================
    const irisX = cx + currentGazeX;
    const irisY = cy + currentGazeY;
    const irisR = eyeR * 0.44; // Realistic proportion of human iris to globe

    // Limbal Ring (dark outer feathered ring blending into sclera)
    const limbalGrad = ctx.createRadialGradient(irisX, irisY, irisR * 0.85, irisX, irisY, irisR * 1.08);
    limbalGrad.addColorStop(0, 'rgba(15, 23, 42, 0)');
    limbalGrad.addColorStop(0.65, 'rgba(10, 16, 32, 0.85)');
    limbalGrad.addColorStop(1, 'rgba(10, 16, 32, 0)');
    ctx.fillStyle = limbalGrad;
    ctx.beginPath();
    ctx.arc(irisX, irisY, irisR * 1.08, 0, Math.PI * 2);
    ctx.fill();

    // Iris Base Color Gradient (Oceanic Blue with Amber Collarette)
    const irisGrad = ctx.createRadialGradient(irisX, irisY, 4, irisX, irisY, irisR);
    irisGrad.addColorStop(0, '#111827');
    irisGrad.addColorStop(0.24, '#1e293b');
    irisGrad.addColorStop(0.36, '#d97706'); // Warm honey/amber collarette
    irisGrad.addColorStop(0.52, '#0284c7'); // Electric sapphire
    irisGrad.addColorStop(0.82, '#0369a1'); // Deep cerulean
    irisGrad.addColorStop(0.96, '#082f49'); // Limbal dark border
    irisGrad.addColorStop(1, '#0c1a2e');

    ctx.beginPath();
    ctx.arc(irisX, irisY, irisR, 0, Math.PI * 2);
    ctx.fillStyle = irisGrad;
    ctx.fill();

    // Draw individual radial trabecular iris fibers
    irisFibers.forEach((fiber) => {
      const cosA = Math.cos(fiber.angle);
      const sinA = Math.sin(fiber.angle);
      const startR = 10;
      const endR = 10 + (irisR - 10) * fiber.lengthFactor;

      ctx.beginPath();
      ctx.moveTo(irisX + cosA * startR, irisY + sinA * startR);
      ctx.lineTo(irisX + cosA * endR, irisY + sinA * endR);
      ctx.strokeStyle = fiber.color;
      ctx.lineWidth = fiber.width;
      ctx.stroke();
    });

    // Iris Collarette Wavy Ring
    ctx.beginPath();
    for (let a = 0; a <= Math.PI * 2; a += 0.15) {
      const cr = 13.5 + Math.sin(a * 8) * 1.5;
      const px = irisX + Math.cos(a) * cr;
      const py = irisY + Math.sin(a) * cr;
      if (a === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.strokeStyle = 'rgba(245, 185, 95, 0.35)';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Pupil (Pitch Black with dynamic contraction)
    const pupilR = (irisR * 0.36) * pupilDilation;
    ctx.beginPath();
    ctx.arc(irisX, irisY, pupilR, 0, Math.PI * 2);
    ctx.fillStyle = '#030406';
    ctx.fill();

    // Pupil soft inner gradient
    const pupilInner = ctx.createRadialGradient(irisX, irisY, pupilR * 0.7, irisX, irisY, pupilR);
    pupilInner.addColorStop(0, '#000000');
    pupilInner.addColorStop(1, '#080a12');
    ctx.fillStyle = pupilInner;
    ctx.fill();

    // =======================================================================
    // 5. Wet Cornea Specular Reflections (Glossy Highlights on Curved Dome)
    // =======================================================================
    // Primary Highlight: Curved softbox/window reflection
    const glintX = irisX - irisR * 0.28;
    const glintY = irisY - irisR * 0.28;
    ctx.save();
    ctx.translate(glintX, glintY);
    ctx.rotate(-0.25);

    ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
    ctx.shadowColor = 'rgba(255, 255, 255, 0.8)';
    ctx.shadowBlur = 4;
    ctx.beginPath();
    ctx.roundRect(-4.5, -4.5, 9, 8, 2);
    ctx.fill();

    // Window pane subtle cross-bar
    ctx.strokeStyle = 'rgba(60, 90, 140, 0.55)';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(0, -4.5);
    ctx.lineTo(0, 3.5);
    ctx.moveTo(-4.5, -0.5);
    ctx.lineTo(4.5, -0.5);
    ctx.stroke();
    ctx.restore();

    // Secondary Pinpoint Highlight (Ambient light source)
    ctx.beginPath();
    ctx.arc(irisX + irisR * 0.26, irisY + irisR * 0.22, 2.2, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
    ctx.shadowColor = 'rgba(255, 255, 255, 0.6)';
    ctx.shadowBlur = 2;
    ctx.fill();

    // Spherical Wet Cornea Glaze across the eyeball
    const corneaGlaze = ctx.createLinearGradient(cx - eyeR, cy - eyeR, cx + eyeR, cy + eyeR);
    corneaGlaze.addColorStop(0, 'rgba(255, 255, 255, 0.35)');
    corneaGlaze.addColorStop(0.35, 'rgba(255, 255, 255, 0.08)');
    corneaGlaze.addColorStop(0.65, 'transparent');
    ctx.fillStyle = corneaGlaze;
    ctx.beginPath();
    ctx.arc(cx, cy, eyeR, 0, Math.PI * 2);
    ctx.fill();

    // =======================================================================
    // 6. Natural Human Eyelids Blinking (Confined Directly to the Eyeball Globe)
    // =======================================================================
    if (blinkProgress > 0.02) {
      // Upper Eyelid descending down over the eyeball
      const upperLidH = eyeR * 2 * 0.55 * blinkProgress;
      ctx.beginPath();
      ctx.moveTo(cx - eyeR, cy - eyeR);
      ctx.lineTo(cx + eyeR, cy - eyeR);
      ctx.lineTo(cx + eyeR, cy - eyeR + upperLidH);
      ctx.quadraticCurveTo(cx, cy - eyeR + upperLidH + 8, cx - eyeR, cy - eyeR + upperLidH);
      ctx.closePath();

      const upperLidGrad = ctx.createLinearGradient(0, cy - eyeR, 0, cy - eyeR + upperLidH);
      upperLidGrad.addColorStop(0, '#f2ded5');
      upperLidGrad.addColorStop(0.7, '#e2c6ba');
      upperLidGrad.addColorStop(1, '#caa697');
      ctx.fillStyle = upperLidGrad;
      ctx.fill();

      // Upper lash line along eyelid margin
      ctx.strokeStyle = '#2b1b17';
      ctx.lineWidth = 1.8;
      ctx.stroke();

      // Lower Eyelid meeting the upper eyelid
      const lowerLidH = eyeR * 2 * 0.45 * blinkProgress;
      ctx.beginPath();
      ctx.moveTo(cx - eyeR, cy + eyeR);
      ctx.lineTo(cx + eyeR, cy + eyeR);
      ctx.lineTo(cx + eyeR, cy + eyeR - lowerLidH);
      ctx.quadraticCurveTo(cx, cy + eyeR - lowerLidH - 6, cx - eyeR, cy + eyeR - lowerLidH);
      ctx.closePath();

      const lowerLidGrad = ctx.createLinearGradient(0, cy + eyeR, 0, cy + eyeR - lowerLidH);
      lowerLidGrad.addColorStop(0, '#f2ded5');
      lowerLidGrad.addColorStop(0.7, '#e2c6ba');
      lowerLidGrad.addColorStop(1, '#caa697');
      ctx.fillStyle = lowerLidGrad;
      ctx.fill();

      ctx.strokeStyle = '#2b1b17';
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }

    ctx.restore(); // End Spherical Clip

    // Outer spherical eyeball shadow / rim highlight for 3D realism
    ctx.beginPath();
    ctx.arc(cx, cy, eyeR, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.45)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    frame = requestAnimationFrame(render);
  }

  frame = requestAnimationFrame(render);

  return {
    triggerBlink,
    destroy: () => {
      cancelAnimationFrame(frame);
      clearTimeout(saccadeTimer);
      if (nextBlinkTimeout) clearTimeout(nextBlinkTimeout);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('resize', resize);
    },
  };
}

// ==========================================================================
// 3D Orbit Carousel Setup & Experience Lifecycle
// ==========================================================================
export const initExperienceShowcase = () => {
  const carousel = document.getElementById('experienceCarousel');
  const viewport = document.getElementById('experienceViewport');
  const indexIndicator = document.getElementById('experienceIndexIndicator');
  const dotsContainer = document.getElementById('experienceDotsContainer');
  const humanEyeCanvas = document.getElementById('humanEyeCanvas');

  if (!carousel || !viewport) return;

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let eyeController;
  const observer = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting && !eyeController) {
      eyeController = setupRealisticHumanEye(humanEyeCanvas);
    } else if (!entry.isIntersecting) {
      eyeController?.destroy();
      eyeController = null;
    }
  });

  // Clear any existing cards if re-initialized
  carousel.innerHTML = '';
  if (dotsContainer) dotsContainer.innerHTML = '';

  experiences.forEach((exp, i) => {
    const card = document.createElement('article');
    card.className = `card ${exp.themeClass}`;
    card.dataset.index = i;

    card.innerHTML = `
      <div class="card-preview"><strong>${exp.company}</strong>${exp.role}</div>
      <div class="card-content">
        <!-- Card Header -->
        <div>
          <div class="card-header">
            <div class="company-tag">
              <span class="company-indicator"></span>
              <span class="company-name">${exp.company}</span>
            </div>
            <span class="duration">${exp.duration}</span>
          </div>
          <h3 class="role-title">${exp.role}</h3>
        </div>

        <!-- Description Bullet Points -->
        <ul class="desc-scroll-list">
          ${exp.description
            .map(
              (item) => `
            <li>
              <span class="bullet">•</span>
              <span>${item}</span>
            </li>
          `
            )
            .join('')}
        </ul>

        <!-- Skill Badges -->
        <div class="skills-badges">
          ${exp.skills
            .map(
              (skill) => `
            <span class="skill-badge">
              #${skill.name}
            </span>
          `
            )
            .join('')}
        </div>
      </div>
    `;

    carousel.appendChild(card);

    // Create Navigation Dot
    if (dotsContainer) {
      const dot = document.createElement('button');
      dot.setAttribute('aria-label', `Go to ${exp.company}`);
      dot.addEventListener('click', () => rotateToIndex(i));
      dotsContainer.appendChild(dot);
    }
  });

  const cards = Array.from(carousel.children);
  const dots = Array.from(dotsContainer.children);
  const section = viewport.closest('section');
  if (humanEyeCanvas) observer.observe(section);
  const count = cards.length;
  let index = -1;

  function rotateToIndex(next) {
    const previous = index;
    index = (next + count) % count;
    if (index === previous) return;
    if (previous >= 0 && !reduced.matches) eyeController?.triggerBlink();
    cards.forEach((card, i) => {
      const active = i === index;
      card.dataset.position = active ? 'center' : i === (index + 1) % count ? 'right' : 'left';
      card.setAttribute('aria-hidden', String(!active));
      dots[i].setAttribute('aria-current', String(active));
    });
    indexIndicator.textContent = String(index + 1).padStart(2, '0') + ' / ' + String(count).padStart(2, '0');
    indexIndicator.setAttribute('aria-label', experiences[index].company + ', ' + indexIndicator.textContent);
  }
  rotateToIndex(0);
  document.getElementById('previousRole').onclick = () => rotateToIndex(index - 1);
  document.getElementById('nextRole').onclick = () => rotateToIndex(index + 1);
  section.addEventListener('keydown', e => {
    if (e.altKey || e.metaKey || e.ctrlKey) return;
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    rotateToIndex(index + (e.key === 'ArrowRight' ? 1 : -1));
    if (dotsContainer.contains(e.target)) dots[index].focus({ preventScroll: true });
  });

  // A vertical gesture remains a page scroll. Commit a swipe only on release,
  // so a synthetic click after a drag cannot immediately rotate back.
  let drag = null;
  viewport.addEventListener('pointerdown', e => {
    if (!e.isPrimary || e.button !== 0) return;
    const card = e.target.closest('.card');
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, card };
    viewport.setPointerCapture(e.pointerId);
  });
  viewport.addEventListener('pointerup', e => {
    if (e.pointerId !== drag?.id) return;
    const dx = e.clientX - drag.x;
    const dy = e.clientY - drag.y;
    if (Math.abs(dx) > Math.max(32, Math.abs(dy) * 1.25)) {
      rotateToIndex(index + (dx < 0 ? 1 : -1));
    } else if (drag.card && Math.hypot(dx, dy) < 8) {
      rotateToIndex(Number(drag.card.dataset.index));
    }
    drag = null;
  });
  viewport.addEventListener('lostpointercapture', () => { drag = null; });

  // Let Lenis handle vertical scrolling into and out of the section, including
  // the ends of the list and any screen too short to show the current role.
  let lastStep = -Infinity;
  let distance = 0;
  let lastWheel = -Infinity;
  viewport.addEventListener('wheel', e => {
    if (e.ctrlKey || e.metaKey) return;
    const horizontal = Math.abs(e.deltaX) > Math.abs(e.deltaY);
    const delta = horizontal ? e.deltaX : e.deltaY;
    const bounds = viewport.getBoundingClientRect();
    if (!delta || (!horizontal && (bounds.top < 0 || bounds.bottom > innerHeight ||
        index === 0 && delta < 0 || index === count - 1 && delta > 0))) return;
    e.preventDefault();
    e.stopPropagation();
    const now = performance.now();
    if (now - lastWheel > 180 || distance * delta < 0) distance = 0;
    lastWheel = now;
    if (now - lastStep < 400) return;
    distance += delta * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? innerHeight : 1);
    if (Math.abs(distance) >= 32) {
      rotateToIndex(index + Math.sign(distance));
      lastStep = now;
      distance = 0;
    }
  }, { passive: false });
};
