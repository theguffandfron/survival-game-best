#!/usr/bin/env node
/**
 * Duskfall: Last Light — build script.
 *
 * A dependency-free Node (>=22) TypeScript program that emits a single
 * self-contained browser game: out/index.html (inline CSS + inline JS,
 * no external assets). Run with `node main.ts`.
 */

import { chmodSync, mkdirSync, writeFileSync } from "node:fs";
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
  --ink:#efe6d2;
  --dim:#9aa48f;
  --amber:#f0a44a;
  --amber-soft:#ffd9a0;
  --blood:#d2453f;
  --moss:#8fc47a;
  --card:linear-gradient(180deg,rgba(20,28,24,.88),rgba(8,12,12,.78));
  --edge:rgba(240,220,180,.16);
  --glow:rgba(240,164,74,.18);
}
*{box-sizing:border-box;}
html,body{margin:0;height:100%;background:#05070c;overflow:hidden;}
body{
  font-family:"Iowan Old Style","Palatino Linotype",Palatino,Georgia,ui-serif,serif;
  color:var(--ink);
  -webkit-font-smoothing:antialiased;
  user-select:none;
}
#game{position:fixed;inset:0;display:block;width:100%;height:100%;transition:filter .45s ease;}
#ui{position:fixed;inset:0;pointer-events:none;z-index:5;transition:opacity .35s ease;}
body.overlaying #ui{opacity:1;}
body.overlaying #hud, body.overlaying #inv, body.overlaying #log, body.overlaying #help, body.overlaying #prompt{opacity:0;transform:translateY(-4px);}
body.overlaying #game{filter:saturate(.82) brightness(.72);}
body.overlaying.title-mode #game{filter:saturate(.95) brightness(.78);}

.card{
  background:var(--card);
  border:1px solid var(--edge);
  border-radius:14px;
  backdrop-filter:blur(12px);
  -webkit-backdrop-filter:blur(12px);
  box-shadow:0 18px 44px rgba(0,0,0,.5), inset 0 1px 0 rgba(255,255,255,.06), 0 0 0 1px rgba(0,0,0,.18);
}

/* ---------- top bar ---------- */
#hud{position:absolute;top:14px;left:14px;right:14px;display:flex;gap:10px;align-items:stretch;transition:opacity .3s,transform .3s;}
.titlecard{padding:10px 16px;display:flex;align-items:center;gap:12px;min-width:170px;}
.brand-mark{width:34px;height:34px;border-radius:10px;position:relative;flex:0 0 auto;
  background:radial-gradient(circle at 50% 35%,#ffdca6,#f0a44a 45%,#7a3a12 100%);
  box-shadow:0 0 18px rgba(240,164,74,.45), inset 0 1px 2px rgba(255,255,255,.5);}
.brand-mark::before{content:"";position:absolute;left:50%;top:7px;width:10px;height:14px;margin-left:-5px;border-radius:50% 50% 45% 45%;
  background:linear-gradient(180deg,#fff8dc,#ffcc66 60%,#ff7a2a);box-shadow:0 0 10px rgba(255,170,60,.9);}
.brand-mark::after{content:"";position:absolute;left:50%;bottom:5px;width:16px;height:5px;margin-left:-8px;border-radius:3px;background:#5a3820;box-shadow:0 -2px 0 #7a5230;}
.brand{font-size:15px;letter-spacing:.34em;text-transform:uppercase;line-height:1.05;color:#f7f0de;text-shadow:0 2px 12px rgba(240,164,74,.35);}
.brand span{display:block;font-size:9px;letter-spacing:.42em;color:var(--amber);opacity:.9;margin-top:4px;}

.statcard{padding:10px 14px;flex:1 1 340px;max-width:460px;display:flex;flex-direction:column;gap:8px;}
.statrow{display:flex;align-items:center;gap:8px;}
.statrow .ico{width:22px;height:22px;border-radius:6px;display:flex;align-items:center;justify-content:center;font-size:12px;flex:0 0 auto;
  background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.08);box-shadow:inset 0 1px 0 rgba(255,255,255,.06);}
.bar{position:relative;height:16px;border-radius:8px;background:rgba(255,255,255,.07);overflow:hidden;flex:1;box-shadow:inset 0 1px 4px rgba(0,0,0,.65);}
.bar .fill{position:absolute;inset:0 auto 0 0;width:100%;transition:width .18s linear,filter .3s;}
.bar.hp .fill{background:linear-gradient(90deg,#7e1715,#d8453c 55%,#ff8068);box-shadow:0 0 12px rgba(210,69,63,.45);}
.bar.hunger .fill{background:linear-gradient(90deg,#7a4610,#de9530 55%,#ffd27a);box-shadow:0 0 12px rgba(240,164,74,.35);}
.bar .ticks{position:absolute;inset:0;background:repeating-linear-gradient(90deg,transparent,transparent calc(25% - 1px),rgba(255,255,255,.08) calc(25% - 1px),rgba(255,255,255,.08) 25%);}
.bar .cap{position:absolute;left:8px;top:50%;transform:translateY(-50%);font-size:8px;letter-spacing:.22em;text-transform:uppercase;color:rgba(255,255,255,.78);font-family:ui-monospace,SFMono-Regular,Menlo,monospace;text-shadow:0 1px 2px rgba(0,0,0,.8);}
.bar .num{position:absolute;right:8px;top:50%;transform:translateY(-50%);font-size:10px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;color:#fff;opacity:.9;text-shadow:0 1px 2px rgba(0,0,0,.8);}

.daycard{padding:9px 14px 10px;text-align:center;min-width:124px;display:flex;flex-direction:column;align-items:center;justify-content:center;}
.dial{position:relative;width:42px;height:42px;border-radius:50%;margin:0 auto 6px;
  box-shadow:inset 0 0 0 1px rgba(255,255,255,.16), 0 0 16px rgba(0,0,0,.55), 0 0 24px rgba(240,164,74,.08);
  transition:background .3s linear, box-shadow .3s;}
.dial::after{content:"";position:absolute;inset:10px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#182028,#080c10 70%);box-shadow:inset 0 0 8px rgba(0,0,0,.9);}
.dial .hand{position:absolute;inset:0;transform-origin:50% 50%;transition:transform .2s linear;z-index:2;}
.dial .hand::before{content:"";position:absolute;left:50%;top:-2px;width:8px;height:8px;border-radius:50%;background:#fff6d8;transform:translateX(-50%);box-shadow:0 0 10px 3px rgba(255,220,150,.95);}
.dial.night .hand::before{background:#dfe7ff;box-shadow:0 0 10px 3px rgba(170,195,255,.85);}
.daycard b{display:block;font-size:15px;letter-spacing:.08em;color:#f6edd8;}
.daycard span{display:block;font-size:9px;letter-spacing:.3em;text-transform:uppercase;color:var(--dim);margin-top:3px;}
.daycard.dusk span{color:var(--amber);text-shadow:0 0 10px rgba(240,164,74,.35);}
.daycard.night span{color:#9eb4ff;text-shadow:0 0 10px rgba(140,160,255,.3);}

.scorecard{padding:10px 18px;text-align:right;min-width:118px;display:flex;flex-direction:column;justify-content:center;}
.scorecard b{display:block;font-size:22px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;letter-spacing:.01em;color:#ffe8b0;text-shadow:0 0 18px rgba(240,164,74,.25);}
.scorecard span{display:block;font-size:9px;letter-spacing:.32em;text-transform:uppercase;color:var(--dim);margin-top:2px;}

/* ---------- inventory ---------- */
#inv{position:absolute;right:14px;top:92px;width:204px;padding:12px 14px 14px;transition:opacity .3s,transform .3s;}
#inv h3{margin:0 0 10px;font-size:9px;letter-spacing:.34em;text-transform:uppercase;color:var(--dim);font-weight:400;display:flex;align-items:center;gap:8px;}
#inv h3::after{content:"";flex:1;height:1px;background:linear-gradient(90deg,rgba(255,255,255,.12),transparent);}
#inv ul{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:6px;}
#inv li{display:flex;align-items:center;gap:9px;font-size:12px;padding:3px 0;}
#inv li b{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:13px;min-width:28px;text-align:right;color:#fff3d6;text-shadow:0 0 10px rgba(255,230,170,.12);}
#inv li i{font-style:normal;color:var(--dim);letter-spacing:.03em;}
.dot{width:10px;height:10px;border-radius:3px;flex:0 0 auto;box-shadow:0 0 10px currentColor, inset 0 1px 0 rgba(255,255,255,.35);}
.dot.wood{background:linear-gradient(180deg,#c28d52,#8a5a2b);color:#b07a42;}
.dot.food{background:linear-gradient(180deg,#e85a52,#a52a28);color:#d4453f;}
.dot.fire{background:linear-gradient(180deg,#ffbf5a,#e07020);color:#f0972f;}
.dot.wall{background:linear-gradient(180deg,#a48560,#6f5235);color:#8a6b4a;}
.dot.kill{background:linear-gradient(180deg,#a899f0,#6a56c8);color:#8d7bdd;}
.costs{margin-top:11px;padding-top:10px;border-top:1px solid rgba(255,255,255,.09);display:flex;flex-direction:column;gap:6px;font-size:11px;color:var(--dim);}
.costs span{display:flex;align-items:center;gap:7px;}
.costs em{font-style:normal;color:var(--amber);margin-left:auto;font-family:ui-monospace,monospace;font-size:10px;}

kbd{
  display:inline-block;padding:1px 5px;border-radius:4px;font-size:10px;line-height:1.5;
  font-family:ui-monospace,SFMono-Regular,Menlo,monospace;
  background:linear-gradient(180deg,rgba(255,255,255,.14),rgba(255,255,255,.06));
  border:1px solid rgba(255,255,255,.18);border-bottom-width:2px;color:#f7f0dd;
  box-shadow:0 1px 2px rgba(0,0,0,.25);
}

/* ---------- help + log ---------- */
#help{
  position:absolute;left:50%;bottom:12px;transform:translateX(-50%);
  display:flex;flex-wrap:wrap;gap:5px 14px;justify-content:center;align-items:center;
  padding:8px 16px;font-size:11px;color:#a8b098;max-width:calc(100vw - 28px);
  transition:opacity .3s,transform .3s;
}
#help span{display:flex;align-items:center;gap:5px;white-space:nowrap;}
#log{position:absolute;left:16px;bottom:72px;display:flex;flex-direction:column;gap:5px;max-width:46ch;transition:opacity .3s,transform .3s;}
#log div{
  font-size:12px;color:#f5ecd6;letter-spacing:.01em;
  text-shadow:0 1px 8px rgba(0,0,0,.95), 0 0 20px rgba(0,0,0,.7);
  border-left:2px solid rgba(240,164,74,.8);padding:3px 0 3px 10px;
  background:linear-gradient(90deg,rgba(20,14,8,.35),transparent);
  animation:slideIn .28s ease-out;
}
@keyframes slideIn{from{opacity:0;transform:translateX(-10px);}to{opacity:1;transform:none;}}
#prompt{
  position:absolute;left:50%;bottom:92px;transform:translateX(-50%);
  font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:#ffe7b3;
  background:rgba(8,12,16,.76);border:1px solid rgba(240,164,74,.35);border-radius:999px;
  padding:7px 16px;opacity:0;transition:opacity .18s,transform .18s;white-space:nowrap;
  box-shadow:0 8px 24px rgba(0,0,0,.35), 0 0 20px rgba(240,164,74,.08);
}
#prompt.on{opacity:1;transform:translateX(-50%) translateY(-2px);}

/* ---------- overlays ---------- */
.overlay{
  position:fixed;inset:0;z-index:20;display:flex;align-items:center;justify-content:center;
  background:radial-gradient(120% 90% at 50% 30%,rgba(10,14,20,.08),rgba(3,5,8,.38) 72%);
  padding:24px;overflow:auto;
}
#start.overlay{background:radial-gradient(120% 90% at 50% 35%,rgba(8,12,18,.02),rgba(3,5,8,.28) 68%);}
#over.overlay{background:radial-gradient(120% 90% at 50% 30%,rgba(10,8,8,.15),rgba(3,3,5,.55) 72%);}
.overlay.hidden{display:none;}
.panel{
  width:min(700px,100%);text-align:center;
  background:linear-gradient(180deg,rgba(24,32,28,.78),rgba(8,12,12,.88));
  border:1px solid rgba(240,220,180,.24);border-radius:24px;
  padding:32px 34px 26px;
  box-shadow:0 1px 0 rgba(255,245,220,.12) inset, 0 -1px 0 rgba(0,0,0,.6) inset,
             0 50px 120px rgba(0,0,0,.72), 0 0 0 1px rgba(0,0,0,.4),
             0 0 120px rgba(233,169,79,.08);
  position:relative;overflow:hidden;
  backdrop-filter:blur(4px);
  -webkit-backdrop-filter:blur(4px);
}
.panel::before{
  content:"";position:absolute;inset:-20%;pointer-events:none;
  background:radial-gradient(55% 40% at 50% 0%,rgba(240,164,74,.16),transparent 70%);
}
.panel::after{
  content:"";position:absolute;left:24px;right:24px;top:0;height:1px;
  background:linear-gradient(90deg,transparent,rgba(255,220,160,.45),transparent);
}
.eyebrow{margin:0 0 12px;font-size:9.5px;letter-spacing:.48em;text-transform:uppercase;color:var(--amber);opacity:.95;position:relative;}
.panel h1{
  margin:0;font-size:clamp(40px,7vw,64px);line-height:.92;letter-spacing:.14em;
  text-transform:uppercase;font-weight:400;position:relative;
  background:linear-gradient(180deg,#fffaf0 12%,#f0c878 55%,#d8923a 100%);
  -webkit-background-clip:text;background-clip:text;color:transparent;
  filter:drop-shadow(0 10px 34px rgba(240,164,74,.45));
}
.panel h1 span{display:block;font-size:.38em;letter-spacing:.46em;margin-top:12px;background:none;-webkit-text-fill-color:#d4c7a8;color:#d4c7a8;filter:none;}
.lede{margin:16px auto 20px;max-width:48ch;font-size:13px;line-height:1.7;color:#c3bea8;position:relative;}

.keys{
  display:grid;grid-template-columns:1fr 1fr;gap:8px 14px;text-align:left;
  margin:0 auto 20px;max-width:540px;font-size:11.5px;color:#b8bca8;position:relative;
}
.keys div{
  display:flex;align-items:center;gap:10px;padding:6px 10px;border-radius:10px;
  background:linear-gradient(180deg,rgba(255,255,255,.045),rgba(255,255,255,.02));
  border:1px solid rgba(255,255,255,.04);
}
.keys .kw{flex:0 0 96px;display:flex;gap:3px;align-items:center;}
.keys .kw kbd{min-width:20px;text-align:center;padding:1px 4px;}
.keys .kw.wide kbd{min-width:16px;padding:1px 3px;font-size:10px;}
.keys i{font-style:normal;line-height:1.35;color:#c5cab8;}

.cta-row{display:flex;gap:12px;justify-content:center;align-items:center;flex-wrap:wrap;position:relative;}
button{
  pointer-events:auto;cursor:pointer;font-family:inherit;
  font-size:12px;letter-spacing:.28em;text-transform:uppercase;
  padding:14px 34px;border-radius:999px;color:#1a1206;
  background:linear-gradient(180deg,#ffe0a8,#e9a94f 60%,#d89132);
  border:1px solid rgba(255,235,200,.6);
  box-shadow:0 12px 34px rgba(233,169,79,.32), inset 0 1px 0 rgba(255,255,255,.65), 0 0 0 1px rgba(120,70,10,.2);
  transition:transform .12s,box-shadow .2s,filter .2s;
}
button:hover{transform:translateY(-1px);filter:brightness(1.05);box-shadow:0 18px 42px rgba(233,169,79,.4), inset 0 1px 0 rgba(255,255,255,.7);}
button:active{transform:translateY(1px);}
.foot{margin:14px 0 0;font-size:10.5px;letter-spacing:.22em;text-transform:uppercase;color:#8a917d;position:relative;}
.foot kbd{vertical-align:middle;}

.finalscore{margin:8px 0 2px;position:relative;}
.finalscore b{
  display:block;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;
  font-size:clamp(50px,10vw,78px);line-height:1;color:#ffe8b4;
  text-shadow:0 0 50px rgba(240,164,74,.45), 0 4px 18px rgba(0,0,0,.5);
}
.finalscore span{font-size:9px;letter-spacing:.42em;text-transform:uppercase;color:var(--dim);}
.breakdown{
  margin:18px auto 6px;max-width:400px;display:flex;flex-direction:column;gap:7px;
  font-size:12px;color:#babaa6;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;position:relative;
}
.breakdown div{display:flex;justify-content:space-between;border-bottom:1px dotted rgba(255,255,255,.13);padding-bottom:6px;}
.breakdown div b{color:#ffe7b0;font-weight:400;}

@media (max-width:760px){
  #hud{gap:6px;}
  .titlecard{min-width:0;padding:8px 10px;}
  .brand-mark{display:none;}
  .brand{font-size:12px;letter-spacing:.22em;}
  .statcard{flex-basis:180px;max-width:none;padding:8px 10px;}
  .scorecard{min-width:84px;padding:8px 10px;}
  .scorecard b{font-size:17px;}
  .keys{grid-template-columns:1fr;max-width:340px;}
  #inv{top:auto;bottom:118px;right:8px;width:154px;padding:9px 10px;}
  #help{font-size:10px;gap:4px 9px;padding:7px 10px;}
  #log{bottom:148px;max-width:58vw;left:10px;}
  .panel{padding:24px 18px 20px;border-radius:18px;}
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
      <div class="brand-mark" aria-hidden="true"></div>
      <div class="brand">Duskfall<span>last light</span></div>
    </div>
    <div class="card statcard">
      <div class="statrow"><div class="ico">&#9829;</div><div class="bar hp"><div class="fill" id="hpFill"></div><div class="ticks"></div><span class="cap">health</span><span class="num" id="hpText">100</span></div></div>
      <div class="statrow"><div class="ico">&#127830;</div><div class="bar hunger"><div class="fill" id="hungerFill"></div><div class="ticks"></div><span class="cap">hunger</span><span class="num" id="hungerText">100</span></div></div>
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
    <span><kbd>E</kbd> gather</span>
    <span><kbd>F</kbd> eat</span>
    <span><kbd>Space</kbd> attack</span>
    <span><kbd>B</kbd> campfire</span>
    <span><kbd>V</kbd> wall</span>
    <span><kbd>P</kbd> pause</span>
  </div>
</div>

<section id="start" class="overlay">
  <div class="panel">
    <p class="eyebrow">one fire &middot; one night at a time</p>
    <h1>Duskfall<span>Last Light</span></h1>
    <p class="lede">The wood is cold and the dark has teeth. Gather what you can, keep a fire burning, and survive until dawn.</p>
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
    <div class="cta-row"><button id="startBtn">Enter the wood</button></div>
    <p class="foot">press <kbd>Enter</kbd> to begin</p>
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
    <div class="cta-row"><button id="restartBtn">Try again</button></div>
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
  var FLOWER_COUNT = 90;
  var GRASS_TUFT_COUNT = 140;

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
  var groundDecor = null;
  var stars = null;
  var shakeX = 0, shakeY = 0;
  var titleCamA = 0;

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
    c.width = 192; c.height = 192;
    var g = c.getContext("2d");
    g.fillStyle = "#1a281a";
    g.fillRect(0, 0, 192, 192);
    var i, x, y;
    for (i = 0; i < 34; i++) {
      g.fillStyle = "rgba(" + rndInt(20, 42) + "," + rndInt(48, 72) + "," + rndInt(24, 42) + "," + rnd(0.35, 0.75).toFixed(2) + ")";
      g.beginPath();
      g.ellipse(rnd(0, 192), rnd(0, 192), rnd(10, 34), rnd(7, 22), rnd(0, 3.14), 0, TAU);
      g.fill();
    }
    for (i = 0; i < 18; i++) {
      g.fillStyle = "rgba(78,62,38," + rnd(0.06, 0.14).toFixed(2) + ")";
      g.beginPath();
      g.ellipse(rnd(0, 192), rnd(0, 192), rnd(8, 20), rnd(4, 10), rnd(0, 3.14), 0, TAU);
      g.fill();
    }
    for (i = 0; i < 420; i++) {
      x = rnd(0, 192); y = rnd(0, 192);
      var h = rnd(2, 7);
      var lean = rnd(-2.5, 2.5);
      g.strokeStyle = "rgba(" + rndInt(60, 115) + "," + rndInt(110, 155) + "," + rndInt(55, 95) + "," + rnd(0.12, 0.28).toFixed(2) + ")";
      g.lineWidth = rnd(0.6, 1.2);
      g.beginPath();
      g.moveTo(x, y);
      g.quadraticCurveTo(x + lean * 0.5, y - h * 0.6, x + lean, y - h);
      g.stroke();
    }
    for (i = 0; i < 900; i++) {
      x = rnd(0, 192); y = rnd(0, 192);
      g.fillStyle = "rgba(" + rndInt(40, 90) + "," + rndInt(70, 120) + "," + rndInt(35, 70) + "," + rnd(0.04, 0.12).toFixed(2) + ")";
      g.fillRect(x, y, 1, 1);
    }
    grassPattern = ctx.createPattern(c, "repeat");
  }

  function makeStars() {
    if (stars) return;
    stars = [];
    for (var i = 0; i < 180; i++) {
      stars.push({ x: Math.random(), y: Math.random() * 0.72, r: rnd(0.4, 1.8), a: rnd(0.3, 1), tw: rnd(0.8, 2.4), ph: rnd(0, TAU) });
    }
  }

  function makeGroundDecor() {
    if (groundDecor) return;
    groundDecor = [];
    var i, o;
    for (i = 0; i < 14; i++) {
      o = { kind: "path", x: rnd(180, WORLD_W - 180), y: rnd(180, WORLD_H - 180), r: rnd(60, 130), sx: rnd(0.5, 1.4), sy: rnd(0.3, 0.7), rot: rnd(0, TAU), a: rnd(0.05, 0.11) };
      groundDecor.push(o);
    }
    for (i = 0; i < FLOWER_COUNT; i++) {
      groundDecor.push({ kind: "flower", x: rnd(40, WORLD_W - 40), y: rnd(40, WORLD_H - 40), c: pick(["#f0c86a","#e8a0b0","#b8d0ff","#f2a45a","#d7b0ff"]), r: rnd(1.8, 3.2), ph: rnd(0, TAU) });
    }
    for (i = 0; i < GRASS_TUFT_COUNT; i++) {
      groundDecor.push({ kind: "tuft", x: rnd(20, WORLD_W - 20), y: rnd(20, WORLD_H - 20), h: rnd(5, 11), lean: rnd(-3, 3), a: rnd(0.18, 0.35) });
    }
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
      hitFlash: 0,
      gatherFlash: 0,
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

    makeStars();
    makeGroundDecor();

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
    document.body.classList.remove("overlaying", "title-mode");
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
    document.body.classList.remove("title-mode");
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
      burst(tree.x, tree.y - 30 * tree.scale, "#9a7449", 8, 95);
      burst(tree.x, tree.y - 45 * tree.scale, "#6d9b5a", 4, 55);
      g.wood += 1;
      g.gatheredWood += 1;
      g.gatherFlash = 0.08;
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
      burst(bush.x, bush.y - 6, "#cf3f3a", 9, 85);
      burst(bush.x, bush.y - 10, "#ff8080", 4, 50);
      g.gatherFlash = 0.08;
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
    burst(s.x, s.y, "#ffb45e", 16, 130);
    burst(s.x, s.y - 8, "#ff7a2a", 8, 70);
    g.shake = Math.max(g.shake, 2.5);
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
    game.hitFlash = 0.28;
    burst(p.x, p.y, "#d2453f", 10, 130);
    burst(p.x, p.y - 10, "#ff6b60", 5, 70);
    floater(p.x, p.y - 26, "-" + Math.round(amount) + " HP", "#ff8d84");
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
    if (g.hitFlash > 0) g.hitFlash = Math.max(0, g.hitFlash - dt * 4.5);
    if (g.gatherFlash > 0) g.gatherFlash = Math.max(0, g.gatherFlash - dt * 6);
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
      if (Math.random() < dt * 2.2) {
        g.particles.push({ x: f.x + rnd(-6, 6), y: f.y - 8, vx: rnd(-10, 10), vy: rnd(-38, -18), life: rnd(0.5, 1.1), max: 1.1, size: rnd(1, 2.2), color: pick(["#ffcf7a","#ff9a3a","#ff6a2a"]) });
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
      q.vx *= Math.pow(0.3, dt);
      q.vy *= Math.pow(0.3, dt);
    }
    // slow cinematic pan behind title / death screens
    if (g.screen !== "play") {
      titleCamA += dt * 0.045;
      var tx = WORLD_W * 0.5 + Math.cos(titleCamA) * 220 + Math.sin(titleCamA * 0.7) * 60;
      var ty = WORLD_H * 0.5 + Math.sin(titleCamA * 0.8) * 140;
      g.cam.x = lerp(g.cam.x, tx, 1 - Math.pow(0.015, dt));
      g.cam.y = lerp(g.cam.y, ty, 1 - Math.pow(0.015, dt));
      // ambient firefly-like particles on title
      if (Math.random() < dt * 2.5) {
        var px = g.cam.x + rnd(-vw * 0.5, vw * 0.5);
        var py = g.cam.y + rnd(-vh * 0.4, vh * 0.4);
        g.particles.push({ x: px, y: py, vx: rnd(-8, 8), vy: rnd(-12, -2), life: rnd(1.5, 3), max: 3, size: rnd(1, 2.2), color: "rgba(255,220,150,0.7)" });
      }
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
    el.hpFill.style.filter = p.hp < 28 ? "brightness(1.25) saturate(1.4)" : "";
    el.hungerFill.style.filter = p.hunger < 28 ? "brightness(1.2) saturate(1.3)" : "";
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
    makeGroundDecor();
    ctx.save();
    ctx.translate(vw / 2 - cam.x, vh / 2 - cam.y);

    ctx.fillStyle = "#080c0a";
    ctx.fillRect(cam.x - vw, cam.y - vh, WORLD_W + vw * 2, WORLD_H + vh * 2);

    ctx.fillStyle = grassPattern || "#1b2a1c";
    ctx.fillRect(0, 0, WORLD_W, WORLD_H);

    // dirt paths / clearings
    var i, d;
    for (i = 0; i < groundDecor.length; i++) {
      d = groundDecor[i];
      if (d.kind !== "path") continue;
      ctx.save();
      ctx.translate(d.x, d.y);
      ctx.rotate(d.rot);
      ctx.scale(d.sx, d.sy);
      var pg = ctx.createRadialGradient(0, 0, d.r * 0.1, 0, 0, d.r);
      pg.addColorStop(0, "rgba(92,74,48," + d.a + ")");
      pg.addColorStop(1, "rgba(92,74,48,0)");
      ctx.fillStyle = pg;
      ctx.beginPath();
      ctx.arc(0, 0, d.r, 0, TAU);
      ctx.fill();
      ctx.restore();
    }

    // worn ground at the centre
    var g0 = ctx.createRadialGradient(WORLD_W / 2, WORLD_H / 2, 30, WORLD_W / 2, WORLD_H / 2, 340);
    g0.addColorStop(0, "rgba(104,86,56,0.42)");
    g0.addColorStop(0.45, "rgba(78,64,42,0.18)");
    g0.addColorStop(1, "rgba(86,74,52,0)");
    ctx.fillStyle = g0;
    ctx.beginPath();
    ctx.arc(WORLD_W / 2, WORLD_H / 2, 340, 0, TAU);
    ctx.fill();

    // ground decor: tufts and flowers
    for (i = 0; i < groundDecor.length; i++) {
      d = groundDecor[i];
      if (d.kind === "tuft") {
        ctx.strokeStyle = "rgba(95,135,75," + d.a + ")";
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(d.x, d.y);
        ctx.quadraticCurveTo(d.x + d.lean * 0.4, d.y - d.h * 0.6, d.x + d.lean, d.y - d.h);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(d.x + 2, d.y);
        ctx.quadraticCurveTo(d.x + 2 + d.lean * 0.3, d.y - d.h * 0.5, d.x + 2 + d.lean * 0.7, d.y - d.h * 0.75);
        ctx.stroke();
      } else if (d.kind === "flower") {
        ctx.fillStyle = d.c;
        ctx.globalAlpha = 0.75;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, TAU);
        ctx.fill();
        ctx.fillStyle = "#ffe7a0";
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r * 0.35, 0, TAU);
        ctx.fill();
        ctx.globalAlpha = 1;
      }
    }

    // border of the known world
    ctx.strokeStyle = "rgba(0,0,0,0.55)";
    ctx.lineWidth = 28;
    ctx.strokeRect(0, 0, WORLD_W, WORLD_H);
    ctx.strokeStyle = "rgba(240,220,180,0.08)";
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
    var sway = Math.sin(game.t * 1.05 + t.sway) * 2.6;
    var shake = t.shake > 0 ? Math.sin(game.t * 60) * t.shake * 16 : 0;
    var x = t.x + shake;
    var y = t.y;

    shadow(x + 2, y + 5, 28 * s, 10 * s);

    if (t.dead) {
      ctx.fillStyle = "#4a3728";
      ctx.beginPath();
      ctx.ellipse(x, y - 2, 9 * s, 5.5 * s, 0, 0, TAU);
      ctx.fill();
      ctx.fillStyle = "#6b5238";
      ctx.beginPath();
      ctx.ellipse(x, y - 4, 7 * s, 4 * s, 0, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = "#5a422d";
      ctx.lineWidth = 2.2 * s;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(x - 2 * s, y - 5);
      ctx.lineTo(x - 8 * s, y - 16 * s);
      ctx.moveTo(x + 2 * s, y - 5);
      ctx.lineTo(x + 7 * s, y - 13 * s);
      ctx.stroke();
      return;
    }

    var trunkH = 32 * s;
    var cy = y - trunkH - 14 * s + sway * 0.3;

    // canopy shadow on ground (soft)
    ctx.fillStyle = "rgba(10,20,10,0.10)";
    ctx.beginPath();
    ctx.ellipse(x + 10 * s, y + 8, 22 * s, 7 * s, 0.2, 0, TAU);
    ctx.fill();

    // trunk
    ctx.fillStyle = "#4b3624";
    ctx.beginPath();
    ctx.moveTo(x - 7 * s, y);
    ctx.quadraticCurveTo(x - 6 * s, y - trunkH * 0.5, x - 4.5 * s, y - trunkH);
    ctx.lineTo(x + 4.5 * s, y - trunkH);
    ctx.quadraticCurveTo(x + 6 * s, y - trunkH * 0.5, x + 7 * s, y);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#654630";
    ctx.beginPath();
    ctx.moveTo(x - 2.5 * s, y - 1);
    ctx.lineTo(x + 1.5 * s, y - 1);
    ctx.lineTo(x + 1.2 * s, y - trunkH + 1);
    ctx.lineTo(x - 2.2 * s, y - trunkH + 1);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "rgba(30,18,10,0.22)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x - 4 * s, y - trunkH * 0.35); ctx.lineTo(x + 1 * s, y - trunkH * 0.42);
    ctx.moveTo(x - 3 * s, y - trunkH * 0.65); ctx.lineTo(x + 2 * s, y - trunkH * 0.72);
    ctx.stroke();

    // canopy layers
    var base = t.hue > 0 ? "#243f22" : "#203a20";
    var mid = t.hue > 0 ? "#335d30" : "#2f5530";
    var light = t.hue > 0 ? "#487843" : "#416d3d";
    var hi = "rgba(185,230,155,0.18)";

    ctx.fillStyle = base;
    ctx.beginPath();
    ctx.arc(x - 14 * s, cy + 5 * s, 18 * s, 0, TAU);
    ctx.arc(x + 14 * s, cy + 5 * s, 18 * s, 0, TAU);
    ctx.arc(x, cy - 12 * s, 21 * s, 0, TAU);
    ctx.arc(x, cy + 9 * s, 19 * s, 0, TAU);
    ctx.fill();

    ctx.fillStyle = mid;
    ctx.beginPath();
    ctx.arc(x - 9 * s + sway * 0.3, cy - 2 * s, 14 * s, 0, TAU);
    ctx.arc(x + 10 * s + sway * 0.2, cy + 1 * s, 13 * s, 0, TAU);
    ctx.arc(x + sway * 0.2, cy - 12 * s, 14 * s, 0, TAU);
    ctx.fill();

    ctx.fillStyle = light;
    ctx.beginPath();
    ctx.arc(x - 5 * s + sway, cy - 7 * s, 10 * s, 0, TAU);
    ctx.arc(x + 7 * s + sway * 0.6, cy - 1 * s, 8 * s, 0, TAU);
    ctx.arc(x + sway * 0.8, cy - 15 * s, 7.5 * s, 0, TAU);
    ctx.fill();

    ctx.fillStyle = hi;
    ctx.beginPath();
    ctx.arc(x - 7 * s + sway, cy - 14 * s, 5.5 * s, 0, TAU);
    ctx.arc(x + 4 * s, cy - 8 * s, 3.5 * s, 0, TAU);
    ctx.fill();
  }

  function drawBush(b) {
    var sway = Math.sin(game.t * 1.6 + b.sway) * 1.5;
    var shake = b.shake > 0 ? Math.sin(game.t * 55) * b.shake * 10 : 0;
    var x = b.x + sway + shake;
    var y = b.y;
    shadow(x, y + 4, 15, 5.5);
    ctx.fillStyle = "#22381d";
    ctx.beginPath();
    ctx.arc(x - 8, y - 3, 10.5, 0, TAU);
    ctx.arc(x + 8, y - 4, 10, 0, TAU);
    ctx.arc(x, y - 11, 11, 0, TAU);
    ctx.fill();
    ctx.fillStyle = "#35572c";
    ctx.beginPath();
    ctx.arc(x - 4, y - 9, 7.5, 0, TAU);
    ctx.arc(x + 5, y - 6, 6.5, 0, TAU);
    ctx.arc(x + 1, y - 13, 6, 0, TAU);
    ctx.fill();
    ctx.fillStyle = "rgba(150,200,120,0.16)";
    ctx.beginPath();
    ctx.arc(x - 5, y - 12, 4, 0, TAU);
    ctx.fill();
    if (b.berries > 0) {
      var spots = [[-7, -8, 2.6], [4, -12, 2.5], [1, -2, 2.4], [9, -7, 2.3], [-1, -14, 2.2]];
      for (var i = 0; i < b.berries + 2 && i < spots.length; i++) {
        ctx.fillStyle = "#c73732";
        ctx.beginPath();
        ctx.arc(x + spots[i][0], y + spots[i][1], spots[i][2], 0, TAU);
        ctx.fill();
        ctx.fillStyle = "rgba(255,190,180,0.55)";
        ctx.beginPath();
        ctx.arc(x + spots[i][0] - 0.7, y + spots[i][1] - 0.8, spots[i][2] * 0.35, 0, TAU);
        ctx.fill();
      }
    } else {
      ctx.fillStyle = "rgba(90,120,70,0.25)";
      ctx.beginPath(); ctx.arc(x, y - 8, 4, 0, TAU); ctx.fill();
    }
  }

  function drawRock(r) {
    var x = r.x, y = r.y;
    shadow(x + 2, y + 4, r.r * 1.05, r.r * 0.38);
    var tones = ["#5a605d", "#686d68", "#525956"];
    var tones2 = ["#747a76", "#808680", "#6a716d"];
    ctx.fillStyle = tones[r.tone % 3];
    ctx.beginPath();
    var pts = 8;
    for (var i = 0; i < pts; i++) {
      var a = r.rot + (i / pts) * TAU;
      var rad = r.r * (0.78 + ((i * 37 + r.tone * 13) % 12) / 45);
      var px = x + Math.cos(a) * rad;
      var py = y - 3 + Math.sin(a) * rad * 0.68;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = tones2[r.tone % 3];
    ctx.beginPath();
    for (var j = 0; j < pts; j++) {
      var a2 = r.rot + (j / pts) * TAU;
      var rad2 = r.r * (0.52 + ((j * 19 + 7) % 10) / 50);
      var px2 = x - r.r * 0.08 + Math.cos(a2) * rad2;
      var py2 = y - r.r * 0.18 + Math.sin(a2) * rad2 * 0.62;
      if (j === 0) ctx.moveTo(px2, py2); else ctx.lineTo(px2, py2);
    }
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "rgba(0,0,0,0.12)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x - r.r * 0.2, y - r.r * 0.1); ctx.lineTo(x + r.r * 0.15, y + r.r * 0.05);
    ctx.moveTo(x - r.r * 0.05, y - r.r * 0.35); ctx.lineTo(x + r.r * 0.1, y - r.r * 0.05);
    ctx.stroke();
    ctx.fillStyle = "rgba(255,255,255,0.11)";
    ctx.beginPath();
    ctx.ellipse(x - r.r * 0.22, y - r.r * 0.35, r.r * 0.32, r.r * 0.14, -0.3, 0, TAU);
    ctx.fill();
    ctx.fillStyle = "rgba(70,120,70,0.22)";
    ctx.beginPath();
    ctx.ellipse(x + r.r * 0.24, y + r.r * 0.22, r.r * 0.36, r.r * 0.16, 0.5, 0, TAU);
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
    var pulse = 1 + Math.sin(game.t * 6 + f.flick) * 0.06 + Math.sin(game.t * 14 + f.flick) * 0.02;
    if (grow < 0.02) return;

    // pit glow
    var pg = ctx.createRadialGradient(x, y, 2, x, y, 22);
    pg.addColorStop(0, "rgba(255,180,80,0.25)");
    pg.addColorStop(1, "rgba(255,120,30,0)");
    ctx.fillStyle = pg;
    ctx.beginPath(); ctx.arc(x, y, 22, 0, TAU); ctx.fill();

    // stones
    for (var i = 0; i < 8; i++) {
      var a = (i / 8) * TAU + 0.2;
      var sx = x + Math.cos(a) * 15;
      var sy = y + Math.sin(a) * 8;
      ctx.fillStyle = i % 2 ? "#555a56" : "#454a46";
      ctx.beginPath();
      ctx.ellipse(sx, sy, 4.4, 3, a, 0, TAU);
      ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,0.08)";
      ctx.beginPath();
      ctx.ellipse(sx - 1, sy - 1, 2, 1.2, a, 0, TAU);
      ctx.fill();
    }

    // logs
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(0.45);
    ctx.fillStyle = "#5f4026";
    roundRect(ctx, -12, -3, 24, 6, 2); ctx.fill();
    ctx.fillStyle = "#7a5432";
    roundRect(ctx, -11, -2.2, 22, 2.5, 1.5); ctx.fill();
    ctx.rotate(-0.95);
    ctx.fillStyle = "#6b482a";
    roundRect(ctx, -11, -2.8, 22, 5.6, 2); ctx.fill();
    ctx.fillStyle = "#88603a";
    roundRect(ctx, -10, -2, 20, 2.2, 1.2); ctx.fill();
    ctx.restore();

    // flames
    var h = 22 * pulse * grow;
    var flick = Math.sin(game.t * 11 + f.flick) * 3.5 * grow;
    var flick2 = Math.sin(game.t * 17 + f.flick * 1.7) * 1.8 * grow;
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.fillStyle = "rgba(255,120,30,0.18)";
    ctx.beginPath();
    ctx.ellipse(x, y - h * 0.3, 16 * grow, 20 * grow, 0, 0, TAU);
    ctx.fill();
    ctx.restore();

    ctx.fillStyle = "#e04d18";
    ctx.beginPath();
    ctx.moveTo(x - 9 * grow, y + 1);
    ctx.quadraticCurveTo(x - 10 * grow, y - h * 0.35, x + flick * 0.5, y - h);
    ctx.quadraticCurveTo(x + 10 * grow, y - h * 0.35, x + 9 * grow, y + 1);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#ff922f";
    ctx.beginPath();
    ctx.moveTo(x - 6 * grow, y + 1);
    ctx.quadraticCurveTo(x - 6 * grow, y - h * 0.4, x + flick * 0.35 + flick2 * 0.2, y - h * 0.82);
    ctx.quadraticCurveTo(x + 6 * grow, y - h * 0.4, x + 6 * grow, y + 1);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#ffd36a";
    ctx.beginPath();
    ctx.moveTo(x - 3.2 * grow, y);
    ctx.quadraticCurveTo(x - 2, y - h * 0.35, x + flick * 0.2, y - h * 0.58);
    ctx.quadraticCurveTo(x + 2.5, y - h * 0.35, x + 3.2 * grow, y);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "rgba(255,245,200,0.9)";
    ctx.beginPath();
    ctx.ellipse(x + flick * 0.15, y - h * 0.22, 2.4 * grow, h * 0.22, 0, 0, TAU);
    ctx.fill();

    // embers
    for (var e2 = 0; e2 < 4; e2++) {
      var t2 = (game.t * 1.3 + f.flick + e2 * 1.3) % 1;
      var ax = x + Math.sin((game.t * 1.5 + e2) * 2.7) * 10 * (1 - t2 * 0.5);
      var ay = y - 8 - t2 * 38;
      ctx.fillStyle = "rgba(255," + (170 + e2 * 15) + ",90," + (0.75 * (1 - t2)).toFixed(2) + ")";
      ctx.beginPath();
      ctx.arc(ax, ay, 1.5 * (1 - t2 * 0.4), 0, TAU);
      ctx.fill();
    }
  }

  function roundRect(c, x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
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
    var moving = p.moving;
    var bob = Math.sin(p.step) * (moving ? 1.8 : 0.5);
    var sway = Math.sin(p.step * 0.5) * (moving ? 1.2 : 0);
    var x = p.x + sway * 0.15, y = p.y + bob;
    var flash = p.hurt > 0 && Math.floor(p.hurt * 30) % 2 === 0;
    var fwd = p.face;
    var side = fwd + Math.PI / 2;

    shadow(p.x, p.y + 9, 14, 5.5);

    // subtle aura
    var aura = ctx.createRadialGradient(x, y - 2, 2, x, y - 2, 22);
    aura.addColorStop(0, "rgba(255,244,214,0.10)");
    aura.addColorStop(1, "rgba(255,244,214,0)");
    ctx.fillStyle = aura;
    ctx.beginPath(); ctx.arc(x, y - 2, 22, 0, TAU); ctx.fill();

    // legs / boots
    var legSpread = moving ? Math.sin(p.step) * 3.2 : 0.8;
    ctx.strokeStyle = "#3a3328";
    ctx.lineWidth = 3.2;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x - 2.5, y + 4);
    ctx.lineTo(x - 3.5 - legSpread, y + 10);
    ctx.moveTo(x + 2.5, y + 4);
    ctx.lineTo(x + 3.5 + legSpread, y + 10);
    ctx.stroke();
    ctx.strokeStyle = "#5a4632";
    ctx.lineWidth = 3.6;
    ctx.beginPath();
    ctx.moveTo(x - 3.5 - legSpread, y + 9); ctx.lineTo(x - 4.5 - legSpread, y + 11);
    ctx.moveTo(x + 3.5 + legSpread, y + 9); ctx.lineTo(x + 4.5 + legSpread, y + 11);
    ctx.stroke();

    // cloak/body
    var cloak = flash ? "#ffb0a4" : "#687d66";
    var cloakDark = flash ? "#d98a80" : "#4a5a49";
    ctx.fillStyle = cloakDark;
    ctx.beginPath();
    ctx.moveTo(x - 10, y + 6);
    ctx.quadraticCurveTo(x - 13, y - 2, x - 6, y - 10);
    ctx.lineTo(x + 6, y - 10);
    ctx.quadraticCurveTo(x + 13, y - 2, x + 10, y + 6);
    ctx.quadraticCurveTo(x, y + 9, x - 10, y + 6);
    ctx.fill();
    ctx.fillStyle = cloak;
    ctx.beginPath();
    ctx.ellipse(x - 1, y - 2, 9.5, 11, 0, 0, TAU);
    ctx.fill();

    // belt
    ctx.strokeStyle = "#6a5238";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(x - 7, y + 2);
    ctx.quadraticCurveTo(x, y + 4, x + 7, y + 2);
    ctx.stroke();
    ctx.fillStyle = "#cfa85a";
    ctx.fillRect(x - 1.8, y + 0.8, 3.6, 2.8);

    // pack
    var pxp = x - Math.cos(fwd) * 9;
    var pyp = y - Math.sin(fwd) * 9 + 1;
    ctx.fillStyle = "#6a5238";
    ctx.beginPath();
    ctx.ellipse(pxp, pyp, 5.5, 4.4, fwd, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = "#856643";
    ctx.lineWidth = 1;
    ctx.stroke();

    // arm
    var armA = p.swing > 0 ? fwd + 0.2 : fwd + 0.65;
    var handX = x + Math.cos(armA) * 11;
    var handY = y + Math.sin(armA) * 11 - 1;
    ctx.strokeStyle = flash ? "#ffd8cf" : "#7a8d77";
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(side) * 4, y - 4);
    ctx.lineTo(handX, handY);
    ctx.stroke();

    // head/hood
    ctx.fillStyle = flash ? "#ffe0d8" : "#ddd0b3";
    ctx.beginPath();
    ctx.arc(x + Math.cos(fwd) * 3.2, y - 7 + Math.sin(fwd) * 2.2, 7.8, 0, TAU);
    ctx.fill();
    ctx.fillStyle = "#2a2b25";
    ctx.beginPath();
    ctx.ellipse(x + Math.cos(fwd) * 6.2, y - 6.5 + Math.sin(fwd) * 3.5, 3.8, 3, fwd, 0, TAU);
    ctx.fill();
    // hood rim
    ctx.strokeStyle = "rgba(255,245,220,0.22)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(x + Math.cos(fwd) * 3.2, y - 7 + Math.sin(fwd) * 2.2, 7.2, fwd - 1.6, fwd + 1.6);
    ctx.stroke();

    // weapon
    if (p.swing > 0) {
      var prog = 1 - p.swing / 0.26;
      var a0 = fwd - 1.2;
      var a1 = a0 + 2.4 * prog;
      ctx.strokeStyle = "rgba(255,244,214," + (0.5 * (1 - prog * 0.65)).toFixed(2) + ")";
      ctx.lineWidth = 10 * (1 - prog * 0.45);
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.arc(x, y - 4, 48, a0, Math.max(a0 + 0.001, a1));
      ctx.stroke();
      ctx.strokeStyle = "rgba(255,255,255,0.72)";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(x, y - 4, 54, a0, Math.max(a0 + 0.001, a1));
      ctx.stroke();
      // blade
      var bladeA = a1;
      ctx.strokeStyle = "#e8eef4";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x + Math.cos(bladeA) * 20, y - 4 + Math.sin(bladeA) * 20);
      ctx.lineTo(x + Math.cos(bladeA) * 58, y - 4 + Math.sin(bladeA) * 58);
      ctx.stroke();
    } else {
      var hx = x + Math.cos(fwd + 0.55) * 17;
      var hy = y + Math.sin(fwd + 0.55) * 17 - 2;
      ctx.strokeStyle = "#8a7258";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(x + Math.cos(fwd + 0.55) * 6, y + Math.sin(fwd + 0.55) * 6 - 2);
      ctx.lineTo(x + Math.cos(fwd + 0.55) * 10, y + Math.sin(fwd + 0.55) * 10 - 2);
      ctx.stroke();
      ctx.strokeStyle = "#d7e0e8";
      ctx.lineWidth = 2.8;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(x + Math.cos(fwd + 0.55) * 10, y + Math.sin(fwd + 0.55) * 10 - 2);
      ctx.lineTo(hx, hy);
      ctx.stroke();
      ctx.strokeStyle = "rgba(255,255,255,0.5)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x + Math.cos(fwd + 0.55) * 11, y + Math.sin(fwd + 0.55) * 11 - 3);
      ctx.lineTo(hx - Math.cos(fwd + 0.55) * 2, hy - 1);
      ctx.stroke();
    }
  }

  function drawEnemy(e) {
    var wob = Math.sin(game.t * 3 + e.seed) * 1.8;
    var x = e.x + wob * 0.45;
    var y = e.y + Math.cos(game.t * 2.4 + e.seed) * 1.5;
    var flash = e.flash > 0;
    var bob = Math.sin(game.t * 4.2 + e.seed) * 1.4;

    shadow(e.x, e.y + 7, 14, 5.5);

    // outer aura
    var aura = ctx.createRadialGradient(x, y - 5 + bob, 2, x, y - 5 + bob, 30);
    aura.addColorStop(0, flash ? "rgba(200,180,255,0.35)" : "rgba(120,90,220,0.32)");
    aura.addColorStop(0.5, "rgba(80,50,160,0.12)");
    aura.addColorStop(1, "rgba(80,50,160,0)");
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(x, y - 5 + bob, 30, 0, TAU);
    ctx.fill();

    // tendrils / smoke base
    ctx.strokeStyle = flash ? "rgba(160,140,220,0.7)" : "rgba(50,35,95,0.85)";
    ctx.lineWidth = 2.2;
    ctx.lineCap = "round";
    for (var i = 0; i < 4; i++) {
      var a = game.t * 2.2 + e.seed + i * 1.57;
      var len = 10 + Math.sin(game.t * 3 + i) * 3;
      ctx.beginPath();
      ctx.moveTo(x + Math.cos(a) * 7, y + 3 + bob);
      ctx.quadraticCurveTo(x + Math.cos(a) * (len * 0.7), y + 8 + bob, x + Math.cos(a + 0.3) * len, y + 12 + Math.sin(a * 1.6) * 3);
      ctx.stroke();
    }

    // body
    ctx.fillStyle = flash ? "#ddd0ff" : "#1d1833";
    ctx.beginPath();
    ctx.moveTo(x, y - 20 + bob);
    ctx.bezierCurveTo(x + 16, y - 16 + bob, x + 14 + wob * 0.3, y + 8 + bob, x, y + 10 + bob);
    ctx.bezierCurveTo(x - 14 - wob * 0.3, y + 8 + bob, x - 16, y - 16 + bob, x, y - 20 + bob);
    ctx.fill();

    // inner body highlight
    ctx.fillStyle = flash ? "#f0e8ff" : "#332858";
    ctx.beginPath();
    ctx.ellipse(x - 2, y - 7 + bob, 7.5, 9, -0.1, 0, TAU);
    ctx.fill();

    // claws
    ctx.strokeStyle = flash ? "#cfc0f0" : "#4a3a7a";
    ctx.lineWidth = 1.8;
    var dir = Math.atan2(game.player.y - e.y, game.player.x - e.x);
    for (var c = -1; c <= 1; c += 2) {
      var ca = dir + c * 0.45;
      ctx.beginPath();
      ctx.moveTo(x + Math.cos(ca) * 10, y - 2 + bob + Math.sin(ca) * 4);
      ctx.lineTo(x + Math.cos(ca) * 17, y - 1 + bob + Math.sin(ca) * 8);
      ctx.stroke();
    }

    // eyes (glowing)
    var ex = Math.cos(dir) * 1.2;
    var ey = Math.sin(dir) * 1.2;
    ctx.fillStyle = "rgba(255,80,80,0.25)";
    ctx.beginPath();
    ctx.arc(x - 4 + ex, y - 9 + ey + bob, 4.5, 0, TAU);
    ctx.arc(x + 4 + ex, y - 9 + ey + bob, 4.5, 0, TAU);
    ctx.fill();
    ctx.fillStyle = "#ff5a5a";
    ctx.beginPath();
    ctx.arc(x - 4 + ex, y - 9 + ey + bob, 2.3, 0, TAU);
    ctx.arc(x + 4 + ex, y - 9 + ey + bob, 2.3, 0, TAU);
    ctx.fill();
    ctx.fillStyle = "#ffe0e0";
    ctx.beginPath();
    ctx.arc(x - 3.5 + ex, y - 9.5 + ey + bob, 0.9, 0, TAU);
    ctx.arc(x + 4.5 + ex, y - 9.5 + ey + bob, 0.9, 0, TAU);
    ctx.fill();

    // health pip
    if (e.hp < e.maxHp) {
      var bw = 28, hp = clamp(e.hp / e.maxHp, 0, 1);
      ctx.fillStyle = "rgba(0,0,0,0.6)";
      ctx.fillRect(x - bw / 2, y - 30, bw, 4);
      ctx.fillStyle = hp > 0.5 ? "#b49aff" : "#ff7070";
      ctx.fillRect(x - bw / 2, y - 30, bw * hp, 4);
      ctx.strokeStyle = "rgba(255,255,255,0.15)";
      ctx.lineWidth = 1;
      ctx.strokeRect(x - bw / 2, y - 30, bw, 4);
    }
  }

  function drawParticles() {
    var ps = game.particles;
    for (var i = 0; i < ps.length; i++) {
      var q = ps[i];
      var a = clamp(q.life / q.max, 0, 1);
      ctx.globalAlpha = a * 0.95;
      ctx.fillStyle = q.color;
      ctx.beginPath();
      ctx.arc(q.x, q.y, q.size * (0.6 + a * 0.6), 0, TAU);
      ctx.fill();
      if (q.size > 2.2) {
        ctx.globalAlpha = a * 0.2;
        ctx.beginPath();
        ctx.arc(q.x, q.y, q.size * 2.2, 0, TAU);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
  }

  function drawFloaters() {
    ctx.save();
    ctx.font = "700 13px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (var i = 0; i < game.floaters.length; i++) {
      var f = game.floaters[i];
      var a = clamp(f.life / f.max, 0, 1);
      ctx.globalAlpha = a;
      ctx.strokeStyle = "rgba(0,0,0," + (0.55 * a).toFixed(2) + ")";
      ctx.lineWidth = 3;
      ctx.strokeText(f.text, f.x, f.y);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, f.x, f.y);
    }
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  function drawSkyTint() {
    var dk = darkness();
    if (dk > 0.01) {
      var nightA = 0.16 * dk;
      ctx.fillStyle = "rgba(8,14,40," + nightA.toFixed(3) + ")";
      ctx.fillRect(0, 0, vw, vh);
    }
    var phase = dayPhase();
    if (phase === "dusk" || phase === "dawn") {
      var t = game.dayTime / DAY_LENGTH;
      var duskAmt = phase === "dusk" ? smooth((t - 0.58) / 0.16) * (1 - smooth((t - 0.70) / 0.06)) : smooth(1 - t / 0.08);
      duskAmt = clamp(duskAmt, 0, 1) * 0.22;
      if (duskAmt > 0.005) {
        var hg = ctx.createLinearGradient(0, vh * 0.25, 0, vh);
        hg.addColorStop(0, "rgba(255,140,60,0)");
        hg.addColorStop(0.55, "rgba(255,120,50," + (duskAmt * 0.3).toFixed(3) + ")");
        hg.addColorStop(1, "rgba(170,55,25," + (duskAmt * 0.5).toFixed(3) + ")");
        ctx.fillStyle = hg;
        ctx.fillRect(0, 0, vw, vh);
      }
    }
  }

  function drawCelestials() {
    var dk = darkness();
    makeStars();
    if (dk > 0.15 && stars) {
      var starA = clamp((dk - 0.15) / 0.5, 0, 1);
      ctx.save();
      for (var i = 0; i < stars.length; i++) {
        var s = stars[i];
        var tw = 0.55 + 0.45 * Math.sin(game.t * s.tw + s.ph);
        var a = s.a * tw * starA;
        if (a < 0.02) continue;
        var sx = s.x * vw;
        var sy = s.y * vh;
        ctx.fillStyle = "rgba(225,238,255," + a.toFixed(3) + ")";
        ctx.beginPath();
        ctx.arc(sx, sy, s.r * (0.7 + tw * 0.4), 0, TAU);
        ctx.fill();
        if (s.r > 1.4 && tw > 0.65) {
          ctx.fillStyle = "rgba(200,225,255," + (a * 0.22).toFixed(3) + ")";
          ctx.beginPath();
          ctx.arc(sx, sy, s.r * 2.8, 0, TAU);
          ctx.fill();
        }
      }
      ctx.restore();
    }
    if (dk > 0.2) {
      var ma = clamp((dk - 0.2) / 0.4, 0, 1);
      var mx = vw * 0.82;
      var my = vh * 0.15;
      var mr = Math.min(vw, vh) * 0.04;
      var mg = ctx.createRadialGradient(mx - mr * 0.3, my - mr * 0.3, mr * 0.2, mx, my, mr * 2.8);
      mg.addColorStop(0, "rgba(220,235,255," + (0.14 * ma).toFixed(3) + ")");
      mg.addColorStop(1, "rgba(180,210,255,0)");
      ctx.fillStyle = mg;
      ctx.beginPath(); ctx.arc(mx, my, mr * 2.8, 0, TAU); ctx.fill();
      ctx.fillStyle = "rgba(236,243,255," + (0.96 * ma).toFixed(3) + ")";
      ctx.beginPath(); ctx.arc(mx, my, mr, 0, TAU); ctx.fill();
      ctx.fillStyle = "rgba(200,215,235," + (0.2 * ma).toFixed(3) + ")";
      ctx.beginPath(); ctx.arc(mx - mr * 0.25, my - mr * 0.1, mr * 0.22, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.arc(mx + mr * 0.28, my + mr * 0.25, mr * 0.15, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.arc(mx + mr * 0.1, my - mr * 0.32, mr * 0.12, 0, TAU); ctx.fill();
      ctx.fillStyle = "rgba(8,14,40," + (0.72 * ma).toFixed(3) + ")";
      ctx.beginPath(); ctx.arc(mx + mr * 0.38, my - mr * 0.05, mr * 0.92, 0, TAU); ctx.fill();
    }
  }

  function drawLighting() {
    var dk = darkness();
    if (dk < 0.02) return;
    var amb = 0.90 * dk;

    lctx.setTransform(1, 0, 0, 1, 0, 0);
    lctx.clearRect(0, 0, lightCv.width, lightCv.height);
    lctx.globalCompositeOperation = "source-over";
    lctx.fillStyle = "rgba(5,8,20," + amb.toFixed(3) + ")";
    lctx.fillRect(0, 0, lightCv.width, lightCv.height);

    lctx.globalCompositeOperation = "destination-out";
    var p = game.player;
    var lights = [{ x: p.x, y: p.y, r: 125 + 100 * dk, a: 0.95 }];
    for (var i = 0; i < game.fires.length; i++) {
      var f = game.fires[i];
      var flicker = 0.93 + Math.sin(game.t * 5.5 + f.flick) * 0.05 + Math.sin(game.t * 13 + f.flick * 2) * 0.02;
      lights.push({ x: f.x, y: f.y, r: f.r * flicker, a: 1 });
    }
    for (var li = 0; li < lights.length; li++) {
      var L = lights[li];
      var sx = L.x - game.cam.x + vw / 2 + shakeX;
      var sy = L.y - game.cam.y + vh / 2 + shakeY;
      var grd = lctx.createRadialGradient(sx, sy, 0, sx, sy, L.r);
      grd.addColorStop(0, "rgba(0,0,0," + (1.0 * L.a).toFixed(3) + ")");
      grd.addColorStop(0.35, "rgba(0,0,0," + (0.95 * L.a).toFixed(3) + ")");
      grd.addColorStop(0.6, "rgba(0,0,0," + (0.6 * L.a).toFixed(3) + ")");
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
        var pulse = 0.92 + Math.sin(game.t * 6 + f2.flick) * 0.08;
        var g2 = ctx.createRadialGradient(fx, fy, 0, fx, fy, f2.r * 0.75 * pulse);
        g2.addColorStop(0, "rgba(255,160,60," + (0.20 * dk).toFixed(3) + ")");
        g2.addColorStop(0.4, "rgba(255,120,40," + (0.08 * dk).toFixed(3) + ")");
        g2.addColorStop(1, "rgba(255,100,30,0)");
        ctx.fillStyle = g2;
        ctx.beginPath();
        ctx.arc(fx, fy, f2.r * 0.75 * pulse, 0, TAU);
        ctx.fill();
      }
      ctx.globalCompositeOperation = "source-over";
    }
  }

  function drawFireflies() {
    var dk = darkness();
    if (dk < 0.3) return;
    var aBase = clamp((dk - 0.3) / 0.4, 0, 1);
    var count = 18;
    for (var i = 0; i < count; i++) {
      var fx = ((Math.sin(i * 127.1 + game.t * 0.18) * 0.5 + 0.5) * vw);
      var fy = ((Math.sin(i * 311.7 + game.t * 0.13) * 0.5 + 0.5) * vh * 0.75) + vh * 0.1;
      var pulse = 0.4 + 0.6 * Math.max(0, Math.sin(game.t * 1.6 + i * 2.1));
      var a = aBase * pulse * 0.45;
      if (a < 0.01) continue;
      ctx.fillStyle = "rgba(190,255,140," + a.toFixed(3) + ")";
      ctx.beginPath();
      ctx.arc(fx, fy, 1.8, 0, TAU);
      ctx.fill();
      ctx.fillStyle = "rgba(170,255,120," + (a * 0.3).toFixed(3) + ")";
      ctx.beginPath();
      ctx.arc(fx, fy, 5, 0, TAU);
      ctx.fill();
    }
  }

  function drawPauseBadge() {
    if (!paused || game.screen !== "play") return;
    ctx.fillStyle = "rgba(0,0,0,0.28)";
    ctx.fillRect(0, 0, vw, vh);
    ctx.fillStyle = "rgba(246,236,214,0.95)";
    ctx.font = "600 14px \\"Iowan Old Style\\",Palatino,Georgia,serif";
    ctx.textAlign = "center";
    ctx.letterSpacing = "0.3em";
    ctx.fillText("PAUSED", vw / 2, vh / 2 - 10);
    ctx.font = "11px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.fillStyle = "rgba(240,164,74,0.9)";
    ctx.fillText("press P to resume", vw / 2, vh / 2 + 14);
    ctx.textAlign = "left";
  }

  function drawVignette() {
    var inner = Math.min(vw, vh) * 0.30;
    var outer = Math.max(vw, vh) * 0.82;
    var g = ctx.createRadialGradient(vw / 2, vh / 2, inner, vw / 2, vh / 2, outer);
    g.addColorStop(0, "rgba(0,0,0,0)");
    g.addColorStop(0.7, "rgba(0,0,0,0.12)");
    g.addColorStop(1, "rgba(0,0,0,0.68)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, vw, vh);

    // top/bottom cinematic bars subtle
    var vg = ctx.createLinearGradient(0, 0, 0, vh * 0.12);
    vg.addColorStop(0, "rgba(0,0,0,0.22)");
    vg.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, vw, vh * 0.12);

    if (game.player.hurt > 0.05) {
      var ha = 0.32 * (game.player.hurt / 0.36);
      ctx.fillStyle = "rgba(180,30,30," + ha.toFixed(3) + ")";
      ctx.fillRect(0, 0, vw, vh);
      // red edge vignette
      var hg2 = ctx.createRadialGradient(vw / 2, vh / 2, Math.min(vw, vh) * 0.25, vw / 2, vh / 2, Math.max(vw, vh) * 0.75);
      hg2.addColorStop(0, "rgba(160,0,0,0)");
      hg2.addColorStop(1, "rgba(120,0,0," + (ha * 0.7).toFixed(3) + ")");
      ctx.fillStyle = hg2;
      ctx.fillRect(0, 0, vw, vh);
    }
    if (game.player.hunger <= 0) {
      var pulse = 0.5 + Math.sin(game.t * 3) * 0.5;
      ctx.fillStyle = "rgba(120,40,10," + (0.12 * pulse).toFixed(3) + ")";
      ctx.fillRect(0, 0, vw, vh);
    }
    if (game.hitFlash > 0.01) {
      ctx.fillStyle = "rgba(255,70,50," + (game.hitFlash * 0.45).toFixed(3) + ")";
      ctx.fillRect(0, 0, vw, vh);
    }
    if (game.gatherFlash > 0.01) {
      ctx.fillStyle = "rgba(255,235,180," + (game.gatherFlash * 0.12).toFixed(3) + ")";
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

    drawSkyTint();
    drawLighting();
    drawCelestials();
    drawFireflies();
    drawVignette();
    drawPauseBadge();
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
  document.body.classList.add("overlaying", "title-mode");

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

// Grader intake requires world-readable files and traversable directories.
// The process umask may be restrictive (e.g. 0007), so set modes explicitly.
try { chmodSync(OUT_DIR, 0o755); } catch { /* mount may forbid chmod */ }
try { chmodSync(OUT_FILE, 0o644); } catch { /* mount may forbid chmod */ }

if (!ENV_OUT_DIR) {
  const rootFile = join(SCRIPT_DIR, "index.html");
  writeFileSync(rootFile, html, "utf8");
  try { chmodSync(rootFile, 0o644); } catch { /* noop */ }
}

const bytes = Buffer.byteLength(html, "utf8");
console.log("built " + OUT_FILE);
console.log("bytes: " + bytes);
console.log("lines of game script: " + GAME.trim().split("\n").length);
if (bytes < 30000) {
  console.error("WARNING: output is smaller than 30 KB (" + bytes + " bytes)");
  process.exitCode = 1;
}
