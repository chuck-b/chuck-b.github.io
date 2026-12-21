// Layer picker for the exploded building drawing.
(function () {
  'use strict';

  var LAYERS = [
    { id: 'model', n: '05', name: 'Model', current: true,
      thread: 'Build: models that get building physics right',
      now: 'General-purpose AI models have seen little building physics. Energy balances, psychrometrics and equipment limits can grade an answer automatically, so simulation can train models, not only test them, and show where each model and rule of thumb can be trusted.',
      past: 'Building, fluid and equipment simulators joined into one differentiable stack at PassiveLogic. Large synthetic, physics-based building datasets and ML surrogates at Cambio. Thermal models learned from smart-thermostat data.' },
    { id: 'plant', n: '04', name: 'Plant & systems', current: true,
      thread: 'Operate: certifiable control of interconnected systems',
      now: 'Central plants, campus and district energy and thermal storage are coupled systems, yet each site is still configured by hand. The aim is control that reads a site’s automation data, sets itself up, and keeps equipment and comfort limits as guarantees.',
      past: 'Gradient-based control optimization with differentiable physics at PassiveLogic. Detecting sensor, actuator and programming-logic faults in multi-zone VAV systems at NRC.' },
    { id: 'people', n: '03', name: 'People', current: false,
      thread: 'Occupants in the loop',
      now: 'Every layer is judged, in the end, by the people inside. Occupants run through all three projects, from what a model has to predict to whether an operator will trust a controller.',
      past: 'Connected-thermostat research at ecobee and in my PhD: occupancy prediction, schedule overrides, thermal models and data-driven control. Helped found the Donate Your Data dataset; occupant-centric controls with IEA EBC Annex 79.' },
    { id: 'envelope', n: '02', name: 'Envelope', current: true,
      thread: 'Invest: retrofit decisions on incomplete information',
      now: 'Owners choose envelope upgrades, heat pumps and storage while knowing little about the building. The aim is to fill those gaps with honest uncertainty and show which missing fact, such as electrical service size, would most change the decision.',
      past: 'Electrification and retrofit recommendations across commercial portfolios at Cambio. Predictive shading control during my MASc at Carleton.' },
    { id: 'meters', n: '01', name: 'Meters & data', current: true,
      thread: 'Invest: checked against measured outcomes',
      now: 'After a retrofit, estimate what it actually saved from partial monitoring, and feed that back into the next decision.',
      past: 'Savings evaluation for partner portfolios at NRC, including whether simple baseline models predict retrofit savings as well as complex ones. Ensemble Kalman filter model training.' }
  ];

  var OVERVIEW = {
    label: 'LAYER 00 · WHOLE BUILDING', status: 'OVERVIEW', current: false,
    thread: 'Five layers, one system',
    now: 'Pick a layer to see what I have worked on there and where the research is heading. Solid lines are past work; dashed lines are current work.',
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

  function swatch(current) {
    var svg = document.createElementNS(SVGNS, 'svg');
    svg.setAttribute('width', '44'); svg.setAttribute('height', '6'); svg.setAttribute('aria-hidden', 'true');
    var line = document.createElementNS(SVGNS, 'line');
    line.setAttribute('x1', '0'); line.setAttribute('y1', '3'); line.setAttribute('x2', '44'); line.setAttribute('y2', '3');
    line.setAttribute('stroke', current ? '#2C62A8' : '#1B1D22');
    line.setAttribute('stroke-width', '1.5');
    if (current) line.setAttribute('stroke-dasharray', '4 3');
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
    b.appendChild(swatch(L.current));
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
      d.tag.textContent = cur.current ? 'CURRENT · ACTIVE' : 'PAST WORK';
      d.tag.classList.toggle('current', cur.current);
      d.thread.textContent = cur.thread;
      d.now.textContent = cur.now;
      d.past.textContent = cur.past;
    } else {
      d.label.textContent = OVERVIEW.label;
      d.tag.textContent = OVERVIEW.status;
      d.tag.classList.remove('current');
      d.thread.textContent = OVERVIEW.thread;
      d.now.textContent = OVERVIEW.now;
      d.past.textContent = OVERVIEW.past;
    }
  }

  setPicked(picked);

  // ---- City mock-up: isometric boxes around the main building ----------
  (function buildCity() {
    var back = document.getElementById('city-back'), front = document.getElementById('city-front');
    if (!back || !front) return;
    var CX = 335, CY = 297;              // centre of the main building's footprint
    var U = [0.866, 0.5], V = [0.866, -0.5], S = 330; // iso axes, grid spacing
    function pt(u, v) { return [CX + (u * U[0] + v * V[0]), CY + (u * U[1] + v * V[1])]; }
    function poly(svg, pts, cls) {
      var p = document.createElementNS(SVGNS, 'polygon');
      p.setAttribute('points', pts.map(function (q) { return q[0].toFixed(1) + ',' + q[1].toFixed(1); }).join(' '));
      p.setAttribute('class', cls); svg.appendChild(p);
    }
    function line(svg, a, b, cls) {
      var l = document.createElementNS(SVGNS, 'line');
      l.setAttribute('x1', a[0].toFixed(1)); l.setAttribute('y1', a[1].toFixed(1));
      l.setAttribute('x2', b[0].toFixed(1)); l.setAttribute('y2', b[1].toFixed(1));
      l.setAttribute('class', cls); svg.appendChild(l);
    }
    // Fixed "random" sizes so the city is the same on every visit.
    var seed = 7; function rnd() { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }
    var sites = [];
    for (var u = -2; u <= 2; u++) for (var v = -2; v <= 2; v++) {
      var ring = Math.abs(u) + Math.abs(v);
      if (ring > 3) continue;
      sites.push({ u: u, v: v, ring: ring, w: 110 + rnd() * 90, d: 80 + rnd() * 70, h: 35 + rnd() * 110, main: !u && !v });
    }
    // Data network: dashed lines between grid neighbours, under every building.
    sites.forEach(function (s) {
      [[1, 0], [0, 1]].forEach(function (k) {
        var n = sites.filter(function (o) { return o.u === s.u + k[0] && o.v === s.v + k[1]; })[0];
        if (n) line(back, pt(s.u * S, s.v * S), pt(n.u * S, n.v * S), 'net');
      });
    });
    var hub = document.createElementNS(SVGNS, 'circle');
    sites.forEach(function (s) {
      var c = pt(s.u * S, s.v * S), k = hub.cloneNode(false);
      k.setAttribute('cx', c[0].toFixed(1)); k.setAttribute('cy', c[1].toFixed(1)); k.setAttribute('r', '6');
      k.setAttribute('class', s.main ? 'hub main' : 'hub'); back.appendChild(k);
    });
    // Back to front: smaller (u - v) is further from the viewer.
    sites.sort(function (a, b) { return (a.u - a.v) - (b.u - b.v) || (a.u + a.v) - (b.u + b.v); });
    sites.forEach(function (s) {
      if (s.main) return;
      var host = (s.u - s.v) > 0 ? front : back;
      var svg = document.createElementNS(SVGNS, 'g');
      svg.setAttribute('opacity', s.ring > 2 ? '.45' : s.ring > 1 ? '.75' : '1');
      host.appendChild(svg);
      var cu = s.u * S, cv = s.v * S, hw = s.w / 2, hd = s.d / 2, h = s.h;
      var g0 = pt(cu - hw, cv - hd), g1 = pt(cu + hw, cv - hd), g2 = pt(cu + hw, cv + hd), g3 = pt(cu - hw, cv + hd);
      var up = function (q) { return [q[0], q[1] - h]; };
      // Visible faces: front-left (g0-g1) and front-right (g1-g2), then the roof.
      poly(svg, [g0, g1, up(g1), up(g0)], 'f sl');
      poly(svg, [g1, g2, up(g2), up(g1)], 'f sr');
      poly(svg, [up(g0), up(g1), up(g2), up(g3)], 'f tp');
      for (var y = 22; y < h - 10; y += 26) line(svg, [g0[0] + 6, g0[1] - y + 3], [g1[0] - 6, g1[1] - y - 3], 'win');
    });
  })();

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
    // q: 0..1 over the whole range. First third zooms from the city into the
    // building; the rest is the assembled -> designed -> spread explode.
    var q = Math.max(0, Math.min(1, (start - center) / (vh * 0.6)));
    var z = Math.min(1, q * 3);
    var p = Math.max(floor, Math.max(0, (q - 1 / 3) * 1.5));
    if (floor) z = 1;
    var ez = 1 - Math.pow(1 - z, 2);
    stage.style.setProperty('--z', (0.34 + 0.66 * ez).toFixed(3));
    stage.style.setProperty('--co', (1 - z).toFixed(3));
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
