/* Pixel Village: a tiny walkable town drawn on a canvas.
   Arrows or WASD to walk, Enter to go inside, or tap anywhere to walk there.
   Everything here is optional: the links under the map work without it. */
(function () {
  "use strict";
  var cv = document.getElementById("map");
  if (!cv || !cv.getContext) return;
  var ctx = cv.getContext("2d");
  ctx.imageSmoothingEnabled = false;

  var T = 16, W = 30, H = 18;
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var C = {
    sky: "#10142a", sky2: "#151a33", star: "#e9e4d4", moon: "#efe6c8",
    grass: "#1f2a24", grass2: "#25332b", grass3: "#2b3b31",
    path: "#4a4236", path2: "#544a3c", edge: "#3a3329",
    hedge: "#18241d", hedge2: "#22332a",
    tree: "#1d3a2b", tree2: "#28503a", trunk: "#4a3526",
    ink: "#e9e4d4", gold: "#d9a65c", glow: "rgba(217,166,92,",
    shadow: "rgba(0,0,0,.35)"
  };

  /* buildings: x,y,w,h in tiles; door is the tile you step into to enter */
  var B = [
    { id: "library", name: "LIBRARY", x: 3, y: 3, w: 6, h: 4, door: [6, 6], from: [6, 7], href: "about.html",
      wall: "#7a3535", wall2: "#8b3a3a", roof: "#3b2430", roof2: "#4a2d3b",
      say: "The Library. Every job and degree is a book on the shelf, from my first co-op to my MEng. Press Enter to go in." },
    { id: "workshop", name: "WORKSHOP", x: 21, y: 3, w: 6, h: 4, door: [24, 6], from: [24, 7], href: "projects.html",
      wall: "#6b4f3a", wall2: "#7a5b43", roof: "#3d3a46", roof2: "#4b4757",
      say: "The Workshop. Projects are on the shelves: research, full stack apps, a Discord bot and two games. Press Enter to browse." },
    { id: "music", name: "MUSIC HALL", x: 20, y: 12, w: 6, h: 4, door: [23, 15], from: [23, 16], href: "music.html",
      wall: "#5c3f5a", wall2: "#6a4a68", roof: "#2c2a3e", roof2: "#383550",
      say: "The Music Hall. What I listen to, what I play, and what I do when I'm not at a keyboard. Press Enter to go in." },
    { id: "post", name: "POST OFFICE", x: 4, y: 13, w: 5, h: 3, door: [6, 15], from: [6, 16], href: "resume.html",
      wall: "#4f5a6b", wall2: "#5b6779", roof: "#2a3040", roof2: "#353c50",
      say: "The Post Office. Grab my resume, or send me a letter (email works too). Press Enter to go in." }
  ];
  var byId = {};
  B.forEach(function (b) { byId[b.id] = b; });

  /* walkable grid */
  var solid = [], kind = [];
  for (var y = 0; y < H; y++) { solid.push([]); kind.push([]); for (var x = 0; x < W; x++) { solid[y].push(false); kind[y].push("g"); } }
  function set(x, y, k, s) { if (x >= 0 && y >= 0 && x < W && y < H) { kind[y][x] = k; solid[y][x] = s; } }
  for (x = 0; x < W; x++) { set(x, 0, "sky", true); set(x, 1, "sky", true); set(x, 2, "hedge", true); }
  for (x = 0; x < W; x++) { set(x, 10, "p", false); set(x, 11, "p", false); }
  for (y = 3; y < H; y++) { set(14, y, "p", false); set(15, y, "p", false); }
  for (y = 7; y < 10; y++) { set(6, y, "p", false); set(24, y, "p", false); }
  for (x = 6; x < 24; x++) set(x, 16, "p", false);
  B.forEach(function (b) {
    for (var yy = b.y; yy < b.y + b.h; yy++) for (var xx = b.x; xx < b.x + b.w; xx++) set(xx, yy, "b", true);
    set(b.door[0], b.door[1], "door", false);
  });
  var trees = [[1, 4], [1, 7], [11, 4], [12, 7], [18, 4], [17, 7], [28, 5], [28, 8], [1, 16], [11, 15], [12, 13], [18, 14], [27, 14], [28, 16], [10, 3], [19, 3]];
  trees.forEach(function (t) { set(t[0], t[1], "tree", true); });
  var lamps = [[13, 9], [16, 12], [8, 9], [21, 9]];
  lamps.forEach(function (l) { set(l[0], l[1], "lamp", true); });
  var sign = [16, 8];
  set(sign[0], sign[1], "sign", true);
  var flowers = [[9, 12], [10, 13], [2, 11], [26, 9], [19, 12], [12, 17], [17, 13], [3, 9]];

  function rnd(i) { var s = Math.sin(i * 12.9898) * 43758.5453; return s - Math.floor(s); }

  /* static layer, drawn once */
  var bg = document.createElement("canvas");
  bg.width = W * T; bg.height = H * T;
  var g = bg.getContext("2d");
  function r(c, x, y, w, h) { g.fillStyle = c; g.fillRect(x, y, w, h); }

  function drawStatic() {
    r(C.grass, 0, 0, bg.width, bg.height);
    var i;
    for (i = 0; i < 520; i++) {
      var gx = Math.floor(rnd(i) * W * T), gy = 3 * T + Math.floor(rnd(i + 999) * (H - 3) * T);
      r(rnd(i + 7) > .5 ? C.grass2 : C.grass3, gx, gy, 2, 2);
    }
    /* sky */
    r(C.sky, 0, 0, W * T, 2 * T);
    r(C.sky2, 0, 2 * T - 6, W * T, 6);
    r("#d8cfae", 318, 6, 12, 12); r(C.moon, 318, 8, 12, 8); r(C.sky, 325, 5, 8, 9);
    /* hedge */
    for (x = 0; x < W; x++) { r(C.hedge, x * T, 2 * T, T, T); r(C.hedge2, x * T + 2, 2 * T + 3, 5, 5); r(C.hedge2, x * T + 9, 2 * T + 7, 5, 5); }
    /* paths */
    for (y = 0; y < H; y++) for (x = 0; x < W; x++) {
      var k = kind[y][x];
      if (k === "p" || k === "door") {
        r(C.path, x * T, y * T, T, T);
        if (rnd(x * 31 + y) > .55) r(C.path2, x * T + 3 + Math.floor(rnd(x + y * 7) * 8), y * T + 4 + Math.floor(rnd(x * 3 + y) * 8), 4, 3);
      }
    }
    /* path edges */
    for (y = 3; y < H; y++) for (x = 0; x < W; x++) {
      if (kind[y][x] !== "p") continue;
      if (y > 0 && kind[y - 1][x] === "g") r(C.edge, x * T, y * T, T, 2);
      if (y < H - 1 && kind[y + 1][x] === "g") r(C.edge, x * T, y * T + T - 2, T, 2);
      if (x > 0 && kind[y][x - 1] === "g") r(C.edge, x * T, y * T, 2, T);
      if (x < W - 1 && kind[y][x + 1] === "g") r(C.edge, x * T + T - 2, y * T, 2, T);
    }
    /* plaza */
    r(C.path2, 13 * T + 8, 9 * T + 8, 3 * T, 3 * T);
    r(C.path, 13 * T + 10, 9 * T + 10, 3 * T - 4, 3 * T - 4);
    /* flowers */
    flowers.forEach(function (f, n) {
      var c = ["#d9a65c", "#c97b8a", "#9cc5a1", "#e9e4d4"][n % 4];
      r(c, f[0] * T + 4, f[1] * T + 5, 2, 2); r(c, f[0] * T + 10, f[1] * T + 9, 2, 2); r(c, f[0] * T + 6, f[1] * T + 11, 2, 2);
    });
    B.forEach(drawBuilding);
    trees.forEach(function (t) {
      var px = t[0] * T, py = t[1] * T;
      r(C.shadow, px + 2, py + 12, 13, 4);
      r(C.trunk, px + 6, py + 10, 4, 6);
      r(C.tree, px + 1, py - 4, 14, 14);
      r(C.tree2, px + 3, py - 6, 9, 9);
      r(C.tree, px + 4, py + 7, 8, 4);
      r("#336348", px + 5, py - 4, 3, 3);
    });
    /* sign post */
    var sx = sign[0] * T, sy = sign[1] * T;
    r(C.trunk, sx + 7, sy + 6, 2, 10);
    r("#7a5b43", sx + 1, sy + 1, 14, 8); r("#8d6b4f", sx + 2, sy + 2, 12, 2);
    r(C.ink, sx + 4, sy + 5, 8, 1);
  }

  function drawBuilding(b) {
    var px = b.x * T, py = b.y * T, pw = b.w * T, ph = b.h * T;
    r(C.shadow, px + 4, py + ph - 2, pw, 6);
    /* walls */
    r(b.wall, px, py + T, pw, ph - T);
    for (var row = py + T + 3; row < py + ph; row += 6) r(b.wall2, px, row, pw, 1);
    /* roof with overhang */
    r(b.roof, px - 3, py - 4, pw + 6, T + 6);
    r(b.roof2, px - 3, py - 4, pw + 6, 3);
    for (var sx = px; sx < px + pw; sx += 8) r(b.roof2, sx, py + 3, 4, 2);
    r("#0d1020", px - 3, py + T + 1, pw + 6, 2);
    /* door */
    var dx = b.door[0] * T, dy = b.door[1] * T;
    if (b.top) {
      r("#2a1c14", dx + 2, py + T, 12, 8);
    } else {
      r("#2a1c14", dx + 3, dy + 3, 10, 13); r(C.gold, dx + 10, dy + 9, 2, 2);
    }
    /* windows (lit later) */
    b.wins = [];
    var wy = b.top ? py + ph - 12 : py + T + 5;
    for (var wx = px + 6; wx < px + pw - 10; wx += 22) {
      if (Math.abs(wx + 5 - (dx + 8)) < 14) continue;
      b.wins.push([wx, wy]);
      r("#0d1020", wx - 1, wy - 1, 12, 10);
    }
  }

  /* character */
  var me = { x: 14, y: 10, fx: 14, fy: 10, dir: "d", t: 0, moving: false };
  var path = [], autoEnter = null, here = null, hover = null, stepMs = 130, last = 0, anim = 0;

  function drawMe(px, py, frame) {
    function p(c, x, y, w, h) { ctx.fillStyle = c; ctx.fillRect(px + x, py + y, w, h); }
    var skin = "#e2b98f", hair = "#1b1715", shirt = "#9cc5a1", shirt2 = "#7aa582", pants = "#3b4458", shoe = "#151826";
    p("rgba(0,0,0,.35)", 3, 14, 10, 3);
    var bob = frame ? 1 : 0;
    /* legs */
    if (me.moving) {
      p(pants, 5, 11, 2, 3 + (frame ? 0 : 1)); p(pants, 9, 11, 2, 3 + (frame ? 1 : 0));
      p(shoe, 5, 13 + (frame ? 0 : 1), 2, 2); p(shoe, 9, 13 + (frame ? 1 : 0), 2, 2);
    } else { p(pants, 5, 11, 2, 3); p(pants, 9, 11, 2, 3); p(shoe, 5, 14, 2, 1); p(shoe, 9, 14, 2, 1); }
    /* body */
    p(shirt, 4, 7 - bob, 8, 5); p(shirt2, 4, 10 - bob, 8, 1);
    p(skin, 3, 8 - bob, 1, 3); p(skin, 12, 8 - bob, 1, 3);
    /* head */
    p(skin, 4, 1 - bob, 8, 6);
    p(hair, 4, 0 - bob, 8, 2);
    if (me.dir === "u") p(hair, 4, 1 - bob, 8, 5);
    else if (me.dir === "l") { p(hair, 8, 1 - bob, 4, 3); p("#151826", 5, 3 - bob, 1, 1); }
    else if (me.dir === "r") { p(hair, 4, 1 - bob, 4, 3); p("#151826", 10, 3 - bob, 1, 1); }
    else { p(hair, 4, 1 - bob, 8, 1); p("#151826", 6, 3 - bob, 1, 1); p("#151826", 9, 3 - bob, 1, 1); }
    /* headphones */
    p(C.gold, 3, 2 - bob, 1, 3); p(C.gold, 12, 2 - bob, 1, 3); p("#a0763a", 4, -1 - bob, 8, 1);
  }

  var stars = [];
  for (var s = 0; s < 46; s++) stars.push([Math.floor(rnd(s + 50) * W * T), 2 + Math.floor(rnd(s + 90) * 24), rnd(s + 3) * 6.28]);

  function frame(now) {
    anim = now;
    ctx.drawImage(bg, 0, 0);
    /* stars */
    stars.forEach(function (st) {
      var a = reduce ? .7 : .45 + .45 * Math.sin(now / 700 + st[2]);
      ctx.fillStyle = "rgba(233,228,212," + a.toFixed(2) + ")";
      ctx.fillRect(st[0], st[1], 1, 1);
    });
    /* lit windows */
    B.forEach(function (b, n) {
      var lit = b === hover || b === here;
      b.wins.forEach(function (w, i) {
        var f = reduce ? 1 : .85 + .15 * Math.sin(now / 400 + n * 2 + i);
        ctx.fillStyle = lit ? "#f2c879" : "rgba(217,166,92," + f.toFixed(2) + ")";
        ctx.fillRect(w[0], w[1], 10, 8);
        ctx.fillStyle = "rgba(13,16,32,.55)"; ctx.fillRect(w[0] + 4, w[1], 1, 8); ctx.fillRect(w[0], w[1] + 3, 10, 1);
      });
      /* name plate */
      ctx.font = "8px Silkscreen, monospace";
      var tw = Math.ceil(ctx.measureText(b.name).width) + 8;
      var nx = Math.round(b.x * T + (b.w * T - tw) / 2), ny = b.y * T - 2;
      ctx.fillStyle = lit ? C.gold : "#0d1020"; ctx.fillRect(nx, ny, tw, 11);
      ctx.fillStyle = lit ? "#14182b" : C.ink; ctx.fillText(b.name, nx + 4, ny + 8);
      if (lit) {
        var ax = b.door[0] * T + 5, ay = (b.top ? b.door[1] * T - 10 : b.door[1] * T + 18) + (reduce ? 0 : Math.round(Math.sin(now / 160)));
        ctx.fillStyle = C.gold;
        if (b.top) { ctx.fillRect(ax, ay, 6, 2); ctx.fillRect(ax + 1, ay + 2, 4, 2); ctx.fillRect(ax + 2, ay + 4, 2, 2); }
        else { ctx.fillRect(ax + 2, ay, 2, 2); ctx.fillRect(ax + 1, ay + 2, 4, 2); ctx.fillRect(ax, ay + 4, 6, 2); }
      }
    });
    /* lamps */
    lamps.forEach(function (l, i) {
      var lx = l[0] * T, ly = l[1] * T;
      var f = reduce ? .2 : .17 + .04 * Math.sin(now / 300 + i);
      var gr = ctx.createRadialGradient(lx + 8, ly + 2, 1, lx + 8, ly + 2, 26);
      gr.addColorStop(0, C.glow + f.toFixed(2) + ")"); gr.addColorStop(1, C.glow + "0)");
      ctx.fillStyle = gr; ctx.fillRect(lx - 20, ly - 24, 56, 56);
      ctx.fillStyle = "#2b2f40"; ctx.fillRect(lx + 7, ly + 2, 2, 14); ctx.fillRect(lx + 5, ly + 14, 6, 2);
      ctx.fillStyle = "#f2c879"; ctx.fillRect(lx + 5, ly - 3, 6, 5);
      ctx.fillStyle = "#2b2f40"; ctx.fillRect(lx + 4, ly - 4, 8, 1);
    });
    /* movement */
    if (me.moving) {
      var k = Math.min(1, (now - me.t) / stepMs);
      me.fx = me.px + (me.x - me.px) * k; me.fy = me.py + (me.y - me.py) * k;
      if (k >= 1) { me.moving = false; arrived(); }
    }
    if (!me.moving) next(now);
    var fr = me.moving ? Math.floor(now / 110) % 2 : 0;
    drawMe(Math.round(me.fx * T), Math.round(me.fy * T) - 2, fr);
    requestAnimationFrame(frame);
  }

  function walkable(x, y) { return x >= 0 && y >= 0 && x < W && y < H && !solid[y][x]; }
  var held = null;
  function stepTo(dx, dy, now) {
    me.dir = dx < 0 ? "l" : dx > 0 ? "r" : dy < 0 ? "u" : "d";
    var nx = me.x + dx, ny = me.y + dy;
    if (!walkable(nx, ny)) { bump(nx, ny); return false; }
    me.px = me.x; me.py = me.y; me.x = nx; me.y = ny; me.t = now; me.moving = true;
    return true;
  }
  function next(now) {
    if (path.length) { var n = path.shift(); stepTo(n[0] - me.x, n[1] - me.y, now); return; }
    if (held) stepTo(held[0], held[1], now);
  }

  /* dialogue */
  var say = document.getElementById("say");
  var choices = document.querySelectorAll("#choices a");
  var live = document.createElement("span");
  live.className = "sr"; live.setAttribute("aria-live", "polite");
  document.body.appendChild(live);
  var box = say && say.closest(".dlg");
  if (box) box.removeAttribute("aria-live");
  var intro = say ? say.textContent : "";
  var typing = null, lastLine = intro;
  function talk(text) {
    if (!say || text === lastLine) return;
    lastLine = text; live.textContent = text;
    clearInterval(typing);
    if (reduce) { say.textContent = text; return; }
    var i = 0; say.textContent = "";
    typing = setInterval(function () {
      i += 2; say.textContent = text.slice(0, i);
      if (i >= text.length) clearInterval(typing);
    }, 18);
  }
  function mark(id) {
    for (var i = 0; i < choices.length; i++) choices[i].classList.toggle("on", choices[i].getAttribute("data-b") === id);
  }
  function bump(x, y) {
    if (x === sign[0] && y === sign[1]) talk("The sign says: jonzhu.ca, population 1. Open to visitors, recruiters especially.");
    else if (y === 2) talk("Just hedges up there. The good stuff is in the buildings.");
  }
  function arrived() {
    var b = null;
    B.forEach(function (bb) { if (me.x === bb.door[0] && me.y === bb.door[1]) b = bb; });
    if (b !== here) {
      here = b;
      if (b) { talk(b.say.replace("Press Enter", touchy ? "Tap again" : "Press Enter")); mark(b.id); }
      else if (!path.length) { mark(hover ? hover.id : null); }
    }
    if (b && autoEnter === b && !path.length) { go(b); }
  }
  function go(b) {
    talk("Heading into the " + b.name.toLowerCase().replace(/\b\w/g, function (c) { return c.toUpperCase(); }) + "...");
    setTimeout(function () { location.href = b.href; }, reduce ? 0 : 280);
  }

  /* pathfinding */
  function bfs(tx, ty) {
    if (!walkable(tx, ty)) return null;
    var prev = {}, q = [[me.x, me.y]], key = function (x, y) { return x + "," + y; };
    prev[key(me.x, me.y)] = null;
    while (q.length) {
      var c = q.shift();
      if (c[0] === tx && c[1] === ty) {
        var out = [], k = key(tx, ty);
        while (prev[k]) { out.unshift(k.split(",").map(Number)); k = prev[k]; }
        return out;
      }
      [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) {
        var nx = c[0] + d[0], ny = c[1] + d[1], kk = key(nx, ny);
        if (walkable(nx, ny) && !(kk in prev)) { prev[kk] = key(c[0], c[1]); q.push([nx, ny]); }
      });
    }
    return null;
  }
  function buildingAt(x, y) {
    for (var i = 0; i < B.length; i++) { var b = B[i]; if (x >= b.x && x < b.x + b.w && y >= b.y - 1 && y < b.y + b.h) return b; }
    return null;
  }
  function walkToBuilding(b) {
    var p = bfs(b.door[0], b.door[1]);
    if (!p) return;
    if (!p.length) { go(b); return; }
    path = p; autoEnter = b; held = null;
    talk("Walking to the " + b.name.toLowerCase().replace(/\b\w/g, function (c) { return c.toUpperCase(); }) + "...");
  }

  var touchy = false;
  cv.addEventListener("pointerdown", function (e) {
    touchy = e.pointerType === "touch";
    var rc = cv.getBoundingClientRect();
    var tx = Math.floor((e.clientX - rc.left) / rc.width * W), ty = Math.floor((e.clientY - rc.top) / rc.height * H);
    var b = buildingAt(tx, ty);
    if (b) { if (here === b) go(b); else walkToBuilding(b); return; }
    if (tx === sign[0] && ty === sign[1]) { var p0 = bfs(sign[0], sign[1] + 1); if (p0) path = p0; bump(sign[0], sign[1]); return; }
    var p = bfs(tx, ty);
    if (p) { path = p; autoEnter = null; held = null; }
  });
  cv.addEventListener("pointermove", function (e) {
    var rc = cv.getBoundingClientRect();
    var b = buildingAt(Math.floor((e.clientX - rc.left) / rc.width * W), Math.floor((e.clientY - rc.top) / rc.height * H));
    hover = b; cv.style.cursor = b ? "pointer" : "crosshair";
  });
  cv.addEventListener("pointerleave", function () { hover = null; });
  for (var c = 0; c < choices.length; c++) {
    choices[c].addEventListener("mouseenter", function () { hover = byId[this.getAttribute("data-b")]; });
    choices[c].addEventListener("focus", function () { hover = byId[this.getAttribute("data-b")]; });
    choices[c].addEventListener("mouseleave", function () { hover = null; });
    choices[c].addEventListener("blur", function () { hover = null; });
  }

  var keys = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0], w: [0, -1], s: [0, 1], a: [-1, 0], d: [1, 0], W: [0, -1], S: [0, 1], A: [-1, 0], D: [1, 0] };
  function mapVisible() { var rc = cv.getBoundingClientRect(); return rc.bottom > 60 && rc.top < innerHeight - 40; }
  function typingInField(e) { var t = e.target; return t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)); }
  document.addEventListener("keydown", function (e) {
    if (e.altKey || e.ctrlKey || e.metaKey || typingInField(e)) return;
    var d = keys[e.key];
    if (d) {
      if (!mapVisible()) return;
      e.preventDefault();
      held = d; path = []; autoEnter = null;
      if (!me.moving) stepTo(d[0], d[1], performance.now());
      return;
    }
    if ((e.key === "Enter" || e.key === " ") && here && !(e.target && e.target.closest && e.target.closest("a,button"))) {
      e.preventDefault(); go(here);
    }
  });
  document.addEventListener("keyup", function (e) {
    var d = keys[e.key];
    if (d && held && held[0] === d[0] && held[1] === d[1]) held = null;
  });
  window.addEventListener("blur", function () { held = null; });
  window.addEventListener("pageshow", function (e) { if (e.persisted) { here = null; path = []; autoEnter = null; } });

  drawStatic();
  me.px = me.x; me.py = me.y;
  requestAnimationFrame(frame);
  if (document.fonts && document.fonts.load) document.fonts.load("8px Silkscreen").then(function () {}, function () {});
})();
