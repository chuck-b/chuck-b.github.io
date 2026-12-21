// Layer picker for the exploded building drawing.
(function () {
  'use strict';

  var LAYERS = [
    { id: 'model', n: '05', name: 'Model', proposed: true,
      thread: 'Build: models that get building physics right',
      now: 'General-purpose AI models have seen little building physics. Energy balances, psychrometrics and equipment limits can grade an answer automatically, so simulation can train models, not only test them, and show where each model and rule of thumb can be trusted.',
      past: 'Building, fluid and equipment simulators joined into one differentiable stack at PassiveLogic. Large synthetic, physics-based building datasets and ML surrogates at Cambio. Thermal models learned from smart-thermostat data.' },
    { id: 'plant', n: '04', name: 'Plant & systems', proposed: true,
      thread: 'Operate: certifiable control of interconnected systems',
      now: 'Central plants, campus and district energy and thermal storage are coupled systems, yet each site is still configured by hand. The aim is control that reads a site’s automation data, sets itself up, and keeps equipment and comfort limits as guarantees.',
      past: 'Gradient-based control optimization with differentiable physics at PassiveLogic. Detecting sensor, actuator and programming-logic faults in multi-zone VAV systems at NRC.' },
    { id: 'people', n: '03', name: 'People', proposed: false,
      thread: 'Occupants in the loop',
      now: 'Every layer is judged, in the end, by the people inside. Occupants run through all three projects, from what a model has to predict to whether an operator will trust a controller.',
      past: 'Connected-thermostat research at ecobee and in my PhD: occupancy prediction, schedule overrides, thermal models and data-driven control. Helped found the Donate Your Data dataset; occupant-centric controls with IEA EBC Annex 79.' },
    { id: 'envelope', n: '02', name: 'Envelope', proposed: true,
      thread: 'Invest: retrofit decisions on incomplete information',
      now: 'Owners choose envelope upgrades, heat pumps and storage while knowing little about the building. The aim is to fill those gaps with honest uncertainty and show which missing fact, such as electrical service size, would most change the decision.',
      past: 'Electrification and retrofit recommendations across commercial portfolios at Cambio. Predictive shading control during my MASc at Carleton.' },
    { id: 'meters', n: '01', name: 'Meters & data', proposed: true,
      thread: 'Invest: checked against measured outcomes',
      now: 'After a retrofit, estimate what it actually saved from partial monitoring, and feed that back into the next decision.',
      past: 'Savings evaluation for partner portfolios at NRC, including whether simple baseline models predict retrofit savings as well as complex ones. Ensemble Kalman filter model training.' }
  ];

  var OVERVIEW = {
    label: 'LAYER 00 · WHOLE BUILDING', status: 'OVERVIEW', proposed: false,
    thread: 'Five layers, one system',
    now: 'Pick a layer to see what I have worked on there and where the research is heading. Solid lines are past work; dashed lines are proposed.',
    past: 'Twenty-three peer-reviewed papers across controls, occupants, fault detection, savings evaluation and thermal modelling, 2013–2025, alongside a decade of industry work.'
  };

  var SVGNS = 'http://www.w3.org/2000/svg';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var list = document.getElementById('layer-list');
  var stage = document.getElementById('stage');
  if (!list || !stage) return;

  var el = function (id) { return document.getElementById(id); };
  var d = { label: el('d-label'), tag: el('d-tag'), thread: el('d-thread'), now: el('d-now'), past: el('d-past') };
  var svgs = {};
  stage.querySelectorAll('svg.lyr').forEach(function (s) { svgs[s.getAttribute('data-layer')] = s; });

  var buttons = {};
  var picked = null;
  var floor = 0; // once a layer is picked, keep the drawing at least as open as designed

  function swatch(proposed) {
    var svg = document.createElementNS(SVGNS, 'svg');
    svg.setAttribute('width', '44'); svg.setAttribute('height', '6'); svg.setAttribute('aria-hidden', 'true');
    var line = document.createElementNS(SVGNS, 'line');
    line.setAttribute('x1', '0'); line.setAttribute('y1', '3'); line.setAttribute('x2', '44'); line.setAttribute('y2', '3');
    line.setAttribute('stroke', proposed ? '#2C62A8' : '#1B1D22');
    line.setAttribute('stroke-width', '1.5');
    if (proposed) line.setAttribute('stroke-dasharray', '4 3');
    svg.appendChild(line);
    return svg;
  }

  function span(cls, text) {
    var s = document.createElement('span');
    s.className = cls; s.textContent = text;
    return s;
  }

  LAYERS.forEach(function (L) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'lbtn';
    b.setAttribute('aria-pressed', 'false');
    b.appendChild(span('lnum', L.n));
    var t = span('ltext', '');
    t.appendChild(span('lname', L.name));
    t.appendChild(span('lthread', L.thread));
    b.appendChild(t);
    b.appendChild(swatch(L.proposed));
    b.addEventListener('click', function () {
      setPicked(picked === L.id ? null : L.id);
      floor = 0.5;
      if (!reduce.matches) updateExplode();
    });
    buttons[L.id] = b;
    list.appendChild(b);
  });

  function setPicked(id) {
    picked = id;
    LAYERS.forEach(function (L) {
      var on = picked === L.id;
      var svg = svgs[L.id];
      if (svg) {
        svg.classList.toggle('on', on);
        svg.classList.toggle('off', !!picked && !on);
      }
      buttons[L.id].classList.toggle('sel', on);
      buttons[L.id].setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    var cur = null;
    for (var i = 0; i < LAYERS.length; i++) if (LAYERS[i].id === picked) cur = LAYERS[i];
    if (cur) {
      d.label.textContent = 'LAYER ' + cur.n + ' · ' + cur.name.toUpperCase();
      d.tag.textContent = cur.proposed ? 'PROPOSED · ONGOING' : 'PAST WORK';
      d.tag.classList.toggle('proposed', cur.proposed);
      d.thread.textContent = cur.thread;
      d.now.textContent = cur.now;
      d.past.textContent = cur.past;
    } else {
      d.label.textContent = OVERVIEW.label;
      d.tag.textContent = OVERVIEW.status;
      d.tag.classList.remove('proposed');
      d.thread.textContent = OVERVIEW.thread;
      d.now.textContent = OVERVIEW.now;
      d.past.textContent = OVERVIEW.past;
    }
  }

  setPicked(picked);

  // ---- Motion: ambient flows and scroll-linked explode -------------------
  var motionReady = false;

  function addFlows() {
    if (motionReady) return;
    motionReady = true;
    stage.classList.add('motion');
    // Air moving inside the plant ducts.
    stage.querySelectorAll('.l4 .duct').forEach(function (duct, i) {
      var air = duct.cloneNode(false);
      air.setAttribute('class', 'airflow');
      air.style.animationDelay = (-i * 0.8) + 's';
      duct.parentNode.insertBefore(air, duct.nextSibling);
    });
    // Signals travelling along the model graph's edges, drawn under the nodes.
    var firstNode = stage.querySelector('.l5 .node');
    stage.querySelectorAll('.l5 line.thin').forEach(function (edge, i) {
      var sig = edge.cloneNode(false);
      sig.setAttribute('class', 'sig');
      sig.style.animationDuration = (2.2 + (i % 3) * 0.5) + 's';
      sig.style.animationDelay = (-i * 0.7) + 's';
      firstNode.parentNode.insertBefore(sig, firstNode);
    });
    // Small idle sway for each occupant (body line + head circle).
    stage.querySelectorAll('.l3 line.fig').forEach(function (body, i) {
      var head = body.nextElementSibling;
      var g = document.createElementNS(SVGNS, 'g');
      g.setAttribute('class', 'occ');
      g.style.animationDelay = (-i * 0.9) + 's';
      body.parentNode.insertBefore(g, body);
      g.appendChild(body);
      if (head && head.classList.contains('head')) g.appendChild(head);
    });
  }

  var ticking = false;
  function updateExplode() {
    ticking = false;
    var r = stage.getBoundingClientRect();
    var vh = window.innerHeight || document.documentElement.clientHeight;
    var center = r.top + r.height / 2;
    // Start where the drawing sits when the page opens (or mid-screen if it is
    // further down, as on phones) and finish once it has moved ~35% of the screen.
    var start = Math.min(vh * 0.55, center + window.pageYOffset);
    var p = Math.max(floor, Math.min(1, (start - center) / (vh * 0.4)));
    stage.style.setProperty('--a', Math.max(0, 1 - 2 * p).toFixed(3));
    stage.style.setProperty('--b', Math.max(0, 2 * p - 1).toFixed(3));
  }
  function onScroll() {
    if (!ticking) { ticking = true; window.requestAnimationFrame(updateExplode); }
  }

  function applyMotionPref() {
    if (reduce.matches) {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      stage.style.setProperty('--a', '0');
      stage.style.setProperty('--b', '0');
    } else {
      addFlows();
      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('resize', onScroll);
      updateExplode();
    }
  }
  applyMotionPref();
  if (reduce.addEventListener) reduce.addEventListener('change', applyMotionPref);
})();
