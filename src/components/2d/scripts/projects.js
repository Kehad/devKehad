import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { creerReleve } from './releve.js';
import { seoGeoSteps } from '../data/seoGeoSteps.js';
const renderSeoGeoSteps = (pf) => {
  if (!pf) return;

  const total = seoGeoSteps.length;
  pf.style.setProperty('--n', String(total));

  // 1. Dynamic Digits loop
  const digitsEl = pf.querySelector('[data-pf-digits]');
  if (digitsEl) {
    digitsEl.innerHTML = seoGeoSteps
      .map((_, i) => `<span>${String(i + 1).padStart(2, '0')}</span>`)
      .join('');
  }

  // 2. Dynamic Total counter
  const totalEl = pf.querySelector('[data-pf-total]');
  if (totalEl) {
    totalEl.textContent = `/ ${String(total).padStart(2, '0')}`;
  }

  // 3. Dynamic Steps loop
  const stepsContainer = pf.querySelector('.pf__steps');
  if (stepsContainer) {
    stepsContainer.innerHTML = seoGeoSteps
      .map(
        (step, idx) => `
        <li class="pf__step ${idx === 0 ? 'is-active' : ''}" data-pf-step="${idx}">
          <figure class="pf__fig ${idx === 0 ? 'is-on' : ''}" data-pf-fig="" style="--i:${idx}">
            <img
              src="${step.image}"
              alt="${step.alt}"
              loading="lazy"
              decoding="async"
            />
          </figure>
          <div class="pf__info">
            <p class="pf__n">Project ${step.stepNum}</p>
            <h3 class="pf__title">${step.title || step.name}</h3>
            <p class="pf__text">${step.text || step.description}</p>
            <p class="pf__tags">
              ${(Array.isArray(step.tags) ? step.tags : [step.Tag]).filter(Boolean).map((tag) => `<span>${tag}</span>`).join('')}
            </p>
            ${step.website ? `<div class="pf__cta"><a href="${step.website}" target="_blank" rel="noopener noreferrer" class="pf__link-btn" data-cursor="Demo">Live Demo ↗</a></div>` : ''}
            <div class="pf__controller">
              ${seoGeoSteps
                .map(
                  (_, btnIdx) => `
                <button class="ctrl-pill ${btnIdx === idx ? 'is-active' : ''}" data-jump="${btnIdx}">
                  ${String(btnIdx + 1).padStart(2, '0')}
                </button>
              `
                )
                .join('')}
            </div>
          </div>
        </li>
      `
      )
      .join('');
  }
};
// ==========================================================================
// 8. Junca Studio Exact SEO & GEO Process Section Architecture (.pf)
// Pinned Sticky Track, WebGL 2 Particle Wave Canvas, Upward Curtain Chamfer
// ==========================================================================
export const initSeoGeoProcess = (lenis) => {
  const pf = document.querySelector('[data-pf]');
  if (!pf) return;

  // Render steps dynamically from JavaScript data via loop
  renderSeoGeoSteps(pf);

  const track = pf.querySelector('[data-pf-track]');
  const steps = [...pf.querySelectorAll('[data-pf-step]')];
  const figs = [...pf.querySelectorAll('[data-pf-fig]')];
  const digits = pf.querySelector('[data-pf-digits]');
  const bgCanvas = pf.querySelector('[data-pf-bg]');
  const totalSteps = steps.length;
  if (!track || totalSteps === 0) return;

  let currentStep = 0;
  let releve = null;

  // Initialize WebGL 2 Particle Terrain Wave Canvas
  const desktop = matchMedia('(min-width: 1024px)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const reveal = new IntersectionObserver(entries => {
    for (const {target, isIntersecting} of entries) {
      if (!isIntersecting) continue;
      target.classList.add('in-view');
      reveal.unobserve(target);
    }
  }, {threshold: .12});
  steps.forEach(step => reveal.observe(step));
  if (bgCanvas && desktop.matches && !reduced.matches) {
    try {
      releve = creerReleve(bgCanvas, {
        ink: [22, 141, 151],
        red: [239, 80, 39],
        seed: Number(pf.dataset.seed) || 3.1,
        reduce: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
        vague: true,
        souris: true,
      });
      releve?.setStep(0, totalSteps);
    } catch (e) {
      console.warn('WebGL 2 Releve canvas initialization skipped:', e);
    }
  }

  // Update text holes so particles don't collide with readability
  const updateHoles = () => {
    if (!releve || !bgCanvas) return;
    const canvasRect = bgCanvas.getBoundingClientRect();
    const activeInfo = steps[currentStep]?.querySelector('.pf__info');
    const numEl = pf.querySelector('.pf__num');
    const targets = [numEl, activeInfo].filter(Boolean);

    releve.setHoles(
      targets.map((el) => {
        const r = el.getBoundingClientRect();
        return {
          left: r.left - canvasRect.left,
          top: r.top - canvasRect.top,
          right: r.right - canvasRect.left,
          bottom: r.bottom - canvasRect.top,
        };
      })
    );
  };

  // Step Switcher Function
  const goToStep = (targetIdx) => {
    if (targetIdx === currentStep) return;
    pf.dataset.direction = targetIdx > currentStep ? 'next' : 'prev';
    currentStep = targetIdx;

    // Toggle step classes (.is-active and .is-before)
    steps.forEach((step, idx) => {
      step.classList.toggle('is-active', idx === currentStep);
      step.classList.toggle('is-before', idx < currentStep);
    });

    // Toggle central card figures (.is-on) with upward curtain clip-path unveil
    figs.forEach((fig, idx) => {
      fig.classList.toggle('is-on', idx <= currentStep);
    });

    // Translate step roller digits
    digits?.style.setProperty('--a', String(currentStep));

    // Update interactive controller pills
    pf.querySelectorAll('.ctrl-pill').forEach((pill) => {
      const j = parseInt(pill.getAttribute('data-jump'), 10);
      pill.classList.toggle('is-active', j === currentStep);
    });

    // Update WebGL terrain elevation & scan wave
    releve?.setStep(currentStep, totalSteps);
    updateHoles();
  };

  // Pointer movement disturbance on the terrain
  pf.addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerType !== 'mouse' || !releve || !bgCanvas) return;
      const rect = bgCanvas.getBoundingClientRect();
      releve.setMouse(e.clientX - rect.left, e.clientY - rect.top);
    },
    { passive: true }
  );

  pf.addEventListener('pointerleave', () => {
    releve?.setMouse(null);
  }, { passive: true });

  // Step jumping on pill clicks
  pf.querySelectorAll('.ctrl-pill').forEach((pill) => {
    pill.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const jumpIdx = parseInt(pill.getAttribute('data-jump'), 10);
      if (isNaN(jumpIdx)) return;

      if (!desktop.matches) {
        steps[jumpIdx].scrollIntoView({behavior: reduced.matches ? 'instant' : 'smooth', block: 'center'});
        return;
      }
      const trackRect = track.getBoundingClientRect();
      const trackTop = window.scrollY + trackRect.top;
      const stepScrollDistance = (trackRect.height - window.innerHeight) / totalSteps;
      const targetScroll = trackTop + (jumpIdx + .5) * stepScrollDistance;

      if (reduced.matches) {
        if (lenis) lenis.scrollTo(targetScroll, { immediate: true });
        else window.scrollTo({ top: targetScroll, behavior: 'instant' });
      } else if (lenis) {
        lenis.scrollTo(targetScroll, { duration: 1.2 });
      } else {
        window.scrollTo({ top: targetScroll, behavior: 'smooth' });
      }
    });
  });

  // Scroll Synchronization via GSAP ScrollTrigger
  ScrollTrigger.create({
    trigger: track,
    start: 'top top',
    end: 'bottom bottom',
    scrub: 0.1,
    onUpdate: (self) => {
      const p = self.progress;
      const step = Math.min(totalSteps - 1, Math.max(0, Math.floor(p * totalSteps)));
      goToStep(step);
    },
  });

  // IntersectionObserver to save GPU cycles when section is offscreen
  const observer = new IntersectionObserver(
    ([entry]) => {
      if (entry.isIntersecting) {
        releve?.start();
        updateHoles();
      } else {
        releve?.stop();
      }
    },
    { threshold: 0.05 }
  );

  observer.observe(track);
  window.addEventListener('resize', () => updateHoles());
};
