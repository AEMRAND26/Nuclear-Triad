/* The Nuclear Triad: animated explainer
 * Plain JavaScript with no dependencies. Drives the SVG scene, tabs, info panel and auto tour.
 */
(() => {
  'use strict';

  // ---------------------------------------------------------------------------
  // Content
  // ---------------------------------------------------------------------------
  const LEGS = {
    overview: {
      kicker: 'Overview',
      title: 'What is a nuclear triad?',
      summary:
        'A nuclear triad spreads a country’s strategic nuclear forces across three kinds of delivery system: land-based intercontinental ballistic missiles, submarine-launched ballistic missiles and long-range bombers. The logic is that no single attack, technical flaw or countermeasure could disable all three at once.',
      points: [
        { h: 'Survivability', p: 'An adversary cannot destroy every leg in a disarming first strike, which helps keep a retaliatory capability credible.' },
        { h: 'Redundancy', p: 'If one leg suffers a technical or reliability problem, the other two still provide a deterrent.' },
        { h: 'Flexibility', p: 'Each leg trades speed, stealth and control differently, which gives leaders more than one option.' }
      ],
      note:
        'States generally credited with a triad include the United States, Russia, China and India. The United Kingdom relies on submarines alone, and France on submarines and aircraft.'
    },
    land: {
      kicker: 'Leg 1 · Land',
      title: 'Intercontinental ballistic missiles',
      summary:
        'ICBMs sit in hardened underground silos or, in some countries, on road-mobile or rail launchers. They are kept at high readiness and linked by robust, hardwired command networks.',
      strengths: [
        'Most responsive leg, with high day-to-day readiness',
        'Reliable, hardened communications with national command',
        'Relatively low operating cost per weapon over time',
        'Large numbers of silos complicate any attack plan'
      ],
      tradeoffs: [
        'Fixed silo locations are known to adversaries',
        'Critics argue they create "use them or lose them" pressure in a crisis',
        'Cannot be recalled once launched'
      ],
      examples: ['US Minuteman III', 'US LGM-35A Sentinel (planned successor)', 'Russia RS-24 Yars', 'China DF-41'],
      note: 'Silos are spread across wide areas so that one strike cannot neutralise many launchers at once.'
    },
    sea: {
      kicker: 'Leg 2 · Sea',
      title: 'Ballistic missile submarines',
      summary:
        'Nuclear-powered ballistic missile submarines (SSBNs) make long, quiet patrols in the open ocean. Because they are very hard to find, they are widely seen as the most survivable leg and the backbone of assured retaliation.',
      strengths: [
        'Most survivable leg, since boats on patrol are extremely difficult to locate',
        'Assures a second-strike capability',
        'Each boat carries a large share of the deployed force'
      ],
      tradeoffs: [
        'Communicating with a submerged boat is slow and limited',
        'Very expensive to build, crew and maintain',
        'Only a portion of the fleet is on patrol at any time'
      ],
      examples: ['US Ohio class', 'US Columbia class (successor)', 'UK Vanguard class', 'France Triomphant class', 'Russia Borei class'],
      note: 'The United Kingdom relies on this leg alone for its nuclear deterrent.'
    },
    air: {
      kicker: 'Leg 3 · Air',
      title: 'Strategic bombers',
      summary:
        'Long-range bombers can carry gravity bombs or air-launched cruise missiles. They are the slowest leg, but the most flexible and visible.',
      strengths: [
        'The only leg that can be recalled or redirected after launch',
        'Visible deployments can send deliberate signals in a crisis',
        'Can be dual-capable and fly conventional missions too'
      ],
      tradeoffs: [
        'Hours to target rather than minutes',
        'Vulnerable on the ground unless dispersed or kept on alert',
        'Must penetrate modern air defences'
      ],
      examples: ['US B-52H Stratofortress', 'US B-2 Spirit', 'US B-21 Raider', 'Russia Tu-95MS', 'Russia Tu-160', 'China H-6N'],
      note: 'Bombers can be generated and dispersed to bases as a show of resolve, then stood down again.'
    }
  };

  const ORDER = ['overview', 'land', 'sea', 'air'];
  const NS = 'http://www.w3.org/2000/svg';
  const $ = (id) => document.getElementById(id);

  // ---------------------------------------------------------------------------
  // Elements and state
  // ---------------------------------------------------------------------------
  const svg = $('scene');
  const panel = $('panel');
  const tabs = Array.from(document.querySelectorAll('[role="tab"]'));
  const legEls = Array.from(svg.querySelectorAll('.leg'));
  const tourBtn = $('btn-tour');
  const pauseBtn = $('btn-pause');

  const bomber = $('bomber');
  const contrail = $('contrail');
  const sub = $('sub');
  const subBody = $('sub-body');
  const sonarG = $('sonar');
  const radar = $('radar');
  const waves = $('waves');
  const links = { land: $('link-land'), sea: $('link-sea'), air: $('link-air') };
  const pulses = { land: $('pulse-land'), sea: $('pulse-sea'), air: $('pulse-air') };

  const CMD = { x: 430, y: 296 };
  const SILO = { x: 170, y: 314 };
  const RADAR_C = { x: 430, y: 296 };

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let active = 'overview';
  let paused = reduceMotion;
  let tourTimer = null;
  let t = 0;
  let last = performance.now();
  let lastPing = -10;
  const trail = [];
  const rings = [];

  // ---------------------------------------------------------------------------
  // Static scene setup
  // ---------------------------------------------------------------------------
  // Stars from a seeded PRNG, so the sky looks the same on every load
  (function makeStars() {
    let seed = 7;
    const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
    const g = $('stars');
    for (let i = 0; i < 110; i++) {
      const c = document.createElementNS(NS, 'circle');
      c.setAttribute('cx', (rand() * 1200).toFixed(1));
      c.setAttribute('cy', (rand() * 300).toFixed(1));
      c.setAttribute('r', (rand() * 1.1 + 0.3).toFixed(2));
      c.setAttribute('class', 'star');
      c.style.opacity = (0.35 + rand() * 0.65).toFixed(2);
      c.style.animationDelay = (rand() * 4.5).toFixed(2) + 's';
      g.appendChild(c);
    }
  })();

  // Wave line: one period every 40 units, drawn extra wide so it can scroll
  (function makeWaves() {
    let d = 'M560,380';
    for (let x = 560; x < 1260; x += 40) d += ' q10,-4 20,0 t20,0';
    waves.setAttribute('d', d);
  })();

  // Rating dots in the comparison table
  document.querySelectorAll('td[data-r]').forEach((td) => {
    const r = Number(td.dataset.r);
    const labels = ['', 'Low', 'Medium', 'High'];
    const dots = [1, 2, 3].map((i) => `<i class="${i <= r ? 'on' : ''}"></i>`).join('');
    td.innerHTML = `<span class="dots" aria-hidden="true">${dots}</span> <span class="sr">${labels[r]}</span>` +
      (td.dataset.note ? `<small>${td.dataset.note}</small>` : '');
  });

  // ---------------------------------------------------------------------------
  // Geometry helpers
  // ---------------------------------------------------------------------------
  const f = (n) => n.toFixed(1);

  function bomberPos(time) {
    const a = time * 0.18;
    const x = 600 + 380 * Math.cos(a);
    const y = 150 + 60 * Math.sin(a);
    const dx = -380 * Math.sin(a);
    const dy = 60 * Math.cos(a);
    const dir = dx >= 0 ? 1 : -1;
    const pitch = Math.max(-18, Math.min(18, (Math.atan2(dy, Math.abs(dx)) * 180) / Math.PI));
    return { x, y, dir, pitch, scale: 0.78 + 0.22 * Math.sin(a) };
  }

  function subPos(time) {
    const a = time * 0.12;
    return {
      x: 930 + 150 * Math.sin(a),
      y: 505 + 5 * Math.sin(time * 0.6),
      dir: Math.cos(a) >= 0 ? 1 : -1
    };
  }

  function ctrl(a, b, lift) {
    return { x: (a.x + b.x) / 2, y: Math.min(a.y, b.y) - lift };
  }

  function qPath(a, c, b) {
    return `M${f(a.x)},${f(a.y)} Q${f(c.x)},${f(c.y)} ${f(b.x)},${f(b.y)}`;
  }

  function qPoint(a, c, b, u) {
    const m = 1 - u;
    return {
      x: m * m * a.x + 2 * m * u * c.x + u * u * b.x,
      y: m * m * a.y + 2 * m * u * c.y + u * u * b.y
    };
  }

  // ---------------------------------------------------------------------------
  // Animation
  // ---------------------------------------------------------------------------
  function render(time) {
    // Bomber on a racetrack orbit, in side profile with the nose facing +x. It flips to face its direction of travel.
    const b = bomberPos(time);
    const sc = b.scale.toFixed(3);
    bomber.setAttribute(
      'transform',
      `translate(${f(b.x)},${f(b.y)}) rotate(${f(b.pitch * b.dir)}) scale(${b.dir < 0 ? '-' : ''}${sc},${sc})`
    );
    if (!paused) {
      trail.push(`${f(b.x)},${f(b.y)}`);
      if (trail.length > 70) trail.shift();
    }
    contrail.setAttribute('points', trail.join(' '));

    // Submarine patrol
    const s = subPos(time);
    sub.setAttribute('transform', `translate(${f(s.x)},${f(s.y)})`);
    subBody.setAttribute('transform', `scale(${s.dir},1)`);

    // Sonar rings
    if (!paused && time - lastPing > 2.8) {
      lastPing = time;
      const c = document.createElementNS(NS, 'circle');
      sonarG.appendChild(c);
      rings.push({ el: c, x: s.x + 80 * s.dir, y: s.y, born: time });
    }
    for (let i = rings.length - 1; i >= 0; i--) {
      const r = rings[i];
      const age = time - r.born;
      if (age > 2.6 || age < 0) {
        r.el.remove();
        rings.splice(i, 1);
        continue;
      }
      r.el.setAttribute('cx', f(r.x));
      r.el.setAttribute('cy', f(r.y));
      r.el.setAttribute('r', f(8 + age * 42));
      r.el.setAttribute('opacity', Math.max(0, 0.8 - age / 2.6 * 0.8).toFixed(2));
    }

    // Radar sweep at command
    radar.setAttribute('transform', `rotate(${f((time * 70) % 360)} ${RADAR_C.x} ${RADAR_C.y})`);

    // Waves scroll
    waves.setAttribute('transform', `translate(${f(-((time * 14) % 40))},0)`);

    // Command links and pulses travelling outward
    const targets = {
      land: SILO,
      sea: { x: s.x, y: s.y - 38 },
      air: { x: b.x, y: b.y }
    };
    const lifts = { land: 40, sea: 30, air: 30 };
    const offsets = { land: 0, sea: 0.33, air: 0.66 };
    for (const k of ['land', 'sea', 'air']) {
      const a = CMD;
      const e = targets[k];
      const c = ctrl(a, e, lifts[k]);
      links[k].setAttribute('d', qPath(a, c, e));
      const u = (time * 0.4 + offsets[k]) % 1;
      const p = qPoint(a, c, e, u);
      pulses[k].setAttribute('cx', f(p.x));
      pulses[k].setAttribute('cy', f(p.y));
      links[k].style.strokeDashoffset = f(-time * 18);
    }
  }

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!paused) t += dt;
    render(t);
    requestAnimationFrame(frame);
  }

  // ---------------------------------------------------------------------------
  // Panel
  // ---------------------------------------------------------------------------
  function list(title, items, cls) {
    return `<h3>${title}</h3><ul class="list ${cls}">${items.map((i) => `<li>${i}</li>`).join('')}</ul>`;
  }

  function renderPanel(leg) {
    const d = LEGS[leg];
    let html = `<p class="kicker">${d.kicker}</p><h2>${d.title}</h2><p class="summary">${d.summary}</p>`;
    if (d.points) {
      html += `<div class="points">${d.points
        .map((p) => `<div class="point"><h4>${p.h}</h4><p>${p.p}</p></div>`)
        .join('')}</div>`;
    }
    if (d.strengths) html += list('Strengths', d.strengths, 'plus');
    if (d.tradeoffs) html += list('Trade-offs', d.tradeoffs, 'minus');
    if (d.examples) html += `<h3>Examples</h3><ul class="chips">${d.examples.map((x) => `<li>${x}</li>`).join('')}</ul>`;
    if (d.note) html += `<p class="note">${d.note}</p>`;

    panel.dataset.leg = leg;
    panel.innerHTML = html;
    panel.classList.remove('enter');
    void panel.offsetWidth; // restart the entry animation
    panel.classList.add('enter');
  }

  // ---------------------------------------------------------------------------
  // Selection, tour and controls
  // ---------------------------------------------------------------------------
  function select(leg, opts = {}) {
    if (!LEGS[leg]) return;
    active = leg;
    svg.dataset.active = leg;

    legEls.forEach((g) => g.classList.toggle('is-active', g.dataset.leg === leg));
    for (const k of Object.keys(links)) {
      const on = leg === 'overview' || leg === k;
      links[k].classList.toggle('is-active', on);
      pulses[k].classList.toggle('is-active', on);
    }
    tabs.forEach((tb) => {
      const on = tb.dataset.leg === leg;
      tb.setAttribute('aria-selected', String(on));
      tb.tabIndex = on ? 0 : -1;
      if (on && opts.focusTab) tb.focus();
    });
    panel.setAttribute('aria-labelledby', `tab-${leg}`);
    renderPanel(leg);

    if (!opts.fromTour) stopTour();
  }

  function step(dir) {
    const i = ORDER.indexOf(active);
    select(ORDER[(i + dir + ORDER.length) % ORDER.length], { focusTab: document.activeElement?.getAttribute('role') === 'tab' });
  }

  function startTour() {
    stopTour();
    tourBtn.setAttribute('aria-pressed', 'true');
    tourBtn.textContent = '■ Stop tour';
    tourTimer = setInterval(() => {
      const i = ORDER.indexOf(active);
      select(ORDER[(i + 1) % ORDER.length], { fromTour: true });
    }, 6500);
  }

  function stopTour() {
    if (tourTimer) clearInterval(tourTimer);
    tourTimer = null;
    tourBtn.setAttribute('aria-pressed', 'false');
    tourBtn.textContent = '▶ Auto tour';
  }

  function setPaused(p) {
    paused = p;
    pauseBtn.setAttribute('aria-pressed', String(p));
    pauseBtn.textContent = p ? '▶ Resume motion' : '❚❚ Pause motion';
  }

  // Events
  tabs.forEach((tb) => tb.addEventListener('click', () => select(tb.dataset.leg)));

  svg.addEventListener('click', (e) => {
    const g = e.target.closest('.hit');
    if (g) select(g.dataset.leg);
  });
  svg.addEventListener('keydown', (e) => {
    const g = e.target.closest('.hit');
    if (g && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      select(g.dataset.leg);
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
    if (e.key >= '1' && e.key <= '4') select(ORDER[Number(e.key) - 1]);
    else if (e.key === 'ArrowRight') step(1);
    else if (e.key === 'ArrowLeft') step(-1);
  });

  tourBtn.addEventListener('click', () => (tourTimer ? stopTour() : startTour()));
  pauseBtn.addEventListener('click', () => setPaused(!paused));

  // ---------------------------------------------------------------------------
  // Init
  // ---------------------------------------------------------------------------
  setPaused(paused);
  select('overview');
  render(t);
  requestAnimationFrame(frame);
})();
