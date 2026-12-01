// survival-game-best — generator for a self-contained browser survival game.
// No external dependencies. Node 22+ runs this file directly.
//
//   node main.ts
//
// Writes out/index.html containing all CSS and JS inline.

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const OUT_DIR = join(dirname(fileURLToPath(import.meta.url)), "out");
const OUT_FILE = join(OUT_DIR, "index.html");

const TITLE = "Duskfall: Last Light";

const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${TITLE}</title>
<style>
  :root {
    --ink: #f4ecd8;
    --dim: #a89f8c;
    --ember: #ff9a3c;
    --blood: #d94b4b;
    --leaf: #6fbf73;
    --panel: rgba(12, 14, 18, 0.86);
    --edge: rgba(255, 154, 60, 0.35);
  }
  * { box-sizing: border-box; }
  html, body {
    margin: 0;
    padding: 0;
    height: 100%;
    background: #0a0b0e;
    color: var(--ink);
    font-family: ui-monospace, "SF Mono", Menlo, Consolas, monospace;
    overflow: hidden;
  }
  #wrap {
    position: relative;
    width: 100vw;
    height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    background:
      radial-gradient(circle at 50% 0%, #1b2029 0%, #0a0b0e 70%);
  }
  canvas {
    display: block;
    max-width: 100vw;
    max-height: 100vh;
    image-rendering: pixelated;
    box-shadow: 0 0 0 1px rgba(255,154,60,0.18), 0 24px 80px rgba(0,0,0,0.75);
    cursor: crosshair;
  }
  .overlay {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    background: radial-gradient(circle at 50% 40%, rgba(10,11,14,0.72), rgba(6,7,9,0.96));
    backdrop-filter: blur(3px);
    z-index: 10;
    padding: 24px;
    text-align: center;
  }
  .overlay.hidden { display: none; }
  .card {
    max-width: 620px;
    width: 100%;
    background: var(--panel);
    border: 1px solid var(--edge);
    border-radius: 14px;
    padding: 28px 30px 26px;
    box-shadow: 0 30px 90px rgba(0,0,0,0.8), inset 0 1px 0 rgba(255,255,255,0.04);
  }
  h1 {
    margin: 0 0 6px;
    font-size: clamp(26px, 4.2vw, 40px);
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: var(--ember);
    text-shadow: 0 0 28px rgba(255,154,60,0.35);
  }
  .tag {
    margin: 0 0 18px;
    color: var(--dim);
    font-size: 13px;
    letter-spacing: 0.12em;
    text-transform: uppercase;
  }
  .keys {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 8px 14px;
    margin: 18px 0 22px;
    text-align: left;
    font-size: 13px;
  }
  .keys div {
    display: flex;
    justify-content: space-between;
    gap: 10px;
    padding: 7px 10px;
    background: rgba(255,255,255,0.03);
    border: 1px solid rgba(255,255,255,0.06);
    border-radius: 7px;
  }
  .keys b {
    color: var(--ink);
    font-weight: 600;
    white-space: nowrap;
  }
  .keys span { color: var(--dim); }
  button {
    appearance: none;
    border: 1px solid var(--edge);
    background: linear-gradient(180deg, #2a2118, #1a150f);
    color: var(--ember);
    font: inherit;
    font-size: 15px;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    padding: 13px 26px;
    border-radius: 9px;
    cursor: pointer;
    transition: transform 0.08s ease, box-shadow 0.15s ease, background 0.15s ease;
    box-shadow: 0 0 0 rgba(255,154,60,0);
  }
  button:hover {
    background: linear-gradient(180deg, #3a2c1c, #241b12);
    box-shadow: 0 0 24px rgba(255,154,60,0.28);
  }
  button:active { transform: translateY(1px); }
  .stats {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 10px;
    margin: 20px 0 24px;
    text-align: left;
  }
  .stat {
    padding: 12px 14px;
    border: 1px solid rgba(255,255,255,0.07);
    border-radius: 9px;
    background: rgba(255,255,255,0.025);
  }
  .stat .k {
    font-size: 10px;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    color: var(--dim);
    display: block;
    margin-bottom: 5px;
  }
  .stat .v { font-size: 20px; color: var(--ink); }
  .stat.big .v { color: var(--ember); font-size: 26px; }
  .dead h1 { color: var(--blood); text-shadow: 0 0 28px rgba(217,75,75,0.4); }
  .hint { font-size: 11px; color: var(--dim); margin-top: 14px; letter-spacing: 0.08em; }
</style>
</head>
<body>
<div id="wrap">
  <canvas id="game" width="960" height="600"></canvas>

  <div id="startScreen" class="overlay">
    <div class="card">
      <h1>${TITLE}</h1>
      <p class="tag">survive the dark</p>
      <div class="keys">
        <div><b>W A S D</b><span>move</span></div>
        <div><b>Arrows</b><span>move</span></div>
        <div><b>E</b><span>gather</span></div>
        <div><b>Space</b><span>swing</span></div>
        <div><b>Q</b><span>eat food</span></div>
        <div><b>B</b><span>campfire (5 wood)</span></div>
        <div><b>V</b><span>wall (2 wood)</span></div>
        <div><b>R</b><span>restart</span></div>
      </div>
      <p class="tag" style="text-transform:none;letter-spacing:0.02em;font-size:13px;line-height:1.6;color:#c9c0ad">
        Chop wood, pick berries, keep your hunger and health up.
        Build campfires for safe light and healing, and walls to block shades.
        When night falls the shades wake up and hunt you.
        Survive as many days as you can.
      </p>
      <button id="startBtn">Begin</button>
      <p class="hint">tip: eat before you starve — starving drains health</p>
    </div>
  </div>

  <div id="overScreen" class="overlay hidden dead">
    <div class="card">
      <h1>You Died</h1>
      <p class="tag" id="deathLine">the dark took you</p>
      <div class="stats">
        <div class="stat big"><span class="k">score</span><span class="v" id="fScore">0</span></div>
        <div class="stat"><span class="k">days survived</span><span class="v" id="fDays">0</span></div>
        <div class="stat"><span class="k">wood gathered</span><span class="v" id="fWood">0</span></div>
        <div class="stat"><span class="k">food gathered</span><span class="v" id="fFood">0</span></div>
        <div class="stat"><span class="k">kills</span><span class="v" id="fKills">0</span></div>
        <div class="stat"><span class="k">best score</span><span class="v" id="fBest">0</span></div>
      </div>
      <button id="restartBtn">Restart</button>
      <p class="hint">press R to restart instantly</p>
    </div>
  </div>
</div>

<script>
(function () {
  "use strict";

  // ---------------------------------------------------------------- constants
  var W = 960;
  var H = 600;
  var WORLD_W = 2400;
  var WORLD_H = 1600;

  var DAY_LENGTH = 42;        // seconds of full daylight
  var NIGHT_LENGTH = 26;      // seconds of darkness
  var CYCLE = DAY_LENGTH + NIGHT_LENGTH;

  var PLAYER_SPEED = 178;
  var PLAYER_RADIUS = 13;
  var SWING_COOLDOWN = 0.42;
  var SWING_RANGE = 52;
  var SWING_ARC = Math.PI * 0.95;

  var HUNGER_DRAIN = 1.55;    // per second
  var STARVE_DAMAGE = 2.4;    // hp per second at zero hunger
  var REGEN_RATE = 0.55;      // hp per second while well fed

  var IFRAME = 0.75;          // seconds of invulnerability after a hit
  var EAT_HUNGER = 26;        // hunger restored per food
  var EAT_HEAL = 6;           // hp restored per food

  var MAX_WOOD = 999;
  var MAX_FOOD = 999;

  var CAMPFIRE_COST = 5;
  var WALL_COST = 2;
  var CAMPFIRE_LIGHT_RADIUS = 118;
  var CAMPFIRE_HEAL_RATE = 3.0;
  var CAMPFIRE_PLACE_DIST = 46;
  var WALL_PLACE_DIST = 46;
  var WALL_SIZE = 36;
  var PLACE_TILE = 32;

  var canvas = document.getElementById("game");
  var ctx = canvas.getContext("2d");

  var startScreen = document.getElementById("startScreen");
  var overScreen = document.getElementById("overScreen");
  var startBtn = document.getElementById("startBtn");
  var restartBtn = document.getElementById("restartBtn");

  // ---------------------------------------------------------------- utilities
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function rand(a, b) { return a + Math.random() * (b - a); }
  function randInt(a, b) { return Math.floor(rand(a, b + 1)); }
  function dist2(ax, ay, bx, by) {
    var dx = ax - bx, dy = ay - by;
    return dx * dx + dy * dy;
  }
  function dist(ax, ay, bx, by) { return Math.sqrt(dist2(ax, ay, bx, by)); }
  function angleDiff(a, b) {
    var d = (a - b) % (Math.PI * 2);
    if (d > Math.PI) d -= Math.PI * 2;
    if (d < -Math.PI) d += Math.PI * 2;
    return d;
  }

  // seeded-ish scatter that keeps spawns spread out
  function scatter(count, margin, minSep, existing) {
    var pts = existing ? existing.slice() : [];
    var tries = 0;
    while (pts.length < count && tries < count * 400) {
      tries++;
      var x = rand(margin, WORLD_W - margin);
      var y = rand(margin, WORLD_H - margin);
      var ok = true;
      for (var i = 0; i < pts.length; i++) {
        if (dist2(x, y, pts[i].x, pts[i].y) < minSep * minSep) { ok = false; break; }
      }
      if (ok) pts.push({ x: x, y: y });
    }
    return pts;
  }

  // ---------------------------------------------------------------- game state
  var state = "menu"; // menu | playing | dead
  var best = 0;
  try {
    best = parseInt(localStorage.getItem("duskfall.best") || "0", 10) || 0;
  } catch (e) { best = 0; }

  var G = null;

  function makeTrees() {
    var pts = scatter(46, 70, 90);
    var out = [];
    for (var i = 0; i < pts.length; i++) {
      out.push({
        x: pts[i].x, y: pts[i].y,
        r: rand(15, 21),
        wood: 3,
        maxWood: 3,
        hit: 0,
        sway: rand(0, Math.PI * 2),
        alive: true
      });
    }
    return out;
  }

  function makeBushes() {
    var pts = scatter(34, 80, 80);
    var out = [];
    for (var i = 0; i < pts.length; i++) {
      out.push({
        x: pts[i].x, y: pts[i].y,
        r: rand(9, 13),
        berries: randInt(1, 3),
        maxBerries: 3,
        regrow: rand(18, 40),
        regrowTimer: 0,
        sway: rand(0, Math.PI * 2)
      });
    }
    return out;
  }

  function makeRocks() {
    var pts = scatter(22, 90, 130);
    var out = [];
    for (var i = 0; i < pts.length; i++) {
      out.push({ x: pts[i].x, y: pts[i].y, r: rand(12, 18), sway: rand(0, 6.28) });
    }
    return out;
  }

  function newGame() {
    var pStartX = WORLD_W * 0.5;
    var pStartY = WORLD_H * 0.5;
    var trees = makeTrees();
    var bushes = makeBushes();
    // clear anything overlapping the spawn clearing
    trees = trees.filter(function (t) { return dist2(t.x, t.y, pStartX, pStartY) > 120 * 120; });
    bushes = bushes.filter(function (b) { return dist2(b.x, b.y, pStartX, pStartY) > 120 * 120; });

    G = {
      t: 0,
      day: 1,
      timeInCycle: DAY_LENGTH * 0.18, // start a little into the morning
      player: {
        x: pStartX, y: pStartY,
        hp: 100, maxHp: 100,
        hunger: 100, maxHunger: 100,
        wood: 0, food: 0,
        facing: 0,
        swingTimer: 0,
        swingCooldown: 0,
        hurtFlash: 0,
        invuln: 0,
        walkPhase: 0,
        moving: false,
        dead: false
      },
      trees: trees,
      bushes: bushes,
      rocks: makeRocks(),
      campfires: [],
      walls: [],
      enemies: [],
      particles: [],
      floaters: [],
      camX: pStartX - W / 2,
      camY: pStartY - H / 2,
      woodGathered: 0,
      foodGathered: 0,
      kills: 0,
      daysSurvived: 0,
      spawnTimer: 6,
      nightAnnounced: false,
      dayAnnounced: true,
      message: "",
      messageTimer: 0,
      score: 0
    };
  }

  function say(text, seconds) {
    G.message = text;
    G.messageTimer = seconds || 2.4;
  }

  // ---------------------------------------------------------------- input
  var keys = Object.create(null);

  window.addEventListener("keydown", function (e) {
    var k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    keys[k] = true;
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " ", "Spacebar"].indexOf(e.key) >= 0) {
      e.preventDefault();
    }
    if (state === "menu" && (k === "Enter" || k === " ")) { begin(); }
    if (state === "dead" && (k === "r" || k === "R")) { begin(); }
  }, { passive: false });

  window.addEventListener("keyup", function (e) {
    var k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    keys[k] = false;
  });

  window.addEventListener("blur", function () { keys = Object.create(null); });

  function down() {
    return !!(keys["ArrowDown"] || keys["s"]);
  }
  function up() {
    return !!(keys["ArrowUp"] || keys["w"]);
  }
  function left() {
    return !!(keys["ArrowLeft"] || keys["a"]);
  }
  function right() {
    return !!(keys["ArrowRight"] || keys["d"]);
  }
  function swingKey() {
    return !!(keys[" "] || keys["Spacebar"]);
  }
  function gatherKey() {
    return !!keys["e"];
  }
  function campfireKey() {
    return !!(keys["b"] || keys["B"]);
  }
  function wallKey() {
    return !!(keys["v"] || keys["V"]);
  }

  // ---------------------------------------------------------------- lifecycle
  function begin() {
    newGame();
    state = "playing";
    startScreen.classList.add("hidden");
    overScreen.classList.add("hidden");
  }

  startBtn.addEventListener("click", begin);
  restartBtn.addEventListener("click", begin);

  function gameOver() {
    state = "dead";
    var p = G.player;
    p.dead = true;
    G.score = computeScore();
    if (G.score > best) {
      best = G.score;
      try { localStorage.setItem("duskfall.best", String(best)); } catch (e) {}
    }
    document.getElementById("fScore").textContent = String(G.score);
    document.getElementById("fDays").textContent = String(G.daysSurvived);
    document.getElementById("fWood").textContent = String(G.woodGathered);
    document.getElementById("fFood").textContent = String(G.foodGathered);
    document.getElementById("fKills").textContent = String(G.kills);
    document.getElementById("fBest").textContent = String(best);

    var line = "the dark took you";
    if (G.daysSurvived >= 1 && G.daysSurvived < 3) line = "you made it through the first night";
    else if (G.daysSurvived >= 3) line = "a seasoned survivor, undone at last";
    if (p.hunger <= 0 && p.hp <= 0) line = "starvation is a quiet killer";
    document.getElementById("deathLine").textContent = line;

    overScreen.classList.remove("hidden");
  }

  function computeScore() {
    if (!G) return 0;
    return Math.floor(
      G.daysSurvived * 120 +
      G.woodGathered * 6 +
      G.foodGathered * 8 +
      G.kills * 35 +
      G.player.wood * 2 +
      G.player.food * 3
    );
  }

  // ---------------------------------------------------------------- world
  function isNight() {
    return G.timeInCycle >= DAY_LENGTH;
  }

  function darkness() {
    // 0 = full day, 1 = deep night, smooth dawn/dusk
    var t = G.timeInCycle;
    if (t < DAY_LENGTH - 6) {
      // day, with a slight warm build toward evening
      return clamp((t - (DAY_LENGTH - 12)) / 12, 0, 1) * 0.28;
    }
    if (t < DAY_LENGTH) {
      return lerp(0.28, 0.62, (t - (DAY_LENGTH - 6)) / 6);
    }
    if (t < DAY_LENGTH + 5) {
      return lerp(0.62, 0.9, (t - DAY_LENGTH) / 5);
    }
    if (t < CYCLE - 6) {
      return 0.9;
    }
    return lerp(0.9, 0.0, (t - (CYCLE - 6)) / 6);
  }

  function spawnEnemy() {
    var p = G.player;
    // spawn just off-screen around the player
    var ang = rand(0, Math.PI * 2);
    var rad = rand(430, 620);
    var x = clamp(p.x + Math.cos(ang) * rad, 40, WORLD_W - 40);
    var y = clamp(p.y + Math.sin(ang) * rad, 40, WORLD_H - 40);
    var nightCount = G.day;
    var hp = 26 + nightCount * 5;
    var speed = 62 + nightCount * 5 + rand(-6, 6);
    G.enemies.push({
      x: x, y: y,
      hp: hp, maxHp: hp,
      speed: speed,
      r: 14,
      dmg: 8 + nightCount * 1.1,
      attackCd: 0,
      hitFlash: 0,
      wobble: rand(0, 6.28),
      kind: Math.random() < 0.22 && nightCount >= 2 ? "brute" : "shade"
    });
  }

  // ---------------------------------------------------------------- update
  function update(dt) {
    var p = G.player;

    G.t += dt;
    G.timeInCycle += dt;

    if (G.timeInCycle >= CYCLE) {
      G.timeInCycle -= CYCLE;
      G.day += 1;
      G.daysSurvived += 1;
      say("Day " + G.day + " — you survived the night", 3);
      G.nightAnnounced = false;
      G.dayAnnounced = true;
    }

    var night = isNight();
    if (night && !G.nightAnnounced) {
      G.nightAnnounced = true;
      G.dayAnnounced = false;
      say("Night falls. Something is awake.", 3);
    }

    // ---- movement
    var mx = 0, my = 0;
    if (left()) mx -= 1;
    if (right()) mx += 1;
    if (up()) my -= 1;
    if (down()) my += 1;

    p.moving = (mx !== 0 || my !== 0);
    if (p.moving) {
      var len = Math.hypot(mx, my) || 1;
      mx /= len; my /= len;
      p.x += mx * PLAYER_SPEED * dt;
      p.y += my * PLAYER_SPEED * dt;
      p.facing = Math.atan2(my, mx);
      p.walkPhase += dt * 11;
    } else {
      p.walkPhase += dt * 2.4;
    }

    // world bounds
    p.x = clamp(p.x, PLAYER_RADIUS, WORLD_W - PLAYER_RADIUS);
    p.y = clamp(p.y, PLAYER_RADIUS, WORLD_H - PLAYER_RADIUS);
    pushOutOfWalls(p, PLAYER_RADIUS);

    // ---- hunger / health
    p.hunger = clamp(p.hunger - HUNGER_DRAIN * dt, 0, p.maxHunger);
    if (p.hunger <= 0) {
      p.hp -= STARVE_DAMAGE * dt;
    } else if (p.hunger > 45 && p.hp < p.maxHp) {
      p.hp = Math.min(p.maxHp, p.hp + REGEN_RATE * dt);
    }
    if (isNearCampfire(p.x, p.y) && p.hp < p.maxHp) {
      p.hp = Math.min(p.maxHp, p.hp + CAMPFIRE_HEAL_RATE * dt);
    }
    if (p.hurtFlash > 0) p.hurtFlash = Math.max(0, p.hurtFlash - dt * 3);
    if (p.invuln > 0) p.invuln = Math.max(0, p.invuln - dt);

    // ---- swinging
    if (p.swingCooldown > 0) p.swingCooldown -= dt;
    if (p.swingTimer > 0) p.swingTimer -= dt;
    if (swingKey() && p.swingCooldown <= 0) {
      p.swingTimer = 0.18;
      p.swingCooldown = SWING_COOLDOWN;
      doSwing();
    }

    // ---- gathering (E)
    if (gatherKey()) {
      tryGather();
    }

    // ---- eating (Q) — always available, unlike the E fallback
    if (keys["q"] && eatCd <= 0) {
      if (eatFood()) eatCd = 0.45;
    }

    // ---- building
    if (campfireKey()) placeCampfire();
    if (wallKey()) placeWall();

    // ---- bushes regrow
    for (var bi = 0; bi < G.bushes.length; bi++) {
      var b = G.bushes[bi];
      if (b.berries < b.maxBerries) {
        b.regrowTimer += dt;
        if (b.regrowTimer >= b.regrow) {
          b.regrowTimer = 0;
          b.berries += 1;
        }
      } else {
        b.regrowTimer = 0;
      }
    }

    // ---- trees regrow slowly
    for (var ti = 0; ti < G.trees.length; ti++) {
      var tr = G.trees[ti];
      if (tr.hit > 0) tr.hit = Math.max(0, tr.hit - dt * 2.2);
      if (tr.wood <= 0) {
        tr.regen = (tr.regen || 0) + dt;
        if (tr.regen > 34) { tr.regen = 0; tr.wood = 1; }
      }
    }

    // ---- enemy spawning at night
    if (night) {
      G.spawnTimer -= dt;
      var maxEnemies = 2 + G.day;          // gentler early nights
      if (G.spawnTimer <= 0 && G.enemies.length < maxEnemies) {
        G.spawnTimer = Math.max(2.6, 6.5 - G.day * 0.3);
        spawnEnemy();
      }
    } else {
      G.spawnTimer = Math.min(G.spawnTimer, 2.2);
      // shades burn away in daylight
      for (var ei = G.enemies.length - 1; ei >= 0; ei--) {
        var en = G.enemies[ei];
        en.hp -= dt * 14;
        if (en.hp <= 0) {
          G.enemies.splice(ei, 1);
          puff(en.x, en.y, "#9d7bd6", 8);
        }
      }
    }

    // ---- enemies
    for (var i = 0; i < G.enemies.length; i++) {
      var e = G.enemies[i];
      e.wobble += dt * 4;
      var d = dist(e.x, e.y, p.x, p.y);
      var ang2 = Math.atan2(p.y - e.y, p.x - e.x);
      var sp = e.speed * (1 + Math.sin(e.wobble) * 0.12);
      var nearFire = isNearCampfire(e.x, e.y);
      var playerNearFire = isNearCampfire(p.x, p.y);
      if (d > e.r + PLAYER_RADIUS - 2) {
        if (night && nearFire) {
          // shades avoid campfire light
          var fa = Math.atan2(e.y - nearFire.y, e.x - nearFire.x);
          e.x += Math.cos(fa) * sp * 0.95 * dt;
          e.y += Math.sin(fa) * sp * 0.95 * dt;
        } else if (night && playerNearFire) {
          // circle around the light boundary instead of charging into it
          var pa = Math.atan2(p.y - e.y, p.x - e.x);
          var orbit = pa + Math.PI * 0.55;
          e.x += Math.cos(orbit) * sp * 0.55 * dt;
          e.y += Math.sin(orbit) * sp * 0.55 * dt;
        } else {
          e.x += Math.cos(ang2) * sp * dt;
          e.y += Math.sin(ang2) * sp * dt;
        }
      }
      pushOutOfWalls(e, e.r);
      e.x = clamp(e.x, 24, WORLD_W - 24);
      e.y = clamp(e.y, 24, WORLD_H - 24);
      if (e.attackCd > 0) e.attackCd -= dt;
      if (e.hitFlash > 0) e.hitFlash = Math.max(0, e.hitFlash - dt * 4);

      // shades can break walls blocking their path
      var hitWall = wallBlocksCircle(e.x + Math.cos(ang2) * (e.r + 4), e.y + Math.sin(ang2) * (e.r + 4), 4);
      if (hitWall && e.attackCd <= 0 && d < 220) {
        e.attackCd = 0.9;
        hitWall.hp -= e.dmg * 0.7;
        hitWall.hit = 0.25;
        puff(hitWall.x, hitWall.y, "#c9a06a", 4);
        if (hitWall.hp <= 0) {
          for (var wi = G.walls.length - 1; wi >= 0; wi--) {
            if (G.walls[wi] === hitWall) {
              G.walls.splice(wi, 1);
              puff(hitWall.x, hitWall.y, "#8a6b45", 12);
              floater(hitWall.x, hitWall.y - 10, "wall broken", "#d94b4b");
              break;
            }
          }
        }
      }

      if (d < e.r + PLAYER_RADIUS + 2 && e.attackCd <= 0 && p.invuln <= 0) {
        e.attackCd = 0.85;
        p.hp -= e.dmg;
        p.hurtFlash = 1;
        p.invuln = IFRAME;
        puff(p.x, p.y, "#d94b4b", 7);
        shake(5);
      }
    }

    // ---- walls hit flash decay
    for (var wi2 = 0; wi2 < G.walls.length; wi2++) {
      var ww = G.walls[wi2];
      if (ww.hit > 0) ww.hit = Math.max(0, ww.hit - dt * 3);
    }

    // ---- particles
    for (var pi = G.particles.length - 1; pi >= 0; pi--) {
      var pt = G.particles[pi];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vx *= 0.94;
      pt.vy *= 0.94;
      pt.life -= dt;
      if (pt.life <= 0) G.particles.splice(pi, 1);
    }
    for (var fi = G.floaters.length - 1; fi >= 0; fi--) {
      var fl = G.floaters[fi];
      fl.y -= dt * 26;
      fl.life -= dt;
      if (fl.life <= 0) G.floaters.splice(fi, 1);
    }

    // ---- camera
    var targetX = clamp(p.x - W / 2, 0, WORLD_W - W);
    var targetY = clamp(p.y - H / 2, 0, WORLD_H - H);
    G.camX = lerp(G.camX, targetX, Math.min(1, dt * 7));
    G.camY = lerp(G.camY, targetY, Math.min(1, dt * 7));

    // ---- camera shake decay
    if (G.shake) {
      G.shake = Math.max(0, G.shake - dt * 26);
    }

    // ---- message timer
    if (G.messageTimer > 0) G.messageTimer -= dt;

    // ---- death
    if (p.hp <= 0) {
      p.hp = 0;
      gameOver();
    }
  }

  function shake(amount) {
    G.shake = Math.min(14, (G.shake || 0) + amount);
  }

  function puff(x, y, color, n) {
    for (var i = 0; i < n; i++) {
      var a = rand(0, Math.PI * 2);
      var s = rand(30, 130);
      G.particles.push({
        x: x, y: y,
        vx: Math.cos(a) * s,
        vy: Math.sin(a) * s,
        life: rand(0.3, 0.7),
        maxLife: 0.7,
        color: color,
        size: rand(2, 4.5)
      });
    }
  }

  function floater(x, y, text, color) {
    G.floaters.push({ x: x, y: y, text: text, color: color, life: 1.1 });
  }

  function nearestTree(range) {
    var p = G.player;
    var bestD = range * range;
    var found = null;
    for (var i = 0; i < G.trees.length; i++) {
      var t = G.trees[i];
      if (t.wood <= 0) continue;
      var d = dist2(p.x, p.y, t.x, t.y) - t.r * t.r;
      if (d < bestD) { bestD = d; found = t; }
    }
    return found;
  }

  function nearestBush(range) {
    var p = G.player;
    var bestD = range * range;
    var found = null;
    for (var i = 0; i < G.bushes.length; i++) {
      var b = G.bushes[i];
      if (b.berries <= 0) continue;
      var d = dist2(p.x, p.y, b.x, b.y) - b.r * b.r;
      if (d < bestD) { bestD = d; found = b; }
    }
    return found;
  }

  var gatherCd = 0;
  var eatCd = 0;
  var buildCd = 0;

  function tryGather() {
    if (gatherCd > 0) return;
    var p = G.player;
    var tree = nearestTree(56);
    if (tree) {
      gatherCd = 0.34;
      tree.wood -= 1;
      tree.hit = 1;
      G.woodGathered += 1;
      p.wood = Math.min(MAX_WOOD, p.wood + 1);
      floater(tree.x, tree.y - tree.r, "+1 wood", "#c9a06a");
      puff(tree.x, tree.y, "#8a6b45", 6);
      if (tree.wood <= 0) { tree.regen = 0; }
      return;
    }
    var bush = nearestBush(46);
    if (bush) {
      gatherCd = 0.34;
      bush.berries -= 1;
      G.foodGathered += 1;
      p.food = Math.min(MAX_FOOD, p.food + 1);
      floater(bush.x, bush.y - bush.r, "+1 berry", "#e0607a");
      puff(bush.x, bush.y, "#d94b6b", 5);
      return;
    }
    // nothing in reach: eat from inventory if starving
    if (p.hunger < 55 && p.food > 0) {
      gatherCd = 0.5;
      eatFood();
    }
  }

  function eatFood() {
    var p = G.player;
    if (p.food <= 0) return false;
    p.food -= 1;
    p.hunger = Math.min(p.maxHunger, p.hunger + EAT_HUNGER);
    p.hp = Math.min(p.maxHp, p.hp + EAT_HEAL);
    floater(p.x, p.y - 24, "+hunger", "#6fbf73");
    puff(p.x, p.y, "#6fbf73", 6);
    return true;
  }

  function placePos(dist) {
    var p = G.player;
    var x = p.x + Math.cos(p.facing) * dist;
    var y = p.y + Math.sin(p.facing) * dist;
    x = clamp(x, 24, WORLD_W - 24);
    y = clamp(y, 24, WORLD_H - 24);
    x = Math.round(x / PLACE_TILE) * PLACE_TILE;
    y = Math.round(y / PLACE_TILE) * PLACE_TILE;
    return { x: x, y: y };
  }

  function blocksPlacement(x, y, radius) {
    var p = G.player;
    if (dist2(x, y, p.x, p.y) < (radius + PLAYER_RADIUS + 8) * (radius + PLAYER_RADIUS + 8)) return "player";
    for (var i = 0; i < G.trees.length; i++) {
      var t = G.trees[i];
      if (t.wood > 0 && dist2(x, y, t.x, t.y) < (radius + t.r) * (radius + t.r)) return "tree";
    }
    for (var j = 0; j < G.bushes.length; j++) {
      var b = G.bushes[j];
      if (dist2(x, y, b.x, b.y) < (radius + b.r + 4) * (radius + b.r + 4)) return "bush";
    }
    for (var k = 0; k < G.rocks.length; k++) {
      var r = G.rocks[k];
      if (dist2(x, y, r.x, r.y) < (radius + r.r + 4) * (radius + r.r + 4)) return "rock";
    }
    for (var c = 0; c < G.campfires.length; c++) {
      var cf = G.campfires[c];
      if (dist2(x, y, cf.x, cf.y) < (radius + 18) * (radius + 18)) return "campfire";
    }
    for (var w = 0; w < G.walls.length; w++) {
      var wl = G.walls[w];
      var half = wl.size / 2 + radius;
      if (Math.abs(x - wl.x) < half && Math.abs(y - wl.y) < half) return "wall";
    }
    return null;
  }

  function placeCampfire() {
    if (buildCd > 0) return;
    var p = G.player;
    if (p.wood < CAMPFIRE_COST) {
      buildCd = 0.35;
      say("Need " + CAMPFIRE_COST + " wood for a campfire", 1.2);
      return;
    }
    var pos = placePos(CAMPFIRE_PLACE_DIST);
    var reason = blocksPlacement(pos.x, pos.y, 16);
    if (reason) {
      buildCd = 0.35;
      say("Can't place campfire there", 1.0);
      return;
    }
    p.wood -= CAMPFIRE_COST;
    G.campfires.push({ x: pos.x, y: pos.y, t: rand(0, Math.PI * 2) });
    buildCd = 0.45;
    floater(pos.x, pos.y - 20, "-"+CAMPFIRE_COST+" wood", "#ff9a3c");
    puff(pos.x, pos.y, "#ff9a3c", 10);
    say("Campfire placed", 1.2);
  }

  function placeWall() {
    if (buildCd > 0) return;
    var p = G.player;
    if (p.wood < WALL_COST) {
      buildCd = 0.35;
      say("Need " + WALL_COST + " wood for a wall", 1.2);
      return;
    }
    var pos = placePos(WALL_PLACE_DIST);
    var reason = blocksPlacement(pos.x, pos.y, WALL_SIZE / 2 - 2);
    if (reason) {
      buildCd = 0.35;
      say("Can't place wall there", 1.0);
      return;
    }
    p.wood -= WALL_COST;
    G.walls.push({ x: pos.x, y: pos.y, size: WALL_SIZE, hp: 18, maxHp: 18 });
    buildCd = 0.35;
    floater(pos.x, pos.y - 20, "-"+WALL_COST+" wood", "#c9a06a");
    puff(pos.x, pos.y, "#8a6b45", 7);
  }

  function isNearCampfire(x, y) {
    var r = CAMPFIRE_LIGHT_RADIUS;
    for (var i = 0; i < G.campfires.length; i++) {
      var cf = G.campfires[i];
      if (dist2(x, y, cf.x, cf.y) < r * r) return cf;
    }
    return null;
  }

  function wallBlocksCircle(x, y, r) {
    for (var i = 0; i < G.walls.length; i++) {
      var wl = G.walls[i];
      var half = wl.size / 2;
      var nx = clamp(x, wl.x - half, wl.x + half);
      var ny = clamp(y, wl.y - half, wl.y + half);
      if (dist2(x, y, nx, ny) < r * r) return wl;
    }
    return null;
  }

  function pushOutOfWalls(entity, radius) {
    for (var i = 0; i < G.walls.length; i++) {
      var wl = G.walls[i];
      var half = wl.size / 2;
      var nx = clamp(entity.x, wl.x - half, wl.x + half);
      var ny = clamp(entity.y, wl.y - half, wl.y + half);
      var dx = entity.x - nx;
      var dy = entity.y - ny;
      var d2 = dx * dx + dy * dy;
      if (d2 < radius * radius) {
        var d = Math.sqrt(d2);
        if (d < 0.0001) {
          // center inside wall: push out along nearest axis
          var left = entity.x - (wl.x - half);
          var right = (wl.x + half) - entity.x;
          var top = entity.y - (wl.y - half);
          var bottom = (wl.y + half) - entity.y;
          var m = Math.min(left, right, top, bottom);
          if (m === left) entity.x = wl.x - half - radius;
          else if (m === right) entity.x = wl.x + half + radius;
          else if (m === top) entity.y = wl.y - half - radius;
          else entity.y = wl.y + half + radius;
        } else {
          var push = radius - d;
          entity.x += (dx / d) * push;
          entity.y += (dy / d) * push;
        }
      }
    }
  }

  function doSwing() {
    var p = G.player;
    var hitAny = false;
    for (var i = G.enemies.length - 1; i >= 0; i--) {
      var e = G.enemies[i];
      var d = dist(p.x, p.y, e.x, e.y);
      if (d > SWING_RANGE + e.r) continue;
      var a = Math.atan2(e.y - p.y, e.x - p.x);
      if (Math.abs(angleDiff(a, p.facing)) > SWING_ARC / 2) continue;
      var dmg = 17 + Math.random() * 7;
      e.hp -= dmg;
      e.hitFlash = 1;
      hitAny = true;
      puff(e.x, e.y, "#ff9a3c", 6);
      floater(e.x, e.y - e.r, "-" + Math.round(dmg), "#ffb066");
      // knockback
      var kb = 26;
      e.x += Math.cos(a) * kb;
      e.y += Math.sin(a) * kb;
      if (e.hp <= 0) {
        G.enemies.splice(i, 1);
        G.kills += 1;
        puff(e.x, e.y, "#9d7bd6", 14);
        floater(e.x, e.y - 10, "slain", "#c9a6ff");
        // shades sometimes drop food
        if (Math.random() < 0.45) {
          p.food = Math.min(MAX_FOOD, p.food + 1);
          G.foodGathered += 1;
          floater(e.x, e.y - 26, "+1 food", "#6fbf73");
        }
      }
    }
    // chopping a tree with a swing also works (slower than E)
    if (!hitAny) {
      var t = nearestTree(SWING_RANGE + 8);
      if (t) {
        t.wood -= 1;
        t.hit = 1;
        G.woodGathered += 1;
        p.wood = Math.min(MAX_WOOD, p.wood + 1);
        puff(t.x, t.y, "#8a6b45", 5);
        floater(t.x, t.y - t.r, "+1 wood", "#c9a06a");
      }
    }
  }

  // ---------------------------------------------------------------- drawing
  function worldToScreen(x, y) {
    return { x: x - G.camX, y: y - G.camY };
  }

  function drawGround() {
    var camX = G.camX, camY = G.camY;
    // base
    ctx.fillStyle = "#1d2a1c";
    ctx.fillRect(0, 0, W, H);

    // tiled ground texture
    var tile = 64;
    var startX = Math.floor(camX / tile) * tile;
    var startY = Math.floor(camY / tile) * tile;
    for (var x = startX; x < camX + W + tile; x += tile) {
      for (var y = startY; y < camY + H + tile; y += tile) {
        var sx = x - camX;
        var sy = y - camY;
        var n = ((x / tile) * 73856093) ^ ((y / tile) * 19349663);
        var v = ((n >>> 0) % 1000) / 1000;
        var shade = 26 + Math.floor(v * 12);
        ctx.fillStyle = "rgb(" + Math.floor(shade * 0.75) + "," + shade + "," + Math.floor(shade * 0.68) + ")";
        ctx.fillRect(sx, sy, tile, tile);
        if (v > 0.72) {
          // grass tufts
          ctx.strokeStyle = "rgba(90,130,80,0.28)";
          ctx.lineWidth = 1.5;
          var gx = sx + 10 + v * 40;
          var gy = sy + 12 + (1 - v) * 40;
          ctx.beginPath();
          ctx.moveTo(gx, gy + 6);
          ctx.lineTo(gx - 3, gy - 4);
          ctx.moveTo(gx, gy + 6);
          ctx.lineTo(gx + 3, gy - 5);
          ctx.stroke();
        }
      }
    }

    // world border — dark treeline
    ctx.fillStyle = "rgba(6,9,8,0.9)";
    var bw = 26;
    var bx = -camX, by = -camY;
    ctx.fillRect(bx, by, WORLD_W, bw);
    ctx.fillRect(bx, by + WORLD_H - bw, WORLD_W, bw);
    ctx.fillRect(bx, by, bw, WORLD_H);
    ctx.fillRect(bx + WORLD_W - bw, by, bw, WORLD_H);
  }

  function drawRock(r) {
    var s = worldToScreen(r.x, r.y);
    if (s.x < -40 || s.x > W + 40 || s.y < -40 || s.y > H + 40) return;
    ctx.save();
    ctx.translate(s.x, s.y);
    ctx.fillStyle = "#3a3f44";
    ctx.beginPath();
    ctx.moveTo(-r.r, r.r * 0.5);
    ctx.lineTo(-r.r * 0.5, -r.r * 0.8);
    ctx.lineTo(r.r * 0.5, -r.r * 0.7);
    ctx.lineTo(r.r, r.r * 0.45);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#4a5157";
    ctx.beginPath();
    ctx.moveTo(-r.r * 0.5, -r.r * 0.8);
    ctx.lineTo(r.r * 0.5, -r.r * 0.7);
    ctx.lineTo(r.r * 0.15, -r.r * 0.1);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawCampfire(cf) {
    var s = worldToScreen(cf.x, cf.y);
    if (s.x < -80 || s.x > W + 80 || s.y < -80 || s.y > H + 80) return;
    var flicker = Math.sin(G.t * 8 + cf.t) * 2.2 + Math.sin(G.t * 13.7 + cf.t * 1.7) * 1.4;
    ctx.save();
    ctx.translate(s.x, s.y);

    // warm ground glow
    var glow = ctx.createRadialGradient(0, 0, 2, 0, 0, 34);
    glow.addColorStop(0, "rgba(255,150,60,0.28)");
    glow.addColorStop(1, "rgba(255,120,40,0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, 34, 0, Math.PI * 2);
    ctx.fill();

    // stones
    ctx.fillStyle = "#555b61";
    for (var i = 0; i < 6; i++) {
      var a = (i / 6) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * 10, Math.sin(a) * 6 + 2, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // logs
    ctx.strokeStyle = "#6a4b2f";
    ctx.lineWidth = 4;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-9, 4); ctx.lineTo(9, -2);
    ctx.moveTo(9, 4); ctx.lineTo(-9, -2);
    ctx.stroke();

    // flame
    ctx.fillStyle = "#ff7a2f";
    ctx.beginPath();
    ctx.moveTo(-6, 1);
    ctx.quadraticCurveTo(-8 - flicker * 0.2, -10 - flicker, 0, -22 - flicker * 1.2);
    ctx.quadraticCurveTo(8 + flicker * 0.2, -10 - flicker, 6, 1);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#ffd166";
    ctx.beginPath();
    ctx.moveTo(-3, 1);
    ctx.quadraticCurveTo(-4, -7 - flicker * 0.6, 0, -14 - flicker);
    ctx.quadraticCurveTo(4, -7 - flicker * 0.6, 3, 1);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }

  function drawWall(wl) {
    var s = worldToScreen(wl.x, wl.y);
    if (s.x < -60 || s.x > W + 60 || s.y < -60 || s.y > H + 60) return;
    var half = wl.size / 2;
    ctx.save();
    ctx.translate(s.x, s.y);

    ctx.fillStyle = "rgba(0,0,0,0.22)";
    ctx.fillRect(-half + 3, -half + 6, wl.size, wl.size);

    ctx.fillStyle = "#7a5a38";
    ctx.fillRect(-half, -half, wl.size, wl.size);
    ctx.strokeStyle = "#4f3822";
    ctx.lineWidth = 2;
    ctx.strokeRect(-half, -half, wl.size, wl.size);

    // planks
    ctx.strokeStyle = "rgba(60,40,22,0.55)";
    ctx.lineWidth = 1.5;
    for (var i = 1; i < 4; i++) {
      var x = -half + (wl.size / 4) * i;
      ctx.beginPath();
      ctx.moveTo(x, -half + 2);
      ctx.lineTo(x, half - 2);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(-half + 2, 0);
    ctx.lineTo(half - 2, 0);
    ctx.stroke();

    // nails
    ctx.fillStyle = "#d2c2a0";
    ctx.fillRect(-half + 4, -half + 4, 2, 2);
    ctx.fillRect(half - 6, -half + 4, 2, 2);
    ctx.fillRect(-half + 4, half - 6, 2, 2);
    ctx.fillRect(half - 6, half - 6, 2, 2);

    // damage tint
    var hpFrac = clamp(wl.hp / wl.maxHp, 0, 1);
    if (hpFrac < 1) {
      ctx.fillStyle = "rgba(0,0,0," + (0.18 * (1 - hpFrac)) + ")";
      ctx.fillRect(-half, -half, wl.size, wl.size);
    }
    if (wl.hit > 0) {
      ctx.fillStyle = "rgba(255,255,255," + (wl.hit * 0.35) + ")";
      ctx.fillRect(-half, -half, wl.size, wl.size);
    }
    ctx.restore();
  }

  function drawTree(t) {
    var s = worldToScreen(t.x, t.y);
    if (s.x < -60 || s.x > W + 60 || s.y < -80 || s.y > H + 80) return;
    var sway = Math.sin(G.t * 1.3 + t.sway) * 1.6;
    var shakeX = t.hit > 0 ? Math.sin(G.t * 40) * 3 * t.hit : 0;
    var depleted = t.wood <= 0;

    ctx.save();
    ctx.translate(s.x + shakeX, s.y);

    // shadow
    ctx.fillStyle = "rgba(0,0,0,0.28)";
    ctx.beginPath();
    ctx.ellipse(0, t.r * 0.5, t.r * 1.05, t.r * 0.42, 0, 0, Math.PI * 2);
    ctx.fill();

    // trunk
    ctx.fillStyle = depleted ? "#4a3b2c" : "#5a4632";
    ctx.fillRect(-t.r * 0.16, -t.r * 0.2, t.r * 0.32, t.r * 0.9);

    // canopy
    if (!depleted) {
      var baseY = -t.r * 0.55;
      ctx.fillStyle = "#2f5d34";
      ctx.beginPath();
      ctx.arc(sway, baseY, t.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#3d7442";
      ctx.beginPath();
      ctx.arc(sway - t.r * 0.32, baseY - t.r * 0.22, t.r * 0.62, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#4d8c50";
      ctx.beginPath();
      ctx.arc(sway + t.r * 0.3, baseY - t.r * 0.1, t.r * 0.44, 0, Math.PI * 2);
      ctx.fill();
      // wood pips
      if (t.wood < t.maxWood) {
        ctx.fillStyle = "rgba(255,154,60,0.75)";
        for (var i = 0; i < t.wood; i++) {
          ctx.beginPath();
          ctx.arc(-6 + i * 6, t.r * 0.1, 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    } else {
      // stump
      ctx.fillStyle = "#3a2e22";
      ctx.beginPath();
      ctx.ellipse(0, -t.r * 0.18, t.r * 0.28, t.r * 0.12, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawBush(b) {
    var s = worldToScreen(b.x, b.y);
    if (s.x < -40 || s.x > W + 40 || s.y < -40 || s.y > H + 40) return;
    var sway = Math.sin(G.t * 1.8 + b.sway) * 1.1;
    ctx.save();
    ctx.translate(s.x, s.y);
    ctx.fillStyle = "rgba(0,0,0,0.22)";
    ctx.beginPath();
    ctx.ellipse(0, b.r * 0.45, b.r * 1.0, b.r * 0.38, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#2b4a2f";
    ctx.beginPath();
    ctx.arc(sway, 0, b.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#39603c";
    ctx.beginPath();
    ctx.arc(sway - b.r * 0.3, -b.r * 0.25, b.r * 0.55, 0, Math.PI * 2);
    ctx.fill();

    // berries
    for (var i = 0; i < b.berries; i++) {
      var a = (i / b.maxBerries) * Math.PI * 2 + b.sway;
      ctx.fillStyle = "#d94b6b";
      ctx.beginPath();
      ctx.arc(sway + Math.cos(a) * b.r * 0.5, Math.sin(a) * b.r * 0.5, 2.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,0.35)";
      ctx.beginPath();
      ctx.arc(sway + Math.cos(a) * b.r * 0.5 - 0.8, Math.sin(a) * b.r * 0.5 - 0.8, 1, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawEnemy(e) {
    var s = worldToScreen(e.x, e.y);
    if (s.x < -60 || s.x > W + 60 || s.y < -60 || s.y > H + 60) return;
    var bob = Math.sin(e.wobble) * 2.5;
    ctx.save();
    ctx.translate(s.x, s.y + bob);

    // shadow
    ctx.fillStyle = "rgba(0,0,0,0.35)";
    ctx.beginPath();
    ctx.ellipse(0, e.r * 0.8, e.r * 0.9, e.r * 0.35, 0, 0, Math.PI * 2);
    ctx.fill();

    var bodyColor = e.hitFlash > 0 ? "#ffffff" : (e.kind === "brute" ? "#6b3f8f" : "#4b2f6b");
    var glowColor = e.kind === "brute" ? "#b06bff" : "#8f6bd6";

    // aura
    var g = ctx.createRadialGradient(0, 0, 0, 0, 0, e.r * 2.4);
    g.addColorStop(0, "rgba(143,107,214,0.28)");
    g.addColorStop(1, "rgba(143,107,214,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, e.r * 2.4, 0, Math.PI * 2);
    ctx.fill();

    // body
    ctx.fillStyle = bodyColor;
    ctx.beginPath();
    ctx.moveTo(-e.r, e.r);
    ctx.quadraticCurveTo(-e.r * 1.05, -e.r * 1.3, 0, -e.r * 1.35);
    ctx.quadraticCurveTo(e.r * 1.05, -e.r * 1.3, e.r, e.r);
    ctx.closePath();
    ctx.fill();

    // eyes
    ctx.fillStyle = "#ff5b5b";
    ctx.beginPath();
    ctx.arc(-e.r * 0.34, -e.r * 0.35, 2.6, 0, Math.PI * 2);
    ctx.arc(e.r * 0.34, -e.r * 0.35, 2.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(255,91,91,0.35)";
    ctx.beginPath();
    ctx.arc(0, -e.r * 0.35, e.r * 0.7, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();

    // hp bar
    if (e.hp < e.maxHp) {
      var bw2 = e.r * 2;
      var hpFrac = clamp(e.hp / e.maxHp, 0, 1);
      ctx.fillStyle = "rgba(0,0,0,0.6)";
      ctx.fillRect(s.x - bw2 / 2, s.y - e.r * 1.9, bw2, 4);
      ctx.fillStyle = hpFrac > 0.4 ? "#c74b8f" : "#ff5b5b";
      ctx.fillRect(s.x - bw2 / 2, s.y - e.r * 1.9, bw2 * hpFrac, 4);
    }
  }

  function drawPlayer() {
    var p = G.player;
    var s = worldToScreen(p.x, p.y);
    var bob = p.moving ? Math.sin(p.walkPhase) * 2.2 : Math.sin(p.walkPhase * 0.8) * 0.8;

    ctx.save();
    ctx.translate(s.x, s.y + bob);

    // shadow
    ctx.fillStyle = "rgba(0,0,0,0.32)";
    ctx.beginPath();
    ctx.ellipse(0, PLAYER_RADIUS * 0.95, PLAYER_RADIUS * 0.9, PLAYER_RADIUS * 0.36, 0, 0, Math.PI * 2);
    ctx.fill();

    // hurt flash ring
    if (p.hurtFlash > 0) {
      ctx.strokeStyle = "rgba(217,75,75," + (p.hurtFlash * 0.8) + ")";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, PLAYER_RADIUS + 6 + (1 - p.hurtFlash) * 8, 0, Math.PI * 2);
      ctx.stroke();
    }

    // body
    var blink = p.invuln > 0 && Math.floor(p.invuln * 18) % 2 === 0;
    ctx.globalAlpha = blink ? 0.42 : 1;
    ctx.fillStyle = "#e8d5a8";
    ctx.beginPath();
    ctx.arc(0, 0, PLAYER_RADIUS, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#c9b48a";
    ctx.beginPath();
    ctx.arc(0, PLAYER_RADIUS * 0.35, PLAYER_RADIUS * 0.82, 0, Math.PI);
    ctx.fill();
    ctx.globalAlpha = 1;

    // facing eye dot
    ctx.fillStyle = "#2a2118";
    var ex = Math.cos(p.facing) * PLAYER_RADIUS * 0.45;
    var ey = Math.sin(p.facing) * PLAYER_RADIUS * 0.45;
    ctx.beginPath();
    ctx.arc(ex, ey, 3.2, 0, Math.PI * 2);
    ctx.fill();

    // swing arc
    if (p.swingTimer > 0) {
      var prog = 1 - (p.swingTimer / 0.18);
      var a0 = p.facing - SWING_ARC / 2;
      var a1 = a0 + SWING_ARC * clamp(prog * 1.35, 0, 1);
      ctx.strokeStyle = "rgba(255,180,100," + (0.9 - prog * 0.55) + ")";
      ctx.lineWidth = 6 - prog * 3;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.arc(0, 0, SWING_RANGE * 0.82, a0, a1);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawParticles() {
    for (var i = 0; i < G.particles.length; i++) {
      var pt = G.particles[i];
      var s = worldToScreen(pt.x, pt.y);
      var a = clamp(pt.life / pt.maxLife, 0, 1);
      ctx.globalAlpha = a;
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(s.x, s.y, pt.size * a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    ctx.textAlign = "center";
    ctx.font = "600 13px ui-monospace, monospace";
    for (var j = 0; j < G.floaters.length; j++) {
      var fl = G.floaters[j];
      var sf = worldToScreen(fl.x, fl.y);
      ctx.globalAlpha = clamp(fl.life / 1.1, 0, 1);
      ctx.fillStyle = fl.color;
      ctx.fillText(fl.text, sf.x, sf.y);
    }
    ctx.globalAlpha = 1;
  }

  function drawLighting() {
    var dark = darkness();
    if (dark <= 0.01) return;

    // radial light around the player (torch radius shrinks at night)
    var p = G.player;
    var s = worldToScreen(p.x, p.y);
    var radius = lerp(300, 170, dark);

    ctx.save();
    ctx.fillStyle = "rgba(4,5,12," + (dark * 0.92) + ")";
    ctx.fillRect(0, 0, W, H);

    ctx.globalCompositeOperation = "destination-out";
    var grad = ctx.createRadialGradient(s.x, s.y, radius * 0.25, s.x, s.y, radius);
    grad.addColorStop(0, "rgba(0,0,0,1)");
    grad.addColorStop(0.65, "rgba(0,0,0,0.75)");
    grad.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(s.x, s.y, radius, 0, Math.PI * 2);
    ctx.fill();

    // campfire light cuts through darkness
    for (var i = 0; i < G.campfires.length; i++) {
      var cf = G.campfires[i];
      var cs = worldToScreen(cf.x, cf.y);
      var cr = CAMPFIRE_LIGHT_RADIUS + Math.sin(G.t * 6 + cf.t) * 4;
      var cg = ctx.createRadialGradient(cs.x, cs.y, cr * 0.2, cs.x, cs.y, cr);
      cg.addColorStop(0, "rgba(0,0,0,1)");
      cg.addColorStop(0.7, "rgba(0,0,0,0.82)");
      cg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.arc(cs.x, cs.y, cr, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // warm torch tint
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    var warm = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, radius * 0.7);
    warm.addColorStop(0, "rgba(255,150,60," + (0.13 * dark) + ")");
    warm.addColorStop(1, "rgba(255,150,60,0)");
    ctx.fillStyle = warm;
    ctx.beginPath();
    ctx.arc(s.x, s.y, radius * 0.7, 0, Math.PI * 2);
    ctx.fill();

    // campfire warm tint
    for (var j = 0; j < G.campfires.length; j++) {
      var cf2 = G.campfires[j];
      var cs2 = worldToScreen(cf2.x, cf2.y);
      var cr2 = CAMPFIRE_LIGHT_RADIUS * 0.75;
      var wg = ctx.createRadialGradient(cs2.x, cs2.y, 0, cs2.x, cs2.y, cr2);
      wg.addColorStop(0, "rgba(255,140,50," + (0.16 * dark) + ")");
      wg.addColorStop(1, "rgba(255,120,40,0)");
      ctx.fillStyle = wg;
      ctx.beginPath();
      ctx.arc(cs2.x, cs2.y, cr2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // ---------------------------------------------------------------- HUD
  function bar(x, y, w, h, frac, color, bg) {
    ctx.fillStyle = bg || "rgba(0,0,0,0.55)";
    roundRect(x - 2, y - 2, w + 4, h + 4, 5);
    ctx.fill();
    ctx.fillStyle = color;
    roundRect(x, y, Math.max(0, w * clamp(frac, 0, 1)), h, 3);
    ctx.fill();
  }

  function roundRect(x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function drawHUD() {
    var p = G.player;

    // ---- top-left vitals panel
    ctx.save();
    ctx.fillStyle = "rgba(8,10,14,0.72)";
    roundRect(14, 14, 286, 108, 10);
    ctx.fill();
    ctx.strokeStyle = "rgba(255,154,60,0.22)";
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.font = "600 10px ui-monospace, monospace";
    ctx.textAlign = "left";
    ctx.fillStyle = "#a89f8c";
    ctx.fillText("HEALTH", 26, 34);
    ctx.fillText("HUNGER", 26, 62);

    var hpFrac = p.hp / p.maxHp;
    bar(26, 39, 262, 11, hpFrac, hpFrac > 0.55 ? "#4fbf6a" : hpFrac > 0.25 ? "#e0a13a" : "#d94b4b");
    var hungerFrac = p.hunger / p.maxHunger;
    bar(26, 67, 262, 11, hungerFrac, hungerFrac > 0.5 ? "#e0a13a" : hungerFrac > 0.2 ? "#d98b3a" : "#d94b4b");

    ctx.fillStyle = "#f4ecd8";
    ctx.font = "600 11px ui-monospace, monospace";
    ctx.textAlign = "right";
    ctx.fillText(Math.ceil(p.hp) + " / " + p.maxHp, 288, 49);
    ctx.fillText(Math.ceil(p.hunger) + " / " + p.maxHunger, 288, 77);

    ctx.textAlign = "left";
    ctx.fillStyle = "#7f7668";
    ctx.font = "600 9px ui-monospace, monospace";
    ctx.fillText("E GATHER  SPACE SWING  Q EAT  B CAMPFIRE(5)  V WALL(2)", 26, 98);
    ctx.restore();

    // ---- inventory panel
    ctx.save();
    ctx.fillStyle = "rgba(8,10,14,0.72)";
    roundRect(14, 128, 286, 76, 10);
    ctx.fill();
    ctx.strokeStyle = "rgba(255,154,60,0.22)";
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.textAlign = "left";
    ctx.fillStyle = "#ff9a3c";
    ctx.font = "700 10px ui-monospace, monospace";
    ctx.fillText("INVENTORY", 26, 146);

    function invItem(x, y, label, value, color) {
      ctx.fillStyle = "#a89f8c";
      ctx.font = "600 10px ui-monospace, monospace";
      ctx.fillText(label, x, y);
      ctx.fillStyle = color;
      ctx.font = "700 13px ui-monospace, monospace";
      ctx.fillText(String(value), x, y + 16);
    }

    invItem(26, 164, "WOOD", p.wood, "#c9a06a");
    invItem(86, 164, "FOOD", p.food, "#e0607a");
    invItem(146, 164, "CAMPFIRES", G.campfires.length, "#ff9a3c");
    invItem(228, 164, "WALLS", G.walls.length, "#b08a5a");
    ctx.restore();

    // ---- top-right day / time panel
    ctx.save();
    ctx.fillStyle = "rgba(8,10,14,0.72)";
    roundRect(W - 214, 14, 200, 78, 10);
    ctx.fill();
    ctx.strokeStyle = "rgba(255,154,60,0.22)";
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.textAlign = "right";
    ctx.font = "600 10px ui-monospace, monospace";
    ctx.fillStyle = "#a89f8c";
    ctx.fillText("DAY", W - 26, 34);
    ctx.font = "700 26px ui-monospace, monospace";
    ctx.fillStyle = "#f4ecd8";
    ctx.fillText(String(G.day), W - 26, 60);

    // time-of-day ring
    var cx = W - 176, cy = 50, rr = 20;
    ctx.beginPath();
    ctx.arc(cx, cy, rr, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(255,255,255,0.12)";
    ctx.lineWidth = 5;
    ctx.stroke();
    var prog = G.timeInCycle / CYCLE;
    ctx.beginPath();
    ctx.arc(cx, cy, rr, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * prog);
    ctx.strokeStyle = isNight() ? "#8f6bd6" : "#ffb066";
    ctx.lineWidth = 5;
    ctx.lineCap = "round";
    ctx.stroke();
    ctx.fillStyle = isNight() ? "#b9a4e8" : "#ffd08a";
    ctx.font = "10px ui-monospace, monospace";
    ctx.textAlign = "center";
    ctx.fillText(isNight() ? "NIGHT" : "DAY", cx, cy + 4);

    ctx.textAlign = "right";
    ctx.fillStyle = "#a89f8c";
    ctx.font = "600 10px ui-monospace, monospace";
    ctx.fillText("SCORE", W - 26, 78);
    ctx.fillStyle = "#ff9a3c";
    ctx.font = "700 15px ui-monospace, monospace";
    ctx.fillText(String(computeScore()), W - 62, 78);
    ctx.restore();

    // ---- message toast
    if (G.messageTimer > 0) {
      var a = clamp(G.messageTimer, 0, 1);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.textAlign = "center";
      ctx.font = "600 16px ui-monospace, monospace";
      var tw = ctx.measureText(G.message).width;
      ctx.fillStyle = "rgba(8,10,14,0.8)";
      roundRect(W / 2 - tw / 2 - 18, 108, tw + 36, 38, 9);
      ctx.fill();
      ctx.strokeStyle = "rgba(255,154,60,0.3)";
      ctx.stroke();
      ctx.fillStyle = "#f4ecd8";
      ctx.fillText(G.message, W / 2, 132);
      ctx.restore();
    }

    // ---- gather prompt
    var near = nearestTree(56) || nearestBush(46);
    if (near) {
      var s = worldToScreen(near.x, near.y);
      var label = near.wood !== undefined ? "[E] chop wood" : "[E] pick berries";
      ctx.save();
      ctx.textAlign = "center";
      ctx.font = "600 11px ui-monospace, monospace";
      var lw = ctx.measureText(label).width;
      ctx.fillStyle = "rgba(8,10,14,0.78)";
      roundRect(s.x - lw / 2 - 8, s.y - near.r - 34, lw + 16, 20, 5);
      ctx.fill();
      ctx.fillStyle = "#ffd08a";
      ctx.fillText(label, s.x, s.y - near.r - 20);
      ctx.restore();
    }

    // ---- build preview hint
    var buildHint = "B campfire (" + CAMPFIRE_COST + " wood)  V wall (" + WALL_COST + " wood)";
    if (buildCd > 0.05) buildHint = "placing...";
    ctx.save();
    ctx.textAlign = "center";
    ctx.font = "600 10px ui-monospace, monospace";
    var bwHint = ctx.measureText(buildHint).width;
    ctx.fillStyle = "rgba(8,10,14,0.6)";
    roundRect(W / 2 - bwHint / 2 - 10, H - 32, bwHint + 20, 20, 6);
    ctx.fill();
    ctx.fillStyle = "rgba(244,236,216,0.8)";
    ctx.fillText(buildHint, W / 2, H - 18);
    ctx.restore();

    // ---- night vignette warning
    if (isNight()) {
      ctx.save();
      var g = ctx.createRadialGradient(W / 2, H / 2, H * 0.32, W / 2, H / 2, H * 0.78);
      g.addColorStop(0, "rgba(80,30,120,0)");
      g.addColorStop(1, "rgba(80,30,120,0.22)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }
  }

  // ---------------------------------------------------------------- render
  function render() {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, W, H);

    if (!G) return;

    var sx = 0, sy = 0;
    if (G.shake && G.shake > 0.2) {
      sx = rand(-G.shake, G.shake);
      sy = rand(-G.shake, G.shake);
    }
    ctx.save();
    ctx.translate(sx, sy);

    drawGround();

    // depth sort: rocks, bushes, trees, player, enemies by y
    var drawables = [];
    for (var i = 0; i < G.rocks.length; i++) drawables.push({ y: G.rocks[i].y, kind: "rock", o: G.rocks[i] });
    for (var j = 0; j < G.bushes.length; j++) drawables.push({ y: G.bushes[j].y, kind: "bush", o: G.bushes[j] });
    for (var k = 0; k < G.trees.length; k++) drawables.push({ y: G.trees[k].y, kind: "tree", o: G.trees[k] });
    for (var cf = 0; cf < G.campfires.length; cf++) drawables.push({ y: G.campfires[cf].y, kind: "campfire", o: G.campfires[cf] });
    for (var wl = 0; wl < G.walls.length; wl++) drawables.push({ y: G.walls[wl].y, kind: "wall", o: G.walls[wl] });
    for (var m = 0; m < G.enemies.length; m++) drawables.push({ y: G.enemies[m].y, kind: "enemy", o: G.enemies[m] });
    drawables.push({ y: G.player.y, kind: "player", o: G.player });

    drawables.sort(function (a, b) { return a.y - b.y; });

    for (var n = 0; n < drawables.length; n++) {
      var d = drawables[n];
      if (d.kind === "rock") drawRock(d.o);
      else if (d.kind === "bush") drawBush(d.o);
      else if (d.kind === "tree") drawTree(d.o);
      else if (d.kind === "campfire") drawCampfire(d.o);
      else if (d.kind === "wall") drawWall(d.o);
      else if (d.kind === "enemy") drawEnemy(d.o);
      else if (d.kind === "player") drawPlayer();
    }

    drawParticles();
    drawLighting();
    ctx.restore();

    drawHUD();
  }

  // ---------------------------------------------------------------- loop
  var last = 0;
  var acc = 0;
  var FIXED = 1 / 60;

  function frame(ts) {
    if (!last) last = ts;
    var dt = Math.min(0.05, (ts - last) / 1000);
    last = ts;

    if (state === "playing") {
      acc += dt;
      var guard = 0;
      while (acc >= FIXED && guard < 5) {
        update(FIXED);
        acc -= FIXED;
        guard++;
        if (state !== "playing") break;
      }
      if (gatherCd > 0) gatherCd -= dt;
      if (eatCd > 0) eatCd -= dt;
      if (buildCd > 0) buildCd -= dt;
    } else if (G) {
      // keep ambient animation alive on the death screen
      G.t += dt;
    }

    render();
    requestAnimationFrame(frame);
  }

  // initial menu backdrop: a static-ish world so the menu isn't empty
  newGame();
  render();
  requestAnimationFrame(frame);
})();
</script>
</body>
</html>
`;

mkdirSync(OUT_DIR, { recursive: true });
writeFileSync(OUT_FILE, html, "utf8");

const bytes = Buffer.byteLength(html, "utf8");
console.log("wrote " + OUT_FILE + " (" + bytes + " bytes, " + (bytes / 1024).toFixed(1) + " KB)");
if (bytes <= 10 * 1024) {
  console.error("ERROR: output is smaller than 10 KB");
  process.exit(1);
}
