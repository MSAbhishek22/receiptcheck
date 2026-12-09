/* ReceiptCheck 3D claim-survival scene (Three.js).
   Meaningful, data-bound: each extracted claim is a node whose colour is its
   verdict and whose height is its key-term match score; each node is linked
   to the source sentence it matched. Updates on every check/sample. */
(function () {
  'use strict';
  var canvas = document.getElementById('scene');
  var caption = document.getElementById('scene-caption');
  if (!canvas) return;
  if (typeof THREE === 'undefined') {
    if (caption) caption.textContent = '3D scene could not load (Three.js CDN unreachable). The checker below works without it.';
    return;
  }

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

  var scene = new THREE.Scene();
  var camera = new THREE.PerspectiveCamera(45, 2, 0.1, 100);
  camera.position.set(0, 4.6, 9.5);
  camera.lookAt(0, 0.9, 0);

  scene.fog = new THREE.Fog(0x171410, 11, 22);
  scene.add(new THREE.AmbientLight(0xf3ecdc, 0.45));
  var sun = new THREE.DirectionalLight(0xffe6bd, 1.0);
  sun.position.set(4, 8, 6);
  scene.add(sun);
  var rim = new THREE.DirectionalLight(0x9fb4d8, 0.55);
  rim.position.set(-6, 3, -6);
  scene.add(rim);

  var ground = new THREE.GridHelper(11, 11, 0x6b5f49, 0x38312a);
  ground.position.y = 0;
  scene.add(ground);

  var COLOURS = { Supported: 0x2fae62, Distorted: 0xe09a1f, 'Not found': 0xe0453a };
  var group = new THREE.Group();
  scene.add(group);
  var claimNodes = [];

  function labelSprite(text, bg) {
    var c = document.createElement('canvas');
    c.width = 128; c.height = 64;
    var g = c.getContext('2d');
    g.fillStyle = bg;
    g.beginPath();
    if (g.roundRect) g.roundRect(14, 8, 100, 48, 14); else g.rect(14, 8, 100, 48);
    g.fill();
    g.fillStyle = '#fff';
    g.font = 'bold 28px ui-monospace, Menlo, monospace';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(text, 64, 34);
    var tex = new THREE.CanvasTexture(c);
    var sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false }));
    sp.scale.set(0.85, 0.42, 1);
    return sp;
  }

  function clearGroup() {
    while (group.children.length) {
      var o = group.children.pop();
      group.remove(o);
      if (o.geometry) o.geometry.dispose();
      if (o.material) {
        if (o.material.map) o.material.map.dispose();
        o.material.dispose();
      }
    }
    claimNodes = [];
  }

  function spread(i, n) {
    if (n <= 1) return 0;
    return -3.6 + (7.2 * i) / (n - 1);
  }

  function update(report) {
    clearGroup();
    if (!report || !report.results || !report.results.length) {
      if (caption) caption.textContent = 'Run a check — each claim becomes a node linked to its source sentence.';
      return;
    }
    // Unique source sentences (receipts) become the back row of nodes.
    var sources = [];
    report.results.forEach(function (r) {
      if (r.receipt && sources.indexOf(r.receipt) === -1) sources.push(r.receipt);
    });
    var sourcePos = {};
    sources.forEach(function (s, i) {
      var x = spread(i, sources.length);
      var y = 0.35;
      sourcePos[s] = new THREE.Vector3(x, y, -2.1);
      var box = new THREE.Mesh(
        new THREE.BoxGeometry(0.62, 0.62, 0.62),
        new THREE.MeshStandardMaterial({ color: 0x8d8271, roughness: 0.7, emissive: 0x2a251c })
      );
      box.position.copy(sourcePos[s]);
      group.add(box);
      var lab = labelSprite('S' + (i + 1), '#3a342a');
      lab.position.set(x, y + 0.62, -2.1);
      group.add(lab);
    });

    report.results.forEach(function (r, i) {
      var x = spread(i, report.results.length);
      // Height encodes the real key-term match score (0–100%).
      var y = 0.35 + (r.score / 100) * 2.6;
      var pos = new THREE.Vector3(x, y, 2.1);
      var col = COLOURS[r.verdict] || 0x888888;
      var sphere = new THREE.Mesh(
        new THREE.SphereGeometry(0.34, 32, 24),
        new THREE.MeshStandardMaterial({ color: col, roughness: 0.25, emissive: col, emissiveIntensity: 0.55 })
      );
      var haloC = document.createElement('canvas'); haloC.width = haloC.height = 128;
      var hg = haloC.getContext('2d');
      var grad = hg.createRadialGradient(64, 64, 4, 64, 64, 64);
      var hex = '#' + col.toString(16).padStart(6, '0');
      grad.addColorStop(0, hex + 'cc'); grad.addColorStop(0.4, hex + '44'); grad.addColorStop(1, hex + '00');
      hg.fillStyle = grad; hg.fillRect(0, 0, 128, 128);
      var halo = new THREE.Sprite(new THREE.SpriteMaterial({
        map: new THREE.CanvasTexture(haloC), transparent: true,
        blending: THREE.AdditiveBlending, depthWrite: false }));
      halo.scale.set(1.9, 1.9, 1);
      sphere.add(halo);
      sphere.position.copy(pos);
      sphere.userData.baseY = y;
      sphere.userData.phase = i * 0.9;
      group.add(sphere);
      claimNodes.push(sphere);

      var lab = labelSprite('C' + (i + 1), '#' + (COLOURS[r.verdict] || 0x888888).toString(16).padStart(6, '0'));
      lab.position.set(x, y + 0.62, 2.1);
      group.add(lab);

      // Stem from ground to node makes the score-height readable.
      var stemGeo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(x, 0, 2.1), new THREE.Vector3(x, y, 2.1)
      ]);
      group.add(new THREE.Line(stemGeo, new THREE.LineBasicMaterial({ color: 0x8d8271, transparent: true, opacity: 0.55 })));

      if (r.receipt && sourcePos[r.receipt]) {
        var mid = pos.clone().add(sourcePos[r.receipt]).multiplyScalar(0.5);
        mid.y += 0.85; // string sagging over the evidence board
        var curve = new THREE.QuadraticBezierCurve3(pos, mid, sourcePos[r.receipt]);
        var linkGeo = new THREE.BufferGeometry().setFromPoints(curve.getPoints(28));
        group.add(new THREE.Line(linkGeo, new THREE.LineBasicMaterial({
          color: COLOURS[r.verdict] || 0x888888, transparent: true, opacity: 0.85
        })));
      }
    });

    if (caption) {
      caption.textContent = report.total + ' claim node' + (report.total === 1 ? '' : 's') +
        ' (front, colour = verdict, height = key-term match %) linked to ' +
        sources.length + ' source sentence' + (sources.length === 1 ? '' : 's') +
        ' (back). Survival rate ' + report.survivalRate + '%.';
    }
  }

  function resize() {
    // Buffer sized from the canvas element itself.
    var w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  window.addEventListener('resize', resize);
  resize();

  var visible = true;
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      visible = entries[0].isIntersecting;
    }, { threshold: 0.05 }).observe(canvas);
  }

  var start = performance.now();
  function frame(now) {
    requestAnimationFrame(frame);
    if (!visible) return; // pause off-screen
    if (!reduced) {
      var t = (now - start) / 1000;
      claimNodes.forEach(function (n) {
        n.position.y = n.userData.baseY + Math.sin(t * 1.4 + n.userData.phase) * 0.05;
      });
      group.rotation.y = Math.sin(t * 0.18) * 0.10;
    }
    renderer.render(scene, camera);
  }
  requestAnimationFrame(frame);

  var updated = false;
  window.ReceiptScene = {
    update: function (report) { updated = true; update(report); }
  };

  // Self-driving fallback: app.js normally preloads the Mixed bag sample and
  // calls ReceiptScene.update() on load. If a stale/cached app.js (without
  // that hook) is ever served alongside this scene, the canvas would sit on
  // an empty grid with a stuck "Loading…" caption. So if no update arrives
  // shortly after load, populate the scene ourselves from the textareas, or
  // from the same Mixed bag sample app.js preloads.
  setTimeout(function () {
    if (updated || !window.ReceiptCheck) return;
    var claimEl = document.getElementById('claim');
    var sourceEl = document.getElementById('source');
    var claim = claimEl && claimEl.value.trim();
    var source = sourceEl && sourceEl.value.trim();
    if (!claim || !source) {
      claim = 'The city council approved 40 new electric buses for the northern routes. ' +
        'The transport department said the buses will cut diesel use by 60 percent in the first year. ' +
        'Mayor Rao announced free rides for students on all city buses from January.';
      source = 'On Tuesday the city council approved 40 new electric buses for the northern routes, officials confirmed. ' +
        'The transport department said the electric buses will cut diesel use by 25 percent in the first year. ' +
        'The council also discussed a proposal for student concessions, but no decision was announced.';
      if (claimEl) claimEl.value = claim;
      if (sourceEl) sourceEl.value = source;
    }
    update(window.ReceiptCheck.check(claim, source));
  }, 800);
})();
