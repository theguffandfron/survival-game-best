#!/usr/bin/env node
/**
 * Duskfall: Last Light — build script.
 *
 * A dependency-free Node (>=22) TypeScript program that emits a single
 * self-contained browser game: out/index.html (inline CSS + inline JS,
 * no external assets). Run with `node main.ts`.
 */

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const SCRIPT_DIR = dirname(fileURLToPath(import.meta.url));
const ENV_OUT_DIR = process.env.MAKEFUN_OUTPUT_DIR;
const OUT_DIR = ENV_OUT_DIR ? ENV_OUT_DIR : join(SCRIPT_DIR, "out");
const OUT_FILE = join(OUT_DIR, "index.html");

/* ------------------------------------------------------------------ */
/* Styles                                                              */
/* ------------------------------------------------------------------ */

const STYLES = `
:root{
  --ink:#ece5d3;
  --dim:#98a08d;
  --amber:#f0a44a;
  --blood:#d2453f;
  --moss:#8fc47a;
  --card:linear-gradient(180deg,rgba(18,24,22,.82),rgba(9,13,13,.72));
  --edge:rgba(240,220,180,.14);
}
*{box-sizing:border-box;}
html,body{margin:0;height:100%;background:#05070c;overflow:hidden;}
body{
  font-family:"Iowan Old Style","Palatino Linotype",Palatino,Georgia,ui-serif,serif;
  color:var(--ink);
  -webkit-font-smoothing:antialiased;
  user-select:none;
}
#game{position:fixed;inset:0;display:block;width:100%;height:100%;}
#ui{position:fixed;inset:0;pointer-events:none;z-index:5;transition:opacity .3s ease;}
body.overlaying #ui{opacity:1;}
body.overlaying #hud, body.overlaying #inv, body.overlaying #log, body.overlaying #help, body.overlaying #prompt{opacity:0;}
body.overlaying #game{filter:saturate(.55) brightness(.5) blur(1px);}

.card{
  background:var(--card);
  border:1px solid var(--edge);
  border-radius:14px;
  backdrop-filter:blur(10px);
  -webkit-backdrop-filter:blur(10px);
  box-shadow:0 16px 40px rgba(0,0,0,.45), inset 0 1px 0 rgba(255,255,255,.05);
}

/* ---------- top bar ---------- */
#hud{position:absolute;top:16px;left:16px;right:16px;display:flex;gap:10px;align-items:stretch;transition:opacity .3s;}
body.overlaying #hud{opacity:0;}
.titlecard{padding:10px 16px;display:flex;align-items:center;}
.brand{
  font-size:15px;letter-spacing:.34em;text-transform:uppercase;line-height:1.1;
  color:#f4ecd8;text-shadow:0 2px 10px rgba(240,164,74,.35);
}
.brand span{display:block;font-size:9px;letter-spacing:.42em;color:var(--amber);opacity:.85;margin-top:4px;}

.statcard{padding:10px 14px;flex:1 1 320px;max-width:430px;display:flex;flex-direction:column;gap:8px;}
.bar{position:relative;height:16px;border-radius:8px;background:rgba(255,255,255,.07);overflow:hidden;box-shadow:inset 0 1px 3px rgba(0,0,0,.6);}
.bar .fill{position:absolute;inset:0;width:100%;transform-origin:left center;transition:width .16s linear,background .3s;}
.bar.hp .fill{background:linear-gradient(90deg,#8d1f1c,#e25147 60%,#ff8a6b);}
.bar.hunger .fill{background:linear-gradient(90deg,#7a4a12,#e09a34 60%,#ffd27a);}
.bar .cap{position:absolute;left:9px;top:50%;transform:translateY(-50%);font-size:8.5px;letter-spacing:.22em;text-transform:uppercase;color:rgba(255,255,255,.72);font-family:ui-monospace,SFMono-Regular,Menlo,monospace;}
.bar .num{position:absolute;right:8px;top:50%;transform:translateY(-50%);font-size:10px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;color:#fff;opacity:.85;}

.daycard{padding:9px 16px 10px;text-align:center;min-width:118px;}
.daycard b{display:block;font-size:15px;letter-spacing:.08em;}
.daycard span{display:block;font-size:9px;letter-spacing:.3em;text-transform:uppercase;color:var(--dim);margin-top:3px;}
.daycard.dusk span{color:var(--amber);}
.daycard.night span{color:#8fa8ff;}

/* sun / moon dial showing progress through the 42s cycle */
.dial{
  position:relative;width:38px;height:38px;border-radius:50%;margin:0 auto 6px;
  box-shadow:inset 0 0 0 1px rgba(255,255,255,.14), 0 0 14px rgba(0,0,0,.5);
  transition:background .25s linear;
}
.dial::after{
  content:"";position:absolute;inset:9px;border-radius:50%;
  background:rgba(8,11,13,.92);box-shadow:inset 0 0 6px rgba(0,0,0,.8);
}
.dial .hand{position:absolute;inset:0;transform-origin:50% 50%;transition:transform .2s linear;}
.dial .hand::before{
  content:"";position:absolute;left:50%;top:-1px;width:6px;height:6px;border-radius:50%;
  background:#fff8e6;transform:translateX(-50%);
  box-shadow:0 0 9px 2px rgba(255,226,170,.85);
}
.dial.night .hand::before{background:#dfe7ff;box-shadow:0 0 9px 2px rgba(180,200,255,.8);}

.scorecard{padding:10px 18px;text-align:right;min-width:110px;}
.scorecard b{display:block;font-size:20px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;letter-spacing:.02em;color:#ffe9b8;}
.scorecard span{display:block;font-size:9px;letter-spacing:.3em;text-transform:uppercase;color:var(--dim);margin-top:2px;}

/* ---------- inventory ---------- */
#inv{position:absolute;right:16px;top:96px;width:196px;padding:12px 14px 14px;}
#inv h3{margin:0 0 9px;font-size:9px;letter-spacing:.32em;text-transform:uppercase;color:var(--dim);font-weight:400;}
#inv ul{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:7px;}
#inv li{display:flex;align-items:center;gap:9px;font-size:12px;}
#inv li b{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:13px;min-width:26px;text-align:right;color:#fff3d8;}
#inv li i{font-style:normal;color:var(--dim);letter-spacing:.04em;}
.dot{width:9px;height:9px;border-radius:3px;flex:0 0 auto;box-shadow:0 0 10px currentColor;}
.dot.wood{background:#a97b46;color:#a97b46;}
.dot.food{background:#d4453f;color:#d4453f;}
.dot.fire{background:#f0972f;color:#f0972f;}
.dot.wall{background:#8a6b4a;color:#8a6b4a;}
.dot.kill{background:#8d7bdd;color:#8d7bdd;}
.costs{margin-top:11px;padding-top:10px;border-top:1px solid rgba(255,255,255,.08);display:flex;flex-direction:column;gap:6px;font-size:11px;color:var(--dim);}
.costs span{display:flex;align-items:center;gap:7px;}
.costs em{font-style:normal;color:var(--amber);margin-left:auto;font-family:ui-monospace,monospace;font-size:10px;}

kbd{
  display:inline-block;padding:1px 5px;border-radius:4px;font-size:10px;line-height:1.5;
  font-family:ui-monospace,SFMono-Regular,Menlo,monospace;
  background:rgba(255,255,255,.09);border:1px solid rgba(255,255,255,.16);
  border-bottom-width:2px;color:#f6efdd;
}

/* ---------- help + log ---------- */
#help{
  position:absolute;left:50%;bottom:14px;transform:translateX(-50%);
  display:flex;flex-wrap:wrap;gap:6px 14px;justify-content:center;align-items:center;
  padding:9px 16px;font-size:11px;color:var(--dim);max-width:calc(100vw - 32px);
}
#help span{display:flex;align-items:center;gap:5px;white-space:nowrap;}
    #log{position:absolute;left:18px;bottom:74px;display:flex;flex-direction:column;gap:5px;max-width:46ch;}
#log div{
  font-size:12px;color:#f4ebd5;letter-spacing:.01em;
  text-shadow:0 1px 8px rgba(0,0,0,.95), 0 0 18px rgba(0,0,0,.7);
  border-left:2px solid rgba(240,164,74,.75);padding-left:9px;
  animation:slideIn .28s ease-out;
}
@keyframes slideIn{from{opacity:0;transform:translateX(-8px);}to{opacity:1;transform:none;}}
#prompt{
  position:absolute;left:50%;bottom:96px;transform:translateX(-50%);
  font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:#ffe6b0;
  background:rgba(6,9,14,.72);border:1px solid rgba(240,164,74,.3);border-radius:999px;
  padding:6px 15px;opacity:0;transition:opacity .15s;white-space:nowrap;
}
#prompt.on{opacity:1;}

/* ---------- overlays ---------- */
.overlay{
  position:fixed;inset:0;z-index:20;display:flex;align-items:center;justify-content:center;
  background:radial-gradient(130% 100% at 50% 26%,rgba(6,9,14,.42),rgba(2,3,6,.88) 72%);
  backdrop-filter:blur(1.5px) saturate(.85);-webkit-backdrop-filter:blur(1.5px) saturate(.85);
  padding:24px;overflow:auto;
}
.overlay.hidden{display:none;}
.panel{
  width:min(660px,100%);text-align:center;
  background:linear-gradient(180deg,rgba(26,33,30,.92),rgba(9,12,13,.96));
  border:1px solid rgba(240,220,180,.22);border-radius:22px;
  padding:30px 32px 24px;
  box-shadow:0 1px 0 rgba(255,245,220,.1) inset, 0 -1px 0 rgba(0,0,0,.6) inset,
             0 48px 110px rgba(0,0,0,.85), 0 0 0 1px rgba(0,0,0,.5),
             0 0 90px rgba(233,169,79,.07);
  position:relative;
}
.panel::before{
  content:"";position:absolute;inset:0;border-radius:22px;pointer-events:none;
  background:radial-gradient(90% 60% at 50% 108%,rgba(240,164,74,.16),transparent 70%);
}
.eyebrow{margin:0 0 12px;font-size:9.5px;letter-spacing:.44em;text-transform:uppercase;color:var(--amber);opacity:.95;}
.panel h1{
  margin:0;font-size:clamp(38px,6.4vw,58px);line-height:.95;letter-spacing:.13em;
  text-transform:uppercase;font-weight:400;
  background:linear-gradient(180deg,#fff8e8 16%,#eec078 88%);
  -webkit-background-clip:text;background-clip:text;color:transparent;
  filter:drop-shadow(0 8px 30px rgba(240,164,74,.42));
}
.panel h1 span{display:block;font-size:.4em;letter-spacing:.42em;margin-top:11px;background:none;-webkit-text-fill-color:#cfc2a4;}
.lede{margin:16px auto 18px;max-width:46ch;font-size:13px;line-height:1.62;color:#bdbdaa;}

/* controls grid: fixed key column so every label starts on the same x */
.keys{
  display:grid;grid-template-columns:1fr 1fr;gap:7px 16px;text-align:left;
  margin:0 auto 18px;max-width:520px;font-size:11.5px;color:#b3b8a6;
}
.keys div{
  display:flex;align-items:center;gap:9px;padding:5px 8px;border-radius:8px;
  background:rgba(255,255,255,.028);
}
.keys .kw{flex:0 0 92px;display:flex;gap:3px;align-items:center;}
.keys .kw kbd{min-width:19px;text-align:center;padding:1px 4px;}
.keys .kw.wide kbd{min-width:15px;padding:1px 3px;font-size:10px;}
.keys i{font-style:normal;line-height:1.3;}

button{
  pointer-events:auto;cursor:pointer;font-family:inherit;
  font-size:12px;letter-spacing:.26em;text-transform:uppercase;
  padding:13px 30px;border-radius:999px;color:#1a1206;
  background:linear-gradient(180deg,#ffd9a0,#e9a94f);
  border:1px solid rgba(255,235,200,.55);
  box-shadow:0 10px 30px rgba(233,169,79,.28), inset 0 1px 0 rgba(255,255,255,.6);
  transition:transform .12s,box-shadow .2s,filter .2s;
}
button:hover{transform:translateY(-1px);filter:brightness(1.06);box-shadow:0 16px 38px rgba(233,169,79,.36);}
button:active{transform:translateY(1px);}
.foot{margin:12px 0 0;font-size:10.5px;letter-spacing:.2em;text-transform:uppercase;color:#868d7b;}
.foot kbd{vertical-align:middle;}
.finalscore{margin:6px 0 0;}
.finalscore b{
  display:block;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;
  font-size:clamp(46px,9vw,72px);line-height:1;color:#ffe9b8;
  text-shadow:0 0 40px rgba(240,164,74,.4);
}
.finalscore span{font-size:9px;letter-spacing:.4em;text-transform:uppercase;color:var(--dim);}
.breakdown{
  margin:18px auto 4px;max-width:380px;display:flex;flex-direction:column;gap:6px;
  font-size:12px;color:#b7b7a4;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;
}
.breakdown div{display:flex;justify-content:space-between;border-bottom:1px dotted rgba(255,255,255,.12);padding-bottom:5px;}
.breakdown div b{color:#ffe9b8;font-weight:400;}

@media (max-width:720px){
  .keys{grid-template-columns:1fr;}
  #inv{top:auto;bottom:120px;right:10px;width:150px;padding:9px 10px;}
  #help{font-size:10px;gap:4px 9px;padding:7px 10px;}
  #log{bottom:150px;max-width:60vw;}
  .panel{padding:24px 18px 20px;border-radius:16px;}
  .statcard{flex-basis:200px;}
  .brand{font-size:12px;letter-spacing:.24em;}
}
`;

/* ------------------------------------------------------------------ */
/* Markup                                                              */
/* ------------------------------------------------------------------ */

const MARKUP = `
<canvas id="game"></canvas>

<div id="ui">
  <div id="hud">
    <div class="card titlecard">
      <div class="brand">Duskfall<span>last light</span></div>
    </div>
    <div class="card statcard">
      <div class="bar hp"><div class="fill" id="hpFill"></div><span class="cap">health</span><span class="num" id="hpText">100</span></div>
      <div class="bar hunger"><div class="fill" id="hungerFill"></div><span class="cap">hunger</span><span class="num" id="hungerText">100</span></div>
    </div>
    <div class="card daycard" id="dayCard">
      <div class="dial" id="dial"><div class="hand" id="dialHand"></div></div>
      <b id="dayLabel">Day 1</b>
      <span id="phaseLabel">Dawn</span>
    </div>
    <div class="card scorecard">
      <b id="scoreLabel">0</b>
      <span>score</span>
    </div>
  </div>

  <aside id="inv" class="card">
    <h3>Pack</h3>
    <ul>
      <li><span class="dot wood"></span><b id="woodVal">0</b><i>wood</i></li>
      <li><span class="dot food"></span><b id="foodVal">0</b><i>food</i></li>
      <li><span class="dot fire"></span><b id="fireVal">0</b><i>campfires</i></li>
      <li><span class="dot wall"></span><b id="wallVal">0</b><i>walls</i></li>
      <li><span class="dot kill"></span><b id="killVal">0</b><i>shades felled</i></li>
    </ul>
    <div class="costs">
      <span><kbd>B</kbd> campfire <em>5 wood</em></span>
      <span><kbd>V</kbd> wall <em>2 wood</em></span>
    </div>
  </aside>

  <div id="log"></div>
  <div id="prompt"></div>

  <div id="help" class="card">
    <span><kbd>WASD</kbd><kbd>&#8593;&#8592;&#8595;&#8594;</kbd> move</span>
    <span><kbd>E</kbd> chop / pick</span>
    <span><kbd>F</kbd> eat</span>
    <span><kbd>Space</kbd> attack</span>
    <span><kbd>B</kbd> campfire &mdash; 5 wood</span>
    <span><kbd>V</kbd> wall &mdash; 2 wood</span>
    <span><kbd>P</kbd> pause</span>
  </div>
</div>

<section id="start" class="overlay">
  <div class="panel">
    <p class="eyebrow">one fire &middot; one night at a time</p>
    <h1>Duskfall<span>Last Light</span></h1>
    <p class="lede">The wood is cold and the dark has teeth. Gather what you can, keep a fire burning, and try to see the sun come up again.</p>
    <div class="keys">
      <div><span class="kw"><kbd>WASD</kbd></span><i>move through the wood</i></div>
      <div><span class="kw"><kbd>E</kbd></span><i>chop trees, pick berries</i></div>
      <div><span class="kw wide"><kbd>&#8593;</kbd><kbd>&#8595;</kbd><kbd>&#8592;</kbd><kbd>&#8594;</kbd></span><i>move (arrow keys)</i></div>
      <div><span class="kw"><kbd>Space</kbd></span><i>swing your blade</i></div>
      <div><span class="kw"><kbd>F</kbd></span><i>eat food, fill hunger</i></div>
      <div><span class="kw"><kbd>B</kbd></span><i>campfire &mdash; 5 wood</i></div>
      <div><span class="kw"><kbd>P</kbd></span><i>pause the world</i></div>
      <div><span class="kw"><kbd>V</kbd></span><i>wooden wall &mdash; 2 wood</i></div>
    </div>
    <button id="startBtn">Enter the wood</button>
    <p class="foot">or press <kbd>Enter</kbd></p>
  </div>
</section>

<section id="over" class="overlay hidden">
  <div class="panel">
    <p class="eyebrow">the light went out</p>
    <h1>You did not<span>see the dawn</span></h1>
    <p class="lede" id="deathLine">The shades took you in the dark.</p>
    <div class="finalscore"><b id="finalScore">0</b><span>final score</span></div>
    <div id="breakdown" class="breakdown"></div>
    <p class="foot" id="bestLine"></p>
    <button id="restartBtn">Try again</button>
    <p class="foot">press <kbd>R</kbd> or <kbd>Enter</kbd></p>
  </div>
</section>
`;

/* ------------------------------------------------------------------ */
/* Game source (inlined as a classic script)                           */
/* ------------------------------------------------------------------ */

const GAME = `
(function () {
  "use strict";

  /* ================= constants ================= */

  var WORLD_W = 2600;
  var WORLD_H = 1900;
  var DAY_LENGTH = 42;          // seconds for a full day/night cycle
  var MAX_ENEMIES = 16;
  var TAU = Math.PI * 2;
  var TREE_COUNT = 150;
  var BUSH_COUNT = 46;
  var ROCK_COUNT = 58;

  /* ================= dom ================= */

  var canvas = document.getElementById("game");
  var ctx = canvas.getContext("2d");
  var lightCv = document.createElement("canvas");
  var lctx = lightCv.getContext("2d");

  var vw = 960, vh = 600, dpr = 1;

  var el = {
    hpFill: document.getElementById("hpFill"),
    hpText: document.getElementById("hpText"),
    hungerFill: document.getElementById("hungerFill"),
    hungerText: document.getElementById("hungerText"),
    dayCard: document.getElementById("dayCard"),
    dial: document.getElementById("dial"),
    dialHand: document.getElementById("dialHand"),
    dayLabel: document.getElementById("dayLabel"),
    phaseLabel: document.getElementById("phaseLabel"),
    scoreLabel: document.getElementById("scoreLabel"),
    woodVal: document.getElementById("woodVal"),
    foodVal: document.getElementById("foodVal"),
    fireVal: document.getElementById("fireVal"),
    wallVal: document.getElementById("wallVal"),
    killVal: document.getElementById("killVal"),
    log: document.getElementById("log"),
    prompt: document.getElementById("prompt"),
    start: document.getElementById("start"),
    over: document.getElementById("over"),
    deathLine: document.getElementById("deathLine"),
    finalScore: document.getElementById("finalScore"),
    breakdown: document.getElementById("breakdown"),
    bestLine: document.getElementById("bestLine"),
    startBtn: document.getElementById("startBtn"),
    restartBtn: document.getElementById("restartBtn")
  };

  /* ================= helpers ================= */

  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function rndInt(a, b) { return Math.floor(a + Math.random() * (b - a + 1)); }
  function dist2(ax, ay, bx, by) { var dx = ax - bx, dy = ay - by; return dx * dx + dy * dy; }
  function dist(ax, ay, bx, by) { return Math.sqrt(dist2(ax, ay, bx, by)); }
  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
  function fmt(n) { return String(Math.floor(n)).replace(/\\B(?=(\\d{3})+(?!\\d))/g, ","); }
  function smooth(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function angleDelta(a, b) {
    var d = (a - b) % TAU;
    if (d > Math.PI) d -= TAU;
    if (d < -Math.PI) d += TAU;
    return d;
  }

  /* ================= state ================= */

  var keys = Object.create(null);
  var game = null;
  var paused = false;
  var lastT = null;
  var hudTimer = 0;
  var grassPattern = null;
  var shakeX = 0, shakeY = 0;

  function key(k) { return !!keys[k]; }

  /* ================= world generation ================= */

  function scatter(count, tries, margin, minSep, decorate) {
    var out = [];
    for (var i = 0; i < count; i++) {
      for (var t = 0; t < tries; t++) {
        var x = rnd(margin, WORLD_W - margin);
        var y = rnd(margin, WORLD_H - margin);
        var ok = true;
        for (var j = 0; j < out.length; j++) {
          if (dist2(x, y, out[j].x, out[j].y) < minSep * minSep) { ok = false; break; }
        }
        if (!ok) continue;
        var o = { x: x, y: y };
        if (decorate) decorate(o);
        out.push(o);
        break;
      }
    }
    return out;
  }

  function makeGrass() {
    if (grassPattern) return;
    var c = document.createElement("canvas");
    c.width = 160; c.height = 160;
    var g = c.getContext("2d");
    g.fillStyle = "#1b2a1c";
    g.fillRect(0, 0, 160, 160);
    var i;
    for (i = 0; i < 26; i++) {
      g.fillStyle = "rgba(" + rndInt(22, 38) + "," + rndInt(46, 66) + "," + rndInt(26, 40) + ",0.9)";
      g.beginPath();
      g.ellipse(rnd(0, 160), rnd(0, 160), rnd(8, 26), rnd(6, 18), rnd(0, 3), 0, TAU);
      g.fill();
    }
    for (i = 0; i < 300; i++) {
      var x = rnd(0, 160), y = rnd(0, 160);
      g.strokeStyle = "rgba(" + rndInt(70, 120) + "," + rndInt(120, 160) + "," + rndInt(70, 100) + ",0.22)";
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + rnd(-2, 2), y - rnd(2, 6));
      g.stroke();
    }
    grassPattern = ctx.createPattern(c, "repeat");
  }

  function newGame() {
    var px = WORLD_W * 0.5;
    var py = WORLD_H * 0.5;

    var g = {
      screen: "start",
      t: 0,
      elapsed: 0,
      day: 1,
      dayTime: 0.16 * DAY_LENGTH,
      wood: 0,
      food: 2,
      kills: 0,
      builtFires: 0,
      builtWalls: 0,
      gatheredWood: 0,
      gatheredFood: 0,
      trees: [],
      bushes: [],
      rocks: [],
      fires: [],
      walls: [],
      enemies: [],
      particles: [],
      floaters: [],
      msgs: [],
      spawnTimer: 3,
      shake: 0,
      gatherCd: 0,
      nightOn: false,
      duskOn: false,
      starveT: 0,
      deathCause: "The shades took you in the dark.",
      lastPrompt: "",
      cam: { x: px, y: py },
      player: {
        x: px, y: py, r: 13,
        hp: 100, maxHp: 100,
        hunger: 100, maxHunger: 100,
        speed: 168,
        face: -Math.PI / 2,
        swing: 0, swingCd: 0,
        swingQueued: false,
        hurt: 0, kx: 0, ky: 0,
        step: 0, moving: false,
        nearFire: false
      }
    };

    g.trees = scatter(TREE_COUNT, 30, 100, 76, function (o) {
      o.r = rnd(15, 21);
      o.scale = rnd(0.82, 1.28);
      o.hp = 3;
      o.maxHp = 3;
      o.dead = false;
      o.regrow = 0;
      o.sway = rnd(0, TAU);
      o.shake = 0;
      o.hue = rnd(-12, 12);
    });
    g.bushes = scatter(BUSH_COUNT, 30, 110, 92, function (o) {
      o.r = rnd(11, 15);
      o.berries = 2;
      o.regrow = 0;
      o.shake = 0;
      o.sway = rnd(0, TAU);
    });
    g.rocks = scatter(ROCK_COUNT, 30, 90, 88, function (o) {
      o.r = rnd(13, 25);
      o.rot = rnd(0, TAU);
      o.tone = rndInt(0, 2);
    });

    // keep the starting glade clear so the first seconds are readable
    g.trees = g.trees.filter(function (t) { return dist2(t.x, t.y, px, py) > 150 * 150; });
    g.bushes = g.bushes.filter(function (b) { return dist2(b.x, b.y, px, py) > 140 * 140; });
    g.rocks = g.rocks.filter(function (r) { return dist2(r.x, r.y, px, py) > 140 * 140; });

    game = g;
    return g;
  }

  /* ================= day / night ================= */

  function dayPhase() {
    var t = game.dayTime / DAY_LENGTH;
    if (t < 0.08) return "dawn";
    if (t < 0.58) return "day";
    if (t < 0.74) return "dusk";
    return "night";
  }

  /** 0 = full daylight, 1 = deep night. Drives lighting, spawns and enemy burns. */
  function darkness() {
    var t = (game ? game.dayTime : 0) / DAY_LENGTH;
    if (t < 0.08) return smooth(1 - t / 0.08) * 0.92;
    if (t < 0.58) return 0;
    if (t < 0.76) return smooth((t - 0.58) / 0.18) * 0.93;
    return 0.93 + Math.sin(game.t * 1.7) * 0.008;
  }

  /**
   * How exposed the shades are to daylight (0 sheltered, 1 scorched).
   * Dawn is a real deadline: from the first crack of light they start to
   * wither, and they are gone well before the sun is fully up.
   */
  function sunExposure() {
    var t = (game ? game.dayTime : 0) / DAY_LENGTH;
    if (t < 0.08) return 1 - smooth(t / 0.08) * 0.82;   // dawn: rapid burn-off
    if (t < 0.58) return 0.18;                          // day: lingering stragglers
    if (t < 0.76) return 0.18 - smooth((t - 0.58) / 0.18) * 0.18;
    return 0;
  }

  /* ================= messages ================= */

  /** Force the HUD to refresh on the next frame (inventory changed). */
  function dirtyHud() { hudTimer = 0; }

  function say(text) {
    if (!game) return;
    if (game.msgs.length && game.msgs[game.msgs.length - 1].text === text) {
      game.msgs[game.msgs.length - 1].t = 0;
      return;
    }
    game.msgs.push({ text: text, t: 0 });
    if (game.msgs.length > 4) game.msgs.shift();
  }

  function floater(x, y, text, color) {
    game.floaters.push({ x: x, y: y, text: text, color: color || "#ffe9b8", life: 1.15, max: 1.15 });
  }

  function burst(x, y, color, n, speed) {
    for (var i = 0; i < n; i++) {
      var a = rnd(0, TAU), s = rnd(20, speed || 110);
      game.particles.push({
        x: x, y: y,
        vx: Math.cos(a) * s, vy: Math.sin(a) * s - 20,
        life: rnd(0.3, 0.8), max: 0.8,
        size: rnd(1.5, 3.4), color: color
      });
    }
  }

  /* ================= input ================= */

  function onKeyDown(e) {
    var k = (e.key || "").toLowerCase();
    if (k === " ") k = " ";
    if (e.preventDefault) e.preventDefault();
    if (e.repeat && k !== "e") { keys[k] = true; return; }
    keys[k] = true;

    if (!game) return;
    if (game.screen === "start") {
      if (k === "enter" || k === " ") begin();
      return;
    }
    if (game.screen === "over") {
      if (k === "enter" || k === "r" || k === " ") restart();
      return;
    }
    if (k === "p" || k === "escape") { paused = !paused; say(paused ? "Paused." : "Back to the wood."); return; }
    if (paused) return;
    if (k === "b") placeCampfire();
    else if (k === "v") placeWall();
    else if (k === "f") eatFood();
    else if (k === " ") game.player.swingQueued = true;   // tap-to-swing, not just hold
  }

  function onKeyUp(e) {
    var k = (e.key || "").toLowerCase();
    if (k === " ") k = " ";
    keys[k] = false;
  }

  window.addEventListener("keydown", onKeyDown);
  window.addEventListener("keyup", onKeyUp);
  window.addEventListener("blur", function () { keys = Object.create(null); });

  function axisX() {
    var v = 0;
    if (key("a") || key("arrowleft")) v -= 1;
    if (key("d") || key("arrowright")) v += 1;
    return v;
  }
  function axisY() {
    var v = 0;
    if (key("w") || key("arrowup")) v -= 1;
    if (key("s") || key("arrowdown")) v += 1;
    return v;
  }

  /* ================= flow ================= */

  function begin() {
    newGame();
    game.screen = "play";
    el.start.classList.add("hidden");
    el.over.classList.add("hidden");
    document.body.classList.remove("overlaying");
    paused = false;
    say("Day 1. Gather wood before dusk.");
  }

  function restart() {
    begin();
  }

  function gameOver(cause) {
    if (game.screen === "over") return;
    game.screen = "over";
    game.deathCause = cause;
    var s = scoreOf(game);
    el.deathLine.textContent = cause;
    el.finalScore.textContent = fmt(s);
    var rows = [
      ["Days survived", fmt(Math.max(0, game.day - 1)) + "  (" + Math.floor(game.dayTime) + "s into day " + game.day + ")"],
      ["Wood gathered", fmt(game.gatheredWood)],
      ["Food gathered", fmt(game.gatheredFood)],
      ["Shades felled", fmt(game.kills)],
      ["Structures built", fmt(game.builtFires + game.builtWalls)]
    ];
    var html = "";
    for (var i = 0; i < rows.length; i++) {
      html += "<div><span>" + rows[i][0] + "</span><b>" + rows[i][1] + "</b></div>";
    }
    el.breakdown.innerHTML = html;
    el.bestLine.textContent = "survived " + fmt(Math.round(game.elapsed)) + " seconds";
    el.over.classList.remove("hidden");
    document.body.classList.add("overlaying");
  }

  function scoreOf(g) {
    return Math.floor(
      (g.day - 1) * 150 +
      g.gatheredWood * 7 +
      g.gatheredFood * 9 +
      g.kills * 40 +
      (g.builtFires + g.builtWalls) * 18 +
      g.elapsed * 0.7
    );
  }

  function onNewDay() {
    say("Day " + game.day + " dawns. The shades retreat.");
    game.nightOn = false;
    game.duskOn = false;
    game.dawnWarned = false;
    game.spawnTimer = 3;
  }

  /* ================= interaction ================= */

  function nearestTree(range) {
    var p = game.player, best = null, bd = range;
    for (var i = 0; i < game.trees.length; i++) {
      var t = game.trees[i];
      if (t.dead) continue;
      var d = dist(p.x, p.y, t.x, t.y) - t.r * 0.5;
      if (d < bd) { bd = d; best = t; }
    }
    return best ? { tree: best, d: Math.max(0, bd) } : null;
  }

  function nearestBush(range) {
    var p = game.player, best = null, bd = range;
    for (var i = 0; i < game.bushes.length; i++) {
      var b = game.bushes[i];
      if (b.berries <= 0) continue;
      var d = dist(p.x, p.y, b.x, b.y) - b.r * 0.5;
      if (d < bd) { bd = d; best = b; }
    }
    return best ? { bush: best, d: Math.max(0, bd) } : null;
  }

  function tryGather(dt) {
    var g = game, p = g.player;
    g.gatherCd -= dt;
    if (!key("e")) return;
    if (g.gatherCd > 0) return;

    var t = nearestTree(64);
    var b = nearestBush(62);

    if (t && (!b || t.d <= b.d)) {
      g.gatherCd = 0.34;
      var tree = t.tree;
      tree.hp -= 1;
      tree.shake = 0.28;
      burst(tree.x, tree.y - 30 * tree.scale, "#9a7449", 7, 90);
      g.wood += 1;
      g.gatheredWood += 1;
      dirtyHud();
      floater(tree.x, tree.y - 52 * tree.scale, "+1 wood", "#e6c48d");
      if (tree.hp <= 0) {
        tree.dead = true;
        tree.regrow = 30;
        burst(tree.x, tree.y - 20, "#8a6a43", 16, 150);
        burst(tree.x, tree.y - 60, "#3f6b3a", 14, 120);
        g.shake = Math.max(g.shake, 4);
      }
      return;
    }

    if (b) {
      g.gatherCd = 0.28;
      var bush = b.bush;
      bush.berries -= 1;
      bush.shake = 0.3;
      g.food += 1;
      g.gatheredFood += 1;
      dirtyHud();
      burst(bush.x, bush.y - 6, "#cf3f3a", 8, 80);
      floater(bush.x, bush.y - 32, "+1 food", "#ff9f8a");
      if (bush.berries <= 0) bush.regrow = 22;
    }
  }

  function eatFood() {
    var p = game.player;
    if (game.food <= 0) { say("No food in the pack."); return; }
    if (p.hunger > 96) { say("Not hungry yet."); return; }
    game.food -= 1;
    p.hunger = clamp(p.hunger + 26, 0, 100);
    p.hp = clamp(p.hp + 3, 0, p.maxHp);
    dirtyHud();
    floater(p.x, p.y - 30, "+26 hunger", "#ffd98a");
    say("You eat a handful of berries.");
  }

  function buildSpot(ahead) {
    var p = game.player;
    return { x: p.x + Math.cos(p.face) * ahead, y: p.y + Math.sin(p.face) * ahead };
  }

  /**
   * Find somewhere the player can actually build. Tries the tile in front
   * first, then fans out in a short ring so a fire does not silently fail
   * just because a stump or rock sits in the way.
   */
  function findBuildSpot(radius, snapGrid) {
    var p = game.player;
    var dists = [52, 66, 80, 96];
    var spread = [0, 0.5, -0.5, 1.0, -1.0, 1.6, -1.6, 2.4, -2.4];
    var i, j, s;
    for (i = 0; i < dists.length; i++) {
      for (j = 0; j < spread.length; j++) {
        var a = p.face + spread[j];
        s = { x: p.x + Math.cos(a) * dists[i], y: p.y + Math.sin(a) * dists[i] };
        if (snapGrid) {
          s.x = Math.round(s.x / 40) * 40;
          s.y = Math.round(s.y / 40) * 40;
        }
        if (spotFree(s.x, s.y, radius)) return s;
      }
    }
    return null;
  }

  function spotFree(x, y, radius) {
    var g = game;
    if (x < 40 || y < 40 || x > WORLD_W - 40 || y > WORLD_H - 40) return false;
    for (var i = 0; i < g.trees.length; i++) {
      var t = g.trees[i];
      if (t.dead) continue;
      if (dist2(x, y, t.x, t.y) < Math.pow(radius + t.r * 0.6, 2)) return false;
    }
    for (var j = 0; j < g.rocks.length; j++) {
      var r = g.rocks[j];
      if (dist2(x, y, r.x, r.y) < Math.pow(radius + r.r, 2)) return false;
    }
    for (var k = 0; k < g.walls.length; k++) {
      var w = g.walls[k];
      if (Math.abs(x - w.x) < radius + w.w / 2 && Math.abs(y - w.y) < radius + w.h / 2) return false;
    }
    for (var m = 0; m < g.fires.length; m++) {
      var f = g.fires[m];
      if (dist2(x, y, f.x, f.y) < Math.pow(radius + 22, 2)) return false;
    }
    if (dist2(x, y, g.player.x, g.player.y) < Math.pow(radius + g.player.r + 2, 2)) return false;
    return true;
  }

  function placeCampfire() {
    var g = game, p = g.player;
    if (g.wood < 5) { say("A campfire needs 5 wood."); return; }
    var s = findBuildSpot(15, false);
    if (!s) { say("No room for a fire here."); return; }
    g.wood -= 5;
    g.builtFires += 1;
    g.fires.push({ x: s.x, y: s.y, r: 205, flick: rnd(0, TAU), lit: 0 });
    burst(s.x, s.y, "#ffb45e", 14, 120);
    g.shake = Math.max(g.shake, 2);
    dirtyHud();
    say("Campfire lit. The dark keeps its distance.");
  }

  function placeWall() {
    var g = game, p = g.player;
    if (g.wood < 2) { say("A wall needs 2 wood."); return; }
    var s = findBuildSpot(21, true);
    if (!s) { say("No room for a wall here."); return; }
    g.wood -= 2;
    g.builtWalls += 1;
    g.walls.push({ x: s.x, y: s.y, w: 40, h: 40, hp: 100, rise: 0 });
    burst(s.x, s.y, "#a98252", 10, 80);
    dirtyHud();
    say("Wall raised.");
  }

  function doSwing() {
    var g = game, p = g.player;
    if (p.swingCd > 0) return;
    p.swingCd = 0.40;
    p.swing = 0.26;
    var hit = false;
    var closest = null, closestD = Infinity;
    for (var i = g.enemies.length - 1; i >= 0; i--) {
      var e = g.enemies[i];
      var d = dist(p.x, p.y, e.x, e.y);
      if (d < closestD) { closestD = d; closest = e; }
      if (d > 68 + e.r) continue;
      var a = Math.atan2(e.y - p.y, e.x - p.x);
      // wide, forgiving arc: anything not directly behind you gets struck
      if (Math.abs(angleDelta(a, p.face)) > 1.45) continue;
      damageEnemy(e, 38);
      hit = true;
    }
    // aim assist: turn toward the shade you are actually fighting
    if (closest && closestD < 110) {
      var aim = Math.atan2(closest.y - p.y, closest.x - p.x);
      if (Math.abs(angleDelta(aim, p.face)) < 1.5) p.face = aim;
    }
    g.shake = Math.max(g.shake, hit ? 5 : 1.5);
    if (!hit) {
      var tip = { x: p.x + Math.cos(p.face) * 46, y: p.y + Math.sin(p.face) * 46 };
      burst(tip.x, tip.y, "rgba(255,255,255,0.5)", 3, 40);
    }
  }

  function damageEnemy(e, amount) {
    var g = game;
    e.hp -= amount;
    e.flash = 0.2;
    var p = g.player;
    var a = Math.atan2(e.y - p.y, e.x - p.x);
    e.kx = Math.cos(a) * 190;
    e.ky = Math.sin(a) * 190;
    burst(e.x, e.y - 8, "#a48bff", 7, 100);
    if (e.hp <= 0) {
      g.kills += 1;
      burst(e.x, e.y, "#7a63d8", 18, 170);
      floater(e.x, e.y - 18, "+40", "#cbb8ff");
      g.shake = Math.max(g.shake, 6);
      g.enemies.splice(g.enemies.indexOf(e), 1);
    }
  }

  function hurtPlayer(amount, cause) {
    var p = game.player;
    if (p.hurt > 0.12) return;
    p.hp -= amount;
    p.hurt = 0.36;
    game.shake = Math.max(game.shake, 8);
    burst(p.x, p.y, "#d2453f", 9, 120);
    floater(p.x, p.y - 26, "-" + Math.round(amount), "#ff8d84");
    if (p.hp <= 0) {
      p.hp = 0;
      gameOver(cause || "The shades took you in the dark.");
    }
  }

  /* ================= collision ================= */

  function pushCircle(ent, r, cx, cy, cr) {
    var dx = ent.x - cx, dy = ent.y - cy;
    var d = Math.sqrt(dx * dx + dy * dy);
    var min = r + cr;
    if (d >= min) return;
    if (d < 0.0001) { ent.x += min; return; }
    var k = (min - d) / d;
    ent.x += dx * k;
    ent.y += dy * k;
  }

  function pushRect(ent, r, w) {
    var cx = clamp(ent.x, w.x - w.w / 2, w.x + w.w / 2);
    var cy = clamp(ent.y, w.y - w.h / 2, w.y + w.h / 2);
    var dx = ent.x - cx, dy = ent.y - cy;
    var d = Math.sqrt(dx * dx + dy * dy);
    if (d >= r) return;
    if (d > 0.0001) {
      ent.x += (dx / d) * (r - d);
      ent.y += (dy / d) * (r - d);
      return;
    }
    var left = ent.x - (w.x - w.w / 2);
    var right = (w.x + w.w / 2) - ent.x;
    var top = ent.y - (w.y - w.h / 2);
    var bot = (w.y + w.h / 2) - ent.y;
    var m = Math.min(left, right, top, bot);
    if (m === left) ent.x = w.x - w.w / 2 - r;
    else if (m === right) ent.x = w.x + w.w / 2 + r;
    else if (m === top) ent.y = w.y - w.h / 2 - r;
    else ent.y = w.y + w.h / 2 + r;
  }

  function collide(ent, r) {
    var g = game;
    ent.x = clamp(ent.x, r + 12, WORLD_W - r - 12);
    ent.y = clamp(ent.y, r + 12, WORLD_H - r - 12);

    var i, t, d2;
    for (i = 0; i < g.trees.length; i++) {
      t = g.trees[i];
      if (t.dead) continue;
      d2 = dist2(ent.x, ent.y, t.x, t.y);
      if (d2 > 2500) continue;
      pushCircle(ent, r, t.x, t.y, t.r * 0.55);
    }
    for (i = 0; i < g.rocks.length; i++) {
      t = g.rocks[i];
      d2 = dist2(ent.x, ent.y, t.x, t.y);
      if (d2 > 3025) continue;
      pushCircle(ent, r, t.x, t.y, t.r * 0.85);
    }
    for (i = 0; i < g.walls.length; i++) {
      t = g.walls[i];
      if (Math.abs(ent.x - t.x) > 60 || Math.abs(ent.y - t.y) > 60) continue;
      pushRect(ent, r, t);
    }
    for (i = 0; i < g.fires.length; i++) {
      t = g.fires[i];
      d2 = dist2(ent.x, ent.y, t.x, t.y);
      if (d2 > 1600) continue;
      pushCircle(ent, r, t.x, t.y, 11);
    }
  }

  function wallAhead(e, ang, look) {
    var tx = e.x + Math.cos(ang) * look;
    var ty = e.y + Math.sin(ang) * look;
    for (var i = 0; i < game.walls.length; i++) {
      var w = game.walls[i];
      if (Math.abs(tx - w.x) < w.w / 2 + e.r && Math.abs(ty - w.y) < w.h / 2 + e.r) return true;
    }
    return false;
  }

  /* ================= spawning ================= */

  function spawnEnemy() {
    var g = game, p = g.player;
    var a = rnd(0, TAU);
    var rad = rnd(380, 560);
    var x = clamp(p.x + Math.cos(a) * rad, 70, WORLD_W - 70);
    var y = clamp(p.y + Math.sin(a) * rad, 70, WORLD_H - 70);
    if (dist(x, y, p.x, p.y) < 300) return;

    var nightPower = 1 + (g.day - 1) * 0.16;
    g.enemies.push({
      x: x, y: y, r: 15,
      hp: 55, maxHp: 55,
      speed: 62 * nightPower,
      dmg: 9,
      atkCd: rnd(0, 0.6),
      flash: 0,
      kx: 0, ky: 0,
      seed: rnd(0, TAU),
      wob: rnd(0.8, 1.4),
      type: "shade"
    });
    burst(x, y, "#4b3d7a", 12, 60);
  }

  /* ================= update ================= */

  function update(dt) {
    var g = game, p = g.player;

    g.t += dt;
    g.elapsed += dt;
    g.dayTime += dt;
    if (g.dayTime >= DAY_LENGTH) {
      g.dayTime -= DAY_LENGTH;
      g.day += 1;
      onNewDay();
    }

    var dk = darkness();

    // ---- announcements ----
    if (dk > 0.55 && !g.nightOn) {
      g.nightOn = true;
      say("Night falls. The shades are waking.");
    }
    if (dk < 0.2) g.nightOn = false;
    if (dk > 0.2 && dk < 0.55 && !g.duskOn && dayPhase() === "dusk") {
      g.duskOn = true;
      say("Dusk. Raise a fire before it is too dark.");
    }
    if (dk < 0.05) g.duskOn = false;

    // three seconds before first light: the last warning of the night
    var untilDawn = DAY_LENGTH - g.dayTime;
    if (untilDawn < 3.2 && untilDawn > 0 && !g.dawnWarned) {
      g.dawnWarned = true;
      say("The sky is paling. Dawn is close.");
    }

    // ---- movement ----
    var mx = axisX(), my = axisY();
    var len = Math.sqrt(mx * mx + my * my);
    p.moving = len > 0.01;
    if (p.moving) {
      mx /= len; my /= len;
      p.face = Math.atan2(my, mx);
      var spd = p.speed * (p.hunger <= 0 ? 0.62 : 1);
      p.x += mx * spd * dt;
      p.y += my * spd * dt;
      p.step += dt * 11;
    }
    // knockback
    p.x += p.kx * dt;
    p.y += p.ky * dt;
    var decay = Math.pow(0.0008, dt);
    p.kx *= decay; p.ky *= decay;

    collide(p, p.r);

    // ---- timers ----
    if (p.swingCd > 0) p.swingCd -= dt;
    if (p.swing > 0) p.swing -= dt;
    if (p.hurt > 0) p.hurt -= dt;
    if (g.shake > 0) g.shake = Math.max(0, g.shake - dt * 22);

    // ---- hunger / health ----
    p.hunger = clamp(p.hunger - dt * (p.moving ? 1.42 : 1.02), 0, 100);
    if (p.hunger <= 0) {
      p.hp -= dt * 5.5;
      g.starveT += dt;
      if (g.starveT > 5) { g.starveT = 0; say("Starving. Eat something, quickly."); }
      if (p.hp <= 0) { p.hp = 0; gameOver("Hunger hollowed you out."); return; }
    } else if (p.hunger > 55 && p.hp < p.maxHp) {
      p.hp = Math.min(p.maxHp, p.hp + dt * 0.8);
    }

    // ---- campfire warmth ----
    p.nearFire = false;
    for (var i = 0; i < g.fires.length; i++) {
      var f = g.fires[i];
      if (dist2(p.x, p.y, f.x, f.y) < Math.pow(f.r * 0.62, 2)) {
        p.nearFire = true;
        p.hp = Math.min(p.maxHp, p.hp + dt * 2.1);
      }
    }

    // ---- interactions ----
    if (key(" ") || p.swingQueued) { p.swingQueued = false; doSwing(); }
    tryGather(dt);

    // ---- regrowth ----
    for (var ti = 0; ti < g.trees.length; ti++) {
      var tr = g.trees[ti];
      if (tr.shake > 0) tr.shake -= dt;
      if (tr.dead) {
        tr.regrow -= dt;
        if (tr.regrow <= 0) {
          tr.dead = false;
          tr.hp = tr.maxHp;
          burst(tr.x, tr.y - 24, "#4c7a3f", 10, 50);
        }
      }
    }
    for (var bi = 0; bi < g.bushes.length; bi++) {
      var bu = g.bushes[bi];
      if (bu.shake > 0) bu.shake -= dt;
      if (bu.berries <= 0) {
        bu.regrow -= dt;
        if (bu.regrow <= 0) { bu.berries = 2; burst(bu.x, bu.y - 8, "#cf3f3a", 6, 40); }
      }
    }

    // ---- enemy spawning ----
    if (dk > 0.5) {
      var cap = Math.min(4 + g.day * 2 + Math.floor(dk * 4), MAX_ENEMIES);
      if (g.enemies.length < cap) {
        g.spawnTimer -= dt;
        if (g.spawnTimer <= 0) {
          g.spawnTimer = Math.max(0.85, 3.4 - g.day * 0.28) * rnd(0.7, 1.4);
          spawnEnemy();
        }
      }
    } else {
      g.spawnTimer = Math.max(g.spawnTimer, 1.2);
    }

    // ---- enemies ----
    for (var ei = g.enemies.length - 1; ei >= 0; ei--) {
      var e = g.enemies[ei];
      if (!e) continue;
      e.flash = Math.max(0, e.flash - dt);
      e.kx *= Math.pow(0.0009, dt);
      e.ky *= Math.pow(0.0009, dt);

      var toP = dist(e.x, e.y, p.x, p.y);
      var ang = Math.atan2(p.y - e.y, p.x - e.x);
      var spd = e.speed;
      var exposure = sunExposure();
      var fear = null, fd = 1e9;

      // daylight is a shield: at first light the shades break off and run for cover
      if (exposure > 0.5) {
        ang = Math.atan2(e.y - p.y, e.x - p.x) + Math.sin(g.t * 3.1 + e.seed) * 0.5;
        spd *= 1.25;
        e.fleeing = true;
      } else {
        e.fleeing = false;
        for (var fi = 0; fi < g.fires.length; fi++) {
          var fire = g.fires[fi];
          var dF = dist(e.x, e.y, fire.x, fire.y);
          if (dF < fire.r * 1.15 && dF < fd) { fd = dF; fear = fire; }
        }
        if (fear) {
          if (fd < fear.r * 0.7) {
            e.hp -= dt * 30;
            e.flash = Math.max(e.flash, 0.15);
            if (e.hp <= 0) {
              g.kills += 1;
              burst(e.x, e.y, "#ffbf72", 16, 150);
              floater(e.x, e.y - 16, "burned", "#ffcf8a");
              g.enemies.splice(ei, 1);
              continue;
            }
          }
          ang = Math.atan2(e.y - fear.y, e.x - fear.x) + Math.sin(g.t * 2.6 + e.seed) * 0.3;
          spd *= 1.12;
        } else if (wallAhead(e, ang, 36)) {
          var alt = Math.sin(g.t * 1.4 + e.seed) > 0 ? 1.15 : -1.15;
          var tryAng = ang + alt;
          if (wallAhead(e, tryAng, 34)) tryAng = ang - alt;
          ang = tryAng;
          spd *= 0.92;
        }
      }

      e.x += Math.cos(ang) * spd * dt + e.kx * dt;
      e.y += Math.sin(ang) * spd * dt + e.ky * dt;
      collide(e, e.r);

      // dawn burns them off the map; a few stragglers linger through daylight
      if (exposure > 0.2) {
        e.hp -= dt * 145 * exposure;
        e.flash = Math.max(e.flash, 0.18);
        if (Math.random() < dt * 6) burst(e.x, e.y - 4, "#fff0c8", 1, 30);
        if (e.hp <= 0) {
          burst(e.x, e.y, "#fff0c8", 14, 100);
          floater(e.x, e.y - 16, "scorched", "#ffe6b0");
          g.enemies.splice(ei, 1);
          continue;
        }
      }

      e.atkCd -= dt;
      if (!e.fleeing && exposure < 0.3 && toP < e.r + p.r + 5 && e.atkCd <= 0) {
        e.atkCd = 0.85;
        hurtPlayer(e.dmg, "The shades took you in the dark.");
        if (game.screen === "over") return;
      }
    }

    // ---- particles / floaters ----
    for (var pi = g.particles.length - 1; pi >= 0; pi--) {
      var q = g.particles[pi];
      q.life -= dt;
      if (q.life <= 0) { g.particles.splice(pi, 1); continue; }
      q.x += q.vx * dt;
      q.y += q.vy * dt;
      q.vx *= Math.pow(0.15, dt);
      q.vy = q.vy * Math.pow(0.15, dt) + 34 * dt;
    }
    for (var li = g.floaters.length - 1; li >= 0; li--) {
      var ft = g.floaters[li];
      ft.life -= dt;
      ft.y -= dt * 22;
      if (ft.life <= 0) g.floaters.splice(li, 1);
    }
    for (var mi = 0; mi < g.msgs.length; mi++) g.msgs[mi].t += dt;
    while (g.msgs.length && g.msgs[0].t > 7) g.msgs.shift();

    // ---- camera ----
    var camX = WORLD_W <= vw ? WORLD_W / 2 : clamp(p.x, vw / 2, WORLD_W - vw / 2);
    var camY = WORLD_H <= vh ? WORLD_H / 2 : clamp(p.y, vh / 2, WORLD_H - vh / 2);
    var k = 1 - Math.pow(0.0012, dt);
    g.cam.x = lerp(g.cam.x, camX, k);
    g.cam.y = lerp(g.cam.y, camY, k);

    // ---- hud ----
    hudTimer -= dt;
    if (hudTimer <= 0) { hudTimer = 0.08; syncHud(); }
  }

  function animateAmbient(dt) {
    var g = game;
    if (!g) return;
    g.t += dt;
    for (var i = g.particles.length - 1; i >= 0; i--) {
      var q = g.particles[i];
      q.life -= dt;
      if (q.life <= 0) { g.particles.splice(i, 1); continue; }
      q.x += q.vx * dt;
      q.y += q.vy * dt;
    }
    // slow orbit of the camera behind the title / death screens
    if (g.screen !== "play") {
      var a = g.t * 0.06;
      var tx = WORLD_W / 2 + Math.cos(a) * 120;
      var ty = WORLD_H / 2 + Math.sin(a * 0.8) * 90;
      g.cam.x = lerp(g.cam.x, tx, 1 - Math.pow(0.02, dt));
      g.cam.y = lerp(g.cam.y, ty, 1 - Math.pow(0.02, dt));
    }
  }

  /* ================= hud ================= */

  function syncHud() {
    var g = game, p = g.player;
    var hpPct = clamp(p.hp / p.maxHp, 0, 1) * 100;
    var huPct = clamp(p.hunger / p.maxHunger, 0, 1) * 100;
    el.hpFill.style.width = hpPct.toFixed(1) + "%";
    el.hungerFill.style.width = huPct.toFixed(1) + "%";
    el.hpText.textContent = String(Math.ceil(p.hp));
    el.hungerText.textContent = String(Math.ceil(p.hunger));
    el.dayLabel.textContent = "Day " + g.day;
    var phase = dayPhase();
    el.phaseLabel.textContent = phase === "dawn" ? "Dawn" : phase === "day" ? "Daylight" : phase === "dusk" ? "Dusk" : "Night";
    el.dayCard.className = "card daycard" + (phase === "dusk" ? " dusk" : phase === "night" ? " night" : "");

    // sun/moon dial: one full turn per day, sky tinted by darkness
    var prog = clamp(g.dayTime / DAY_LENGTH, 0, 1);
    el.dialHand.style.transform = "rotate(" + (prog * 360).toFixed(1) + "deg)";
    var sunUp = phase === "day" || phase === "dawn";
    el.dial.className = "dial" + (sunUp ? "" : " night");
    el.dial.style.background = sunUp
      ? "conic-gradient(from 0deg, #1d2a3a, #2e4a63 25%, #d9a24a 50%, #e9c37a 75%, #1d2a3a)"
      : "conic-gradient(from 0deg, #0d1224, #1a2240 25%, #35406e 50%, #4a5590 75%, #0d1224)";

    el.scoreLabel.textContent = fmt(scoreOf(g));
    el.woodVal.textContent = String(g.wood);
    el.foodVal.textContent = String(g.food);
    el.fireVal.textContent = String(g.builtFires);
    el.wallVal.textContent = String(g.builtWalls);
    el.killVal.textContent = String(g.kills);

    // log
    var html = "";
    for (var i = 0; i < g.msgs.length; i++) {
      var m = g.msgs[i];
      var alpha = m.t > 5 ? clamp(1 - (m.t - 5) / 2, 0, 1) : 1;
      html += "<div style='opacity:" + alpha.toFixed(2) + "'>" + m.text + "</div>";
    }
    if (el.log.innerHTML !== html) el.log.innerHTML = html;

    // contextual prompt
    if (g.screen === "play") {
      var prompt = "";
      var t = nearestTree(64), b = nearestBush(62);
      if (t && (!b || t.d <= b.d)) prompt = "E &middot; chop the tree";
      else if (b) prompt = "E &middot; pick the berries";
      else if (g.wood >= 5 && !p.nearFire && darkness() > 0.25) prompt = "B &middot; light a campfire &mdash; 5 wood";
      if (prompt !== g.lastPrompt) {
        g.lastPrompt = prompt;
        el.prompt.innerHTML = prompt;
        el.prompt.className = prompt ? "on" : "";
      }
    } else if (g.lastPrompt !== "") {
      g.lastPrompt = "";
      el.prompt.className = "";
    }
  }

  /* ================= drawing ================= */

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    vw = Math.max(320, window.innerWidth || 960);
    vh = Math.max(240, window.innerHeight || 600);
    canvas.width = Math.floor(vw * dpr);
    canvas.height = Math.floor(vh * dpr);
    canvas.style.width = vw + "px";
    canvas.style.height = vh + "px";
    lightCv.width = Math.floor(vw);
    lightCv.height = Math.floor(vh);
  }
  window.addEventListener("resize", resize);

  function drawGround(cam) {
    makeGrass();
    ctx.save();
    ctx.translate(vw / 2 - cam.x, vh / 2 - cam.y);

    // out-of-world void
    ctx.fillStyle = "#080c0a";
    ctx.fillRect(cam.x - vw, cam.y - vh, WORLD_W + vw * 2, WORLD_H + vh * 2);

    ctx.fillStyle = grassPattern || "#1b2a1c";
    ctx.fillRect(0, 0, WORLD_W, WORLD_H);

    // worn ground at the centre of the world
    var g0 = ctx.createRadialGradient(WORLD_W / 2, WORLD_H / 2, 30, WORLD_W / 2, WORLD_H / 2, 300);
    g0.addColorStop(0, "rgba(86,74,52,0.55)");
    g0.addColorStop(1, "rgba(86,74,52,0)");
    ctx.fillStyle = g0;
    ctx.beginPath();
    ctx.arc(WORLD_W / 2, WORLD_H / 2, 300, 0, TAU);
    ctx.fill();

    // border of the known world
    ctx.strokeStyle = "rgba(0,0,0,0.55)";
    ctx.lineWidth = 26;
    ctx.strokeRect(0, 0, WORLD_W, WORLD_H);
    ctx.strokeStyle = "rgba(240,220,180,0.07)";
    ctx.lineWidth = 2;
    ctx.strokeRect(14, 14, WORLD_W - 28, WORLD_H - 28);

    ctx.restore();
  }

  function shadow(x, y, rx, ry) {
    ctx.fillStyle = "rgba(3,6,8,0.34)";
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, TAU);
    ctx.fill();
  }

  function drawTree(t) {
    var s = t.scale;
    var sway = Math.sin(game.t * 1.1 + t.sway) * 2.2;
    var shake = t.shake > 0 ? Math.sin(game.t * 60) * t.shake * 16 : 0;
    var x = t.x + shake;
    var y = t.y;

    shadow(x, y + 4, 26 * s, 9 * s);

    if (t.dead) {
      ctx.fillStyle = "#4a3728";
      ctx.beginPath();
      ctx.ellipse(x, y - 3, 8 * s, 5.5 * s, 0, 0, TAU);
      ctx.fill();
      ctx.fillStyle = "#6b5238";
      ctx.beginPath();
      ctx.ellipse(x, y - 5, 6.5 * s, 4.2 * s, 0, 0, TAU);
      ctx.fill();
      return;
    }

    // trunk
    var trunkH = 30 * s;
    ctx.fillStyle = "#4a3728";
    ctx.beginPath();
    ctx.moveTo(x - 6.5 * s, y);
    ctx.lineTo(x + 6.5 * s, y);
    ctx.lineTo(x + 4 * s, y - trunkH);
    ctx.lineTo(x - 4 * s, y - trunkH);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "rgba(255,240,210,0.10)";
    ctx.fillRect(x - 2 * s, y - trunkH + 2, 2 * s, trunkH - 4);

    // canopy
    var cy = y - trunkH - 12 * s + sway * 0.25;
    var base = t.hue > 0 ? "#2c4a2a" : "#264225";
    var light = t.hue > 0 ? "#3f6b3a" : "#38603a";

    ctx.fillStyle = base;
    ctx.beginPath();
    ctx.arc(x - 13 * s, cy + 4 * s, 17 * s, 0, TAU);
    ctx.arc(x + 13 * s, cy + 4 * s, 17 * s, 0, TAU);
    ctx.arc(x, cy - 10 * s, 20 * s, 0, TAU);
    ctx.arc(x, cy + 8 * s, 18 * s, 0, TAU);
    ctx.fill();

    ctx.fillStyle = light;
    ctx.beginPath();
    ctx.arc(x - 6 * s + sway, cy - 6 * s, 12 * s, 0, TAU);
    ctx.arc(x + 8 * s, cy + 2 * s, 9 * s, 0, TAU);
    ctx.fill();

    ctx.fillStyle = "rgba(200,240,180,0.16)";
    ctx.beginPath();
    ctx.arc(x - 7 * s, cy - 12 * s, 6 * s, 0, TAU);
    ctx.fill();
  }

  function drawBush(b) {
    var sway = Math.sin(game.t * 1.6 + b.sway) * 1.4;
    var shake = b.shake > 0 ? Math.sin(game.t * 55) * b.shake * 10 : 0;
    var x = b.x + sway + shake;
    var y = b.y;
    shadow(x, y + 3, 14, 5);
    ctx.fillStyle = "#27402291".slice(0, 7);
    ctx.fillStyle = "#274022";
    ctx.beginPath();
    ctx.arc(x - 7, y - 4, 10, 0, TAU);
    ctx.arc(x + 7, y - 5, 9.5, 0, TAU);
    ctx.arc(x, y - 11, 10.5, 0, TAU);
    ctx.fill();
    ctx.fillStyle = "#3a5c31";
    ctx.beginPath();
    ctx.arc(x - 3, y - 10, 6, 0, TAU);
    ctx.arc(x + 5, y - 6, 5, 0, TAU);
    ctx.fill();
    if (b.berries > 0) {
      ctx.fillStyle = "#d2453f";
      var spots = [[-6, -9], [4, -12], [1, -3], [8, -8]];
      for (var i = 0; i < b.berries + 1 && i < spots.length; i++) {
        ctx.beginPath();
        ctx.arc(x + spots[i][0], y + spots[i][1], 2.4, 0, TAU);
        ctx.fill();
      }
      ctx.fillStyle = "rgba(255,190,180,0.5)";
      ctx.beginPath();
      ctx.arc(x - 7, y - 10, 0.9, 0, TAU);
      ctx.fill();
    }
  }

  function drawRock(r) {
    var x = r.x, y = r.y, s = r.r / 20;
    shadow(x, y + 3, 22 * s, 7 * s);
    var tones = ["#5c625f", "#666b66", "#545b58"];
    ctx.fillStyle = tones[r.tone % 3];
    ctx.beginPath();
    var pts = 7;
    for (var i = 0; i < pts; i++) {
      var a = r.rot + (i / pts) * TAU;
      var rad = r.r * (0.82 + ((i * 37) % 10) / 40);
      var px = x + Math.cos(a) * rad;
      var py = y - 4 + Math.sin(a) * rad * 0.7;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.10)";
    ctx.beginPath();
    ctx.moveTo(x - r.r * 0.5, y - r.r * 0.4);
    ctx.lineTo(x + r.r * 0.1, y - r.r * 0.65);
    ctx.lineTo(x + r.r * 0.35, y - r.r * 0.2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "rgba(90,150,90,0.28)";
    ctx.beginPath();
    ctx.ellipse(x + r.r * 0.2, y + r.r * 0.25, r.r * 0.4, r.r * 0.2, 0.4, 0, TAU);
    ctx.fill();
  }

  function drawFireGlow(f) {
    var x = f.x, y = f.y;
    f.lit = Math.min(1, (f.lit || 0) + 0.055);
    var grow = smooth(f.lit);
    var pulse = 1 + Math.sin(game.t * 6 + f.flick) * 0.06;
    if (grow < 0.02) return;
    var grd = ctx.createRadialGradient(x, y, 4, x, y, 120 * pulse);
    grd.addColorStop(0, "rgba(255,170,80,0.38)");
    grd.addColorStop(0.5, "rgba(255,130,50,0.13)");
    grd.addColorStop(1, "rgba(255,120,40,0)");
    ctx.fillStyle = grd;
    ctx.beginPath();
    ctx.arc(x, y, 120 * pulse, 0, TAU);
    ctx.fill();
  }

  function drawFireBody(f) {
    var x = f.x, y = f.y;
    var grow = smooth(f.lit || 0);
    var pulse = 1 + Math.sin(game.t * 6 + f.flick) * 0.06;
    if (grow < 0.02) return;

    // stones
    ctx.fillStyle = "#4b504c";
    for (var i = 0; i < 7; i++) {
      var a = (i / 7) * TAU + 0.2;
      ctx.beginPath();
      ctx.ellipse(x + Math.cos(a) * 15, y + Math.sin(a) * 8, 4.2, 2.8, a, 0, TAU);
      ctx.fill();
    }

    // logs
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(0.5);
    ctx.fillStyle = "#6b4a2f";
    ctx.fillRect(-11, -2.6, 22, 5.2);
    ctx.rotate(-1.0);
    ctx.fillStyle = "#7d5738";
    ctx.fillRect(-10, -2.4, 20, 4.8);
    ctx.restore();

    // flames
    var h = 20 * pulse * grow;
    var flick = Math.sin(game.t * 11 + f.flick) * 3 * grow;
    ctx.fillStyle = grow > 0.6 ? "#e0531d" : "rgba(224,83,29," + grow.toFixed(2) + ")";
    ctx.beginPath();
    ctx.moveTo(x - 8 * grow, y + 1);
    ctx.quadraticCurveTo(x - 4, y - h * 0.55, x + flick * 0.4, y - h);
    ctx.quadraticCurveTo(x + 5, y - h * 0.5, x + 8 * grow, y + 1);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#ff9f34";
    ctx.beginPath();
    ctx.moveTo(x - 5 * grow, y + 1);
    ctx.quadraticCurveTo(x - 1, y - h * 0.5, x + flick * 0.3, y - h * 0.76);
    ctx.quadraticCurveTo(x + 4, y - h * 0.4, x + 5 * grow, y + 1);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#ffe6a8";
    ctx.beginPath();
    ctx.ellipse(x + flick * 0.2, y - h * 0.28, 2.6 * grow, h * 0.28, 0, 0, TAU);
    ctx.fill();

    // embers
    for (var e2 = 0; e2 < 3; e2++) {
      var t2 = (game.t * 1.4 + f.flick + e2 * 1.7) % 1;
      var ax = x + Math.sin((game.t + e2) * 3) * 9;
      var ay = y - 10 - t2 * 34;
      ctx.fillStyle = "rgba(255,190,100," + (0.7 * (1 - t2)).toFixed(2) + ")";
      ctx.beginPath();
      ctx.arc(ax, ay, 1.4, 0, TAU);
      ctx.fill();
    }
  }

  // kept for any old references (unused after split) — safe alias
  function drawFire(f) { drawFireGlow(f); drawFireBody(f); }

  function drawWall(w) {
    var x = w.x, y = w.y, s = w.w;
    // walls rise into place over a few frames
    w.rise = Math.min(1, (w.rise || 0) + 0.09);
    var lift = (1 - smooth(w.rise)) * s * 0.55;
    var squash = 0.55 + 0.45 * smooth(w.rise);
    y -= lift;
    ctx.save();
    ctx.translate(x, y + s / 2);
    ctx.scale(1, squash);
    ctx.translate(-x, -(y + s / 2));
    shadow(x, y + s / 2 - 2, w.w * 0.52, 7);
    ctx.fillStyle = "#57402c";
    ctx.fillRect(x - s / 2, y - s / 2, s, s);
    ctx.fillStyle = "#6d5136";
    ctx.fillRect(x - s / 2 + 2, y - s / 2 + 2, s - 4, s - 5);
    ctx.strokeStyle = "rgba(30,20,12,0.55)";
    ctx.lineWidth = 1;
    for (var i = 1; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(x - s / 2 + 2, y - s / 2 + 2 + i * ((s - 5) / 4));
      ctx.lineTo(x + s / 2 - 2, y - s / 2 + 2 + i * ((s - 5) / 4));
      ctx.stroke();
    }
    ctx.fillStyle = "rgba(255,230,190,0.16)";
    ctx.fillRect(x - s / 2 + 2, y - s / 2 + 2, s - 4, 3);
    ctx.fillStyle = "#3d2c1d";
    ctx.fillRect(x - s / 2, y + s / 2 - 4, s, 4);
    ctx.restore();
  }

  function drawPlayer() {
    var p = game.player;
    var bob = Math.sin(p.step) * (p.moving ? 1.6 : 0.4);
    var x = p.x, y = p.y + bob;
    var flash = p.hurt > 0 && Math.floor(p.hurt * 30) % 2 === 0;

    shadow(p.x, p.y + 8, 13, 5);

    // visibility ring: a faint light so the player never disappears into the wood
    ctx.strokeStyle = "rgba(255, 244, 214, 0.18)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y - 2, 16.5, 0, TAU);
    ctx.stroke();

    // cloak
    var cloak = flash ? "#ffb0a4" : "#6a7e6b";
    var cloakDark = flash ? "#d98a80" : "#4c5a4b";
    ctx.fillStyle = cloakDark;
    ctx.beginPath();
    ctx.ellipse(x, y + 1, 13, 12.5, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = cloak;
    ctx.beginPath();
    ctx.ellipse(x - 1.5, y - 3, 10.5, 9.5, 0, 0, TAU);
    ctx.fill();

    // pack
    ctx.fillStyle = "#6a5238";
    ctx.beginPath();
    ctx.ellipse(x - Math.cos(p.face) * 8.5, y - Math.sin(p.face) * 8.5 + 1, 6, 4.6, p.face, 0, TAU);
    ctx.fill();

    // hood
    ctx.fillStyle = flash ? "#ffd8cf" : "#d8c9a8";
    ctx.beginPath();
    ctx.arc(x + Math.cos(p.face) * 3.2, y + Math.sin(p.face) * 3.2 - 2, 7.8, 0, TAU);
    ctx.fill();
    ctx.fillStyle = "#2a2b25";
    ctx.beginPath();
    ctx.ellipse(x + Math.cos(p.face) * 6, y + Math.sin(p.face) * 6 - 1.5, 3.6, 2.8, p.face, 0, TAU);
    ctx.fill();

    // blade / swing arc
    if (p.swing > 0) {
      var prog = 1 - p.swing / 0.26;
      var a0 = p.face - 1.15;
      var a1 = a0 + 2.3 * prog;
      ctx.strokeStyle = "rgba(255,244,214," + (0.55 * (1 - prog * 0.7)).toFixed(2) + ")";
      ctx.lineWidth = 8 * (1 - prog * 0.5);
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.arc(x, y - 2, 50, a0, Math.max(a0 + 0.001, a1));
      ctx.stroke();
      ctx.strokeStyle = "rgba(255,255,255,0.65)";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(x, y - 2, 56, a0, Math.max(a0 + 0.001, a1));
      ctx.stroke();
    } else {
      // resting weapon
      var hx = x + Math.cos(p.face + 0.6) * 15;
      var hy = y + Math.sin(p.face + 0.6) * 15 - 2;
      ctx.strokeStyle = "#d4dce2";
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(x + Math.cos(p.face + 0.6) * 5, y + Math.sin(p.face + 0.6) * 5 - 2);
      ctx.lineTo(hx, hy);
      ctx.stroke();
    }
  }

  function drawEnemy(e) {
    var wob = Math.sin(game.t * 3 + e.seed) * 1.6;
    var x = e.x + wob * 0.4;
    var y = e.y + Math.cos(game.t * 2.4 + e.seed) * 1.4;
    var flash = e.flash > 0;
    var bob = Math.sin(game.t * 4 + e.seed) * 1.2;

    shadow(e.x, e.y + 6, 13, 5);

    // aura
    var aura = ctx.createRadialGradient(x, y - 4 + bob, 2, x, y - 4 + bob, 26);
    aura.addColorStop(0, "rgba(122,99,216,0.30)");
    aura.addColorStop(1, "rgba(122,99,216,0)");
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(x, y - 4 + bob, 26, 0, TAU);
    ctx.fill();

    // body
    ctx.fillStyle = flash ? "#d9cdff" : "#241d3f";
    ctx.beginPath();
    ctx.ellipse(x, y - 4 + bob, 13 + wob * 0.3, 14 + bob * 0.5, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = flash ? "#efe6ff" : "#332a56";
    ctx.beginPath();
    ctx.ellipse(x - 2, y - 8 + bob, 8, 8.5, 0, 0, TAU);
    ctx.fill();

    // tendrils
    ctx.strokeStyle = "rgba(60,45,110,0.9)";
    ctx.lineWidth = 2;
    for (var i = 0; i < 3; i++) {
      var a = game.t * 2.4 + e.seed + i * 2.1;
      ctx.beginPath();
      ctx.moveTo(x + Math.cos(a) * 8, y + 4 + bob);
      ctx.lineTo(x + Math.cos(a) * 15, y + 10 + Math.sin(a * 1.7) * 3);
      ctx.stroke();
    }

    // eyes
    var ex = Math.cos(Math.atan2(game.player.y - e.y, game.player.x - e.x));
    var ey = Math.sin(Math.atan2(game.player.y - e.y, game.player.x - e.x));
    ctx.fillStyle = "#ff6f6f";
    ctx.beginPath();
    ctx.arc(x - 3.5 + ex, y - 8 + ey + bob, 2.1, 0, TAU);
    ctx.arc(x + 3.5 + ex, y - 8 + ey + bob, 2.1, 0, TAU);
    ctx.fill();
    ctx.fillStyle = "rgba(255,220,220,0.85)";
    ctx.beginPath();
    ctx.arc(x - 3.2 + ex, y - 8.4 + ey + bob, 0.8, 0, TAU);
    ctx.arc(x + 3.8 + ex, y - 8.4 + ey + bob, 0.8, 0, TAU);
    ctx.fill();

    // health pip
    if (e.hp < e.maxHp) {
      var w = 26, hp = clamp(e.hp / e.maxHp, 0, 1);
      ctx.fillStyle = "rgba(0,0,0,0.55)";
      ctx.fillRect(x - w / 2, y - 28, w, 3.5);
      ctx.fillStyle = "#a48bff";
      ctx.fillRect(x - w / 2, y - 28, w * hp, 3.5);
    }
  }

  function drawParticles() {
    var ps = game.particles;
    for (var i = 0; i < ps.length; i++) {
      var q = ps[i];
      ctx.globalAlpha = clamp(q.life / q.max, 0, 1) * 0.9;
      ctx.fillStyle = q.color;
      ctx.beginPath();
      ctx.arc(q.x, q.y, q.size, 0, TAU);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function drawFloaters() {
    for (var i = 0; i < game.floaters.length; i++) {
      var f = game.floaters[i];
      ctx.globalAlpha = clamp(f.life / f.max, 0, 1);
      ctx.fillStyle = f.color;
      ctx.font = "600 12px ui-monospace, monospace";
      ctx.textAlign = "center";
      ctx.fillText(f.text, f.x, f.y);
    }
    ctx.globalAlpha = 1;
    ctx.textAlign = "left";
  }

  function drawLighting() {
    var dk = darkness();
    if (dk < 0.02) return;
    var amb = 0.94 * dk;

    lctx.setTransform(1, 0, 0, 1, 0, 0);
    lctx.clearRect(0, 0, lightCv.width, lightCv.height);
    lctx.globalCompositeOperation = "source-over";
    lctx.fillStyle = "rgba(6,9,21," + amb.toFixed(3) + ")";
    lctx.fillRect(0, 0, lightCv.width, lightCv.height);

    lctx.globalCompositeOperation = "destination-out";
    var p = game.player;
    var lights = [{ x: p.x, y: p.y, r: 118 + 96 * dk, a: 0.92 }];
    for (var i = 0; i < game.fires.length; i++) {
      var f = game.fires[i];
      lights.push({ x: f.x, y: f.y, r: f.r * (0.94 + Math.sin(game.t * 5 + f.flick) * 0.04), a: 1 });
    }
    for (var li = 0; li < lights.length; li++) {
      var L = lights[li];
      var sx = L.x - game.cam.x + vw / 2 + shakeX;
      var sy = L.y - game.cam.y + vh / 2 + shakeY;
      var grd = lctx.createRadialGradient(sx, sy, 0, sx, sy, L.r);
      grd.addColorStop(0, "rgba(0,0,0," + (0.98 * L.a).toFixed(3) + ")");
      grd.addColorStop(0.5, "rgba(0,0,0," + (0.72 * L.a).toFixed(3) + ")");
      grd.addColorStop(0.82, "rgba(0,0,0," + (0.22 * L.a).toFixed(3) + ")");
      grd.addColorStop(1, "rgba(0,0,0,0)");
      lctx.fillStyle = grd;
      lctx.beginPath();
      lctx.arc(sx, sy, L.r, 0, TAU);
      lctx.fill();
    }
    lctx.globalCompositeOperation = "source-over";

    ctx.drawImage(lightCv, 0, 0, vw, vh);

    // warm bounce from fires
    if (game.fires.length) {
      ctx.globalCompositeOperation = "lighter";
      for (var fi = 0; fi < game.fires.length; fi++) {
        var f2 = game.fires[fi];
        var fx = f2.x - game.cam.x + vw / 2 + shakeX;
        var fy = f2.y - game.cam.y + vh / 2 + shakeY;
        var g2 = ctx.createRadialGradient(fx, fy, 0, fx, fy, f2.r * 0.7);
        g2.addColorStop(0, "rgba(255,150,60," + (0.16 * dk).toFixed(3) + ")");
        g2.addColorStop(1, "rgba(255,120,40,0)");
        ctx.fillStyle = g2;
        ctx.beginPath();
        ctx.arc(fx, fy, f2.r * 0.7, 0, TAU);
        ctx.fill();
      }
      ctx.globalCompositeOperation = "source-over";
    }
  }

  function drawVignette() {
    var g = ctx.createRadialGradient(vw / 2, vh / 2, Math.min(vw, vh) * 0.34, vw / 2, vh / 2, Math.max(vw, vh) * 0.78);
    g.addColorStop(0, "rgba(0,0,0,0)");
    g.addColorStop(1, "rgba(0,0,0,0.62)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, vw, vh);

    if (game.player.hurt > 0.05) {
      ctx.fillStyle = "rgba(180,30,30," + (0.28 * (game.player.hurt / 0.36)).toFixed(3) + ")";
      ctx.fillRect(0, 0, vw, vh);
    }
    if (game.player.hunger <= 0) {
      var pulse = 0.5 + Math.sin(game.t * 3) * 0.5;
      ctx.fillStyle = "rgba(120,40,10," + (0.1 * pulse).toFixed(3) + ")";
      ctx.fillRect(0, 0, vw, vh);
    }
  }

  function render() {
    var g = game;
    if (!g) return;
    var cam = g.cam;

    shakeX = g.shake > 0 ? rnd(-g.shake, g.shake) : 0;
    shakeY = g.shake > 0 ? rnd(-g.shake, g.shake) : 0;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, vw, vh);
    ctx.fillStyle = "#0a0f0c";
    ctx.fillRect(0, 0, vw, vh);

    drawGround(cam);

    ctx.save();
    ctx.translate(vw / 2 - cam.x + shakeX, vh / 2 - cam.y + shakeY);

    // ground-level props first (shadows + glow)
    var i;
    for (i = 0; i < g.rocks.length; i++) drawRock(g.rocks[i]);
    for (i = 0; i < g.fires.length; i++) drawFireGlow(g.fires[i]);
    for (i = 0; i < g.walls.length; i++) drawWall(g.walls[i]);

    // depth-sorted actors (so player can stand in front of / behind objects)
    var drawables = [];
    for (i = 0; i < g.bushes.length; i++) drawables.push({ y: g.bushes[i].y, kind: 0, ref: g.bushes[i] });
    for (i = 0; i < g.fires.length; i++) drawables.push({ y: g.fires[i].y, kind: 4, ref: g.fires[i] });
    for (i = 0; i < g.trees.length; i++) drawables.push({ y: g.trees[i].y, kind: 1, ref: g.trees[i] });
    for (i = 0; i < g.enemies.length; i++) drawables.push({ y: g.enemies[i].y, kind: 2, ref: g.enemies[i] });
    drawables.push({ y: g.player.y, kind: 3, ref: g.player });
    drawables.sort(function (a, b) { return a.y - b.y; });

    for (i = 0; i < drawables.length; i++) {
      var d = drawables[i];
      if (d.kind === 0) drawBush(d.ref);
      else if (d.kind === 1) drawTree(d.ref);
      else if (d.kind === 2) drawEnemy(d.ref);
      else if (d.kind === 3) drawPlayer();
      else drawFireBody(d.ref);
    }

    drawParticles();
    drawFloaters();

    ctx.restore();

    drawLighting();
    drawVignette();
  }

  /* ================= loop ================= */

  function frame(ts) {
    if (typeof ts !== "number") ts = 0;
    if (lastT === null) lastT = ts;
    var dt = (ts - lastT) / 1000;
    lastT = ts;
    if (!(dt > 0)) dt = 0;
    dt = Math.min(dt, 0.05);

    if (!game) newGame();

    if (game.screen === "play" && !paused) update(dt);
    else animateAmbient(dt);

    render();

    if (typeof window.requestAnimationFrame === "function") {
      window.requestAnimationFrame(frame);
    }
  }

  /* ================= boot ================= */

  resize();
  newGame();
  syncHud();
  document.body.classList.add("overlaying");

  el.startBtn.addEventListener("click", function () { if (game.screen === "start") begin(); });
  el.restartBtn.addEventListener("click", function () { restart(); });

  window.__DUSKFALL__ = {
    version: "1.0",
    snapshot: function () {
      var g = game, p = g.player;
      var nt = nearestTree(600), nb = nearestBush(600);
      var list = [];
      for (var i = 0; i < g.enemies.length; i++) {
        list.push({ x: g.enemies[i].x, y: g.enemies[i].y, hp: g.enemies[i].hp, type: g.enemies[i].type });
      }
      return {
        version: "1.0",
        screen: g.screen,
        paused: paused,
        day: g.day,
        dayTime: g.dayTime,
        phase: dayPhase(),
        darkness: darkness(),
        hp: p.hp,
        hunger: p.hunger,
        wood: g.wood,
        food: g.food,
        kills: g.kills,
        fires: g.fires.length,
        walls: g.walls.length,
        fireList: g.fires.map(function (f) { return { x: f.x, y: f.y, r: f.r }; }),
        wallList: g.walls.map(function (w) { return { x: w.x, y: w.y, w: w.w, h: w.h }; }),
        exposure: sunExposure(),
        score: scoreOf(g),
        elapsed: g.elapsed,
        enemies: g.enemies.length,
        enemyList: list,
        player: { x: p.x, y: p.y, face: p.face, nearFire: p.nearFire },
        nearestTree: nt ? { x: nt.tree.x, y: nt.tree.y, dist: nt.d } : null,
        nearestBush: nb ? { x: nb.bush.x, y: nb.bush.y, dist: nb.d } : null,
        aliveTrees: g.trees.filter(function (t) { return !t.dead; }).length,
        lastMessage: g.msgs.length ? g.msgs[g.msgs.length - 1].text : ""
      };
    }
  };

  window.requestAnimationFrame(frame);

  // Headless / test hook: advance the simulation without a browser.
  window.__DUSKFALL__.tick = function (ms) {
    frame((lastT === null ? 0 : lastT) + (ms || 16));
  };
})();
`;

/* ------------------------------------------------------------------ */
/* Assemble + write                                                    */
/* ------------------------------------------------------------------ */

const html = [
  "<!DOCTYPE html>",
  '<html lang="en">',
  "<head>",
  '<meta charset="utf-8" />',
  '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />',
  "<title>Duskfall: Last Light</title>",
  '<meta name="description" content="Duskfall: Last Light — a small 2D canvas survival game about wood, fire and the things that wake at night." />',
  "<style>",
  STYLES.trim(),
  "</style>",
  "</head>",
  "<body>",
  MARKUP.trim(),
  "<script>",
  GAME.trim(),
  "<\/script>",
  "</body>",
  "</html>",
  ""
].join("\n");

mkdirSync(OUT_DIR, { recursive: true });
writeFileSync(OUT_FILE, html, "utf8");

if (!ENV_OUT_DIR) {
  const rootFile = join(SCRIPT_DIR, "index.html");
  writeFileSync(rootFile, html, "utf8");
}

const bytes = Buffer.byteLength(html, "utf8");
console.log("built " + OUT_FILE);
console.log("bytes: " + bytes);
console.log("lines of game script: " + GAME.trim().split("\n").length);
if (bytes < 30000) {
  console.error("WARNING: output is smaller than 30 KB (" + bytes + " bytes)");
  process.exitCode = 1;
}
