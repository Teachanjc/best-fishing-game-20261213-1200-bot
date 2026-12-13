import { FISH, SPOTS, UPGRADES, QUESTS, RARITY, pickFish } from "./fish.js";
import { SoundBank } from "./audio.js";

const canvas = document.getElementById("scene");
const ctx = canvas.getContext("2d");
const stage = document.getElementById("stage");
const sound = new SoundBank();
const W = 1280;
const H = 720;
const WATER_Y = 430;
const SAVE_KEY = "tidebound-save-v1";

const $ = (id) => document.getElementById(id);

const state = {
  phase: "idle",
  spot: 0,
  coins: 40,
  day: 1,
  clockMin: 17 * 60 + 30,
  rain: false,
  rainUntil: 0,
  combo: 0,
  creel: [],
  log: [],
  earnedToday: 0,
  codex: {},
  upgrades: { rod: 0, line: 0, bait: 0 },
  unlocked: [true, false, false],
  questsDone: {},
  stats: { caught: 0, rarePlus: 0, epicPlus: 0 },
  bobberX: 760,
  bobberY: WATER_Y + 40,
  biteAt: 0,
  biteUntil: 0,
  fish: null,
  weight: 0,
  value: 0,
  dist: 0,
  tension: 0,
  holding: false,
  slackTime: 0,
  surgeUntil: 0,
  nextSurge: 0,
  castAnim: 0,
  rodAngle: -0.6,
  lastHour: 17,
  shadows: [],
  splashes: [],
  time: 0
};

function save() {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify({
      coins: state.coins, day: state.day, clockMin: state.clockMin, combo: state.combo,
      codex: state.codex, upgrades: state.upgrades, unlocked: state.unlocked,
      questsDone: state.questsDone, stats: state.stats, earnedToday: state.earnedToday,
      spot: state.spot
    }));
  } catch (e) {}
}

function load() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return;
    const d = JSON.parse(raw);
    state.coins = d.coins ?? 40;
    state.day = d.day ?? 1;
    state.clockMin = d.clockMin ?? 1050;
    state.codex = d.codex || {};
    state.upgrades = d.upgrades || { rod: 0, line: 0, bait: 0 };
    state.unlocked = d.unlocked || [true, false, false];
    state.questsDone = d.questsDone || {};
    state.stats = d.stats || { caught: 0, rarePlus: 0, epicPlus: 0 };
    state.earnedToday = d.earnedToday ?? 0;
    state.spot = d.spot ?? 0;
  } catch (e) {}
}

function fmtClock() {
  const h = Math.floor(state.clockMin / 60) % 24;
  const m = Math.floor(state.clockMin % 60);
  return String(h).padStart(2, "0") + ":" + String(m).padStart(2, "0");
}

function phaseName() {
  const h = Math.floor(state.clockMin / 60) % 24;
  if (h >= 5 && h < 7) return "清晨";
  if (h >= 7 && h < 17) return "日頭";
  if (h >= 17 && h < 19) return "黃昏";
  return "夜晚";
}

function isNight() {
  const h = Math.floor(state.clockMin / 60) % 24;
  return h >= 19 || h < 5;
}

function skyColors() {
  const h = (Math.floor(state.clockMin / 60) % 24) + (state.clockMin % 60) / 60;
  if (h >= 5 && h < 7) return ["#f7c98a", "#e88f6a", "#7d9bb5"];
  if (h >= 7 && h < 17) return ["#8ec9e8", "#5fa8d3", "#3d7ea6"];
  if (h >= 17 && h < 19) return ["#ffb36b", "#e86a4e", "#7a4a72"];
  return ["#0d1b33", "#16294d", "#0a1424"];
}

function toast(msg) {
  const el = $("toast");
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(toast._t);
  toast._t = setTimeout(() => el.classList.remove("show"), 2200);
}

function addLog(html, cls) {
  state.log.unshift({ html, cls: cls || "" });
  if (state.log.length > 30) state.log.pop();
  renderLog();
}

function renderLog() {
  const list = $("logList");
  if (state.log.length === 0) {
    list.innerHTML = '<div class="log-empty">未有漁獲，拋竿開始你嘅一日。</div>';
    return;
  }
  list.innerHTML = state.log.map((l) => '<div class="log-line ' + l.cls + '">' + l.html + "</div>").join("");
}

function reelSpeed() { return 12 + state.upgrades.rod * 3; }
function lineLimit() { return 70 + state.upgrades.line * 10; }

function initShadows() {
  state.shadows = [];
  for (let i = 0; i < 6; i++) {
    state.shadows.push({
      x: 300 + Math.random() * 900,
      y: WATER_Y + 60 + Math.random() * 200,
      speed: 12 + Math.random() * 26,
      dir: Math.random() < 0.5 ? 1 : -1,
      size: 0.5 + Math.random() * 0.9,
      wob: Math.random() * Math.PI * 2
    });
  }
}

function drawFishShape(g, fish, x, y, scale, dir, alpha) {
  g.save();
  g.translate(x, y);
  g.scale(dir * scale, scale);
  g.globalAlpha = alpha == null ? 1 : alpha;
  if (fish.glow) {
    g.shadowColor = "#ffe98a";
    g.shadowBlur = 18;
  }
  const L = 64;
  const Hh = 22;
  g.fillStyle = fish.color;
  g.beginPath();
  g.moveTo(-L / 2, 0);
  g.quadraticCurveTo(-L / 4, -Hh, L / 4, -Hh * 0.7);
  g.quadraticCurveTo(L / 2, 0, L / 4, Hh * 0.7);
  g.quadraticCurveTo(-L / 4, Hh, -L / 2, 0);
  g.fill();
  g.shadowBlur = 0;
  g.fillStyle = fish.belly;
  g.beginPath();
  g.moveTo(-L / 4, Hh * 0.45);
  g.quadraticCurveTo(0, Hh * 0.85, L / 4, Hh * 0.4);
  g.quadraticCurveTo(0, Hh * 0.15, -L / 4, Hh * 0.45);
  g.fill();
  g.fillStyle = fish.color;
  if (fish.tail === "fork") {
    g.beginPath();
    g.moveTo(-L / 2 + 2, 0);
    g.lineTo(-L / 2 - 18, -13);
    g.lineTo(-L / 2 - 10, 0);
    g.lineTo(-L / 2 - 18, 13);
    g.closePath();
    g.fill();
  } else if (fish.tail === "crescent") {
    g.beginPath();
    g.moveTo(-L / 2 + 2, 0);
    g.quadraticCurveTo(-L / 2 - 16, -20, -L / 2 - 8, -4);
    g.quadraticCurveTo(-L / 2 - 4, 0, -L / 2 - 8, 4);
    g.quadraticCurveTo(-L / 2 - 16, 20, -L / 2 + 2, 0);
    g.fill();
  } else {
    g.beginPath();
    g.moveTo(-L / 2 + 2, 0);
    g.lineTo(-L / 2 - 15, -11);
    g.lineTo(-L / 2 - 15, 11);
    g.closePath();
    g.fill();
  }
  g.beginPath();
  g.moveTo(-6, -Hh * 0.7);
  g.quadraticCurveTo(2, -Hh * 1.5, 14, -Hh * 0.6);
  g.closePath();
  g.fill();
  if (fish.bill) {
    g.strokeStyle = fish.color;
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(L / 2 - 2, -1);
    g.lineTo(L / 2 + 26, -4);
    g.stroke();
  }
  g.fillStyle = "rgba(0,0,0,0.35)";
  if (fish.pattern === "stripes") {
    for (let i = -1; i <= 1; i++) {
      g.fillRect(i * 14 - 2, -Hh * 0.7, 5, Hh * 1.3);
    }
  } else if (fish.pattern === "spots") {
    for (let i = 0; i < 6; i++) {
      g.beginPath();
      g.arc(-22 + i * 9, -6 + (i % 2) * 10, 3, 0, Math.PI * 2);
      g.fill();
    }
  }
  g.fillStyle = "#101418";
  g.beginPath();
  g.arc(L / 4 + 4, -4, 3, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = "#fff";
  g.beginPath();
  g.arc(L / 4 + 5, -5, 1.2, 0, Math.PI * 2);
  g.fill();
  g.restore();
}

function drawSky(g) {
  const cols = skyColors();
  const grad = g.createLinearGradient(0, 0, 0, WATER_Y);
  grad.addColorStop(0, cols[0]);
  grad.addColorStop(0.55, cols[1]);
  grad.addColorStop(1, cols[2]);
  g.fillStyle = grad;
  g.fillRect(0, 0, W, WATER_Y);
  const h = Math.floor(state.clockMin / 60) % 24;
  if (isNight()) {
    g.fillStyle = "rgba(255,255,255,0.85)";
    for (let i = 0; i < 70; i++) {
      const sx = (i * 173) % W;
      const sy = (i * 97) % 200;
      g.globalAlpha = 0.3 + ((i * 37) % 10) / 16;
      g.fillRect(sx, sy, 2, 2);
    }
    g.globalAlpha = 1;
    g.fillStyle = "#f4ead0";
    g.beginPath();
    g.arc(1050, 90, 34, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "rgba(13,27,51,0.5)";
    g.beginPath();
    g.arc(1038, 82, 30, 0, Math.PI * 2);
    g.fill();
  } else if (h >= 17 && h < 19) {
    const sx = 980;
    const sy = 300;
    const sg = g.createRadialGradient(sx, sy, 6, sx, sy, 120);
    sg.addColorStop(0, "rgba(255,214,140,0.95)");
    sg.addColorStop(0.4, "rgba(255,150,80,0.55)");
    sg.addColorStop(1, "rgba(255,150,80,0)");
    g.fillStyle = sg;
    g.fillRect(sx - 130, sy - 130, 260, 260);
    g.fillStyle = "#ffd98a";
    g.beginPath();
    g.arc(sx, sy, 34, 0, Math.PI * 2);
    g.fill();
  } else if (h >= 5 && h < 17) {
    g.fillStyle = "rgba(255,244,200,0.9)";
    g.beginPath();
    g.arc(180, 90, 30, 0, Math.PI * 2);
    g.fill();
  }
  g.fillStyle = "rgba(255,255,255,0.35)";
  const cx = (state.time * 6) % (W + 300) - 150;
  for (let i = 0; i < 3; i++) {
    const bx = (cx + i * 420) % (W + 200) - 100;
    const by = 60 + i * 42;
    g.beginPath();
    g.ellipse(bx, by, 70, 16, 0, 0, Math.PI * 2);
    g.ellipse(bx + 40, by + 6, 50, 13, 0, 0, Math.PI * 2);
    g.fill();
  }
}

function drawSea(g) {
  const spot = SPOTS[state.spot];
  const grad = g.createLinearGradient(0, WATER_Y, 0, H);
  grad.addColorStop(0, spot.water[0]);
  grad.addColorStop(1, spot.water[1]);
  g.fillStyle = grad;
  g.fillRect(0, WATER_Y, W, H - WATER_Y);
  g.strokeStyle = "rgba(255,255,255,0.28)";
  g.lineWidth = 2;
  for (let r = 0; r < 4; r++) {
    const y = WATER_Y + 26 + r * 58;
    g.beginPath();
    for (let x = 0; x <= W; x += 16) {
      const yy = y + Math.sin(x * 0.02 + state.time * 1.6 + r * 2.1) * 5;
      if (x === 0) g.moveTo(x, yy);
      else g.lineTo(x, yy);
    }
    g.stroke();
  }
  const sg = g.createLinearGradient(0, WATER_Y, 0, H);
  sg.addColorStop(0, "rgba(255,190,110,0.20)");
  sg.addColorStop(1, "rgba(255,190,110,0)");
  g.fillStyle = sg;
  g.fillRect(0, WATER_Y, W, 130);
  if (state.spot === 2) {
    g.fillStyle = "rgba(6,12,20,0.8)";
    g.beginPath();
    g.moveTo(880, H);
    g.lineTo(900, 620);
    g.lineTo(940, 600);
    g.lineTo(1010, 610);
    g.lineTo(1060, H);
    g.closePath();
    g.fill();
    g.fillRect(960, 560, 8, 60);
    g.save();
    g.translate(1000, 585);
    g.rotate(0.5);
    g.fillRect(-26, -5, 52, 10);
    g.restore();
  }
  if (state.spot === 1) {
    g.fillStyle = "rgba(20,26,30,0.75)";
    for (const rx of [980, 1050, 1120]) {
      g.beginPath();
      g.moveTo(rx - 42, H);
      g.lineTo(rx - 12, 640);
      g.lineTo(rx + 18, 630);
      g.lineTo(rx + 46, H);
      g.closePath();
      g.fill();
    }
  }
}

function drawPierAndAngler(g) {
  g.fillStyle = "#5d4126";
  g.fillRect(0, 396, 300, 16);
  g.fillStyle = "#6e4e2e";
  for (let x = 0; x < 300; x += 42) g.fillRect(x, 396, 38, 16);
  g.fillStyle = "#4a3018";
  g.fillRect(24, 412, 10, 26);
  g.fillRect(150, 412, 10, 26);
  g.fillRect(262, 412, 10, 26);
  const ax = 168;
  const ay = 396;
  const bob = state.phase === "reeling" ? Math.sin(state.time * 9) * 2 : Math.sin(state.time * 2) * 1.2;
  g.fillStyle = "#1c2733";
  g.beginPath();
  g.ellipse(ax, ay - 58 + bob, 17, 24, 0, 0, Math.PI * 2);
  g.fill();
  g.fillRect(ax - 15, ay - 40 + bob, 30, 42);
  g.beginPath();
  g.arc(ax + 2, ay - 88 + bob, 13, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = "#c98f4e";
  g.fillRect(ax - 8, ay - 94 + bob, 22, 6);
  g.strokeStyle = "#2b1a0c";
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(ax - 12, ay - 8);
  g.lineTo(ax - 16, ay);
  g.moveTo(ax + 12, ay - 8);
  g.lineTo(ax + 18, ay);
  g.stroke();
  const hx = ax + 12;
  const hy = ay - 52 + bob;
  const ang = state.rodAngle;
  const tipX = hx + Math.cos(ang) * 150;
  const tipY = hy + Math.sin(ang) * 150;
  g.strokeStyle = "#3a2412";
  g.lineWidth = 5;
  g.beginPath();
  g.moveTo(hx, hy);
  g.lineTo(tipX, tipY);
  g.stroke();
  g.strokeStyle = "#7a4a22";
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(hx + 26, hy - 8);
  g.lineTo(tipX, tipY);
  g.stroke();
  state._rodTip = { x: tipX, y: tipY };
}

function drawShadows(g) {
  for (const s of state.shadows) {
    g.fillStyle = "rgba(8,20,30,0.4)";
    g.beginPath();
    g.ellipse(s.x, s.y, 26 * s.size, 8 * s.size, 0, 0, Math.PI * 2);
    g.fill();
    g.beginPath();
    g.moveTo(s.x - 26 * s.size * s.dir, s.y);
    g.lineTo(s.x - 38 * s.size * s.dir, s.y - 7 * s.size);
    g.lineTo(s.x - 38 * s.size * s.dir, s.y + 7 * s.size);
    g.closePath();
    g.fill();
  }
}

function drawBobberAndLine(g) {
  if (state.phase === "idle" || state.phase === "caught") return;
  const tip = state._rodTip || { x: 300, y: 300 };
  const bx = state.bobberX;
  const by = state.bobberY + Math.sin(state.time * 3) * 3;
  const sinking = state.phase === "bite";
  g.strokeStyle = "rgba(240,240,230,0.85)";
  g.lineWidth = 1.5;
  g.beginPath();
  g.moveTo(tip.x, tip.y);
  const midX = (tip.x + bx) / 2;
  const midY = Math.max(tip.y, by) + 26;
  g.quadraticCurveTo(midX, midY, bx, sinking ? by + 14 : by);
  g.stroke();
  g.fillStyle = "#ff5252";
  g.beginPath();
  g.arc(bx, sinking ? by + 14 : by, 7, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = "#fff";
  g.fillRect(bx - 7, (sinking ? by + 14 : by) - 2, 14, 3);
  if (state.phase === "reeling" && state.fish) {
    const fx = bx + Math.sin(state.time * 5) * 26;
    const fy = by + 46 + Math.sin(state.time * 7) * 8;
    drawFishShape(g, state.fish, fx, fy, state.fish.size * 0.9, 1, 0.9);
    g.strokeStyle = "rgba(255,255,255,0.5)";
    g.beginPath();
    g.arc(bx, by + 6, 18 + Math.sin(state.time * 6) * 4, 0, Math.PI * 2);
    g.stroke();
  }
}

function drawSplashes(g) {
  for (const p of state.splashes) {
    g.fillStyle = "rgba(220,240,255," + Math.max(0, p.life) + ")";
    g.beginPath();
    g.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    g.fill();
  }
}

function drawRain(g) {
  if (!state.rain) return;
  g.strokeStyle = "rgba(190,215,240,0.5)";
  g.lineWidth = 1;
  for (let i = 0; i < 90; i++) {
    const rx = (i * 137 + state.time * 420) % (W + 40) - 20;
    const ry = (i * 211 + state.time * 700) % (H + 40) - 20;
    g.beginPath();
    g.moveTo(rx, ry);
    g.lineTo(rx - 6, ry + 16);
    g.stroke();
  }
}

function render() {
  drawSky(ctx);
  drawSea(ctx);
  drawShadows(ctx);
  drawPierAndAngler(ctx);
  drawBobberAndLine(ctx);
  drawSplashes(ctx);
  drawRain(ctx);
}

function setPhase(p) {
  state.phase = p;
  stage.dataset.state = p;
  $("biteFlash").classList.toggle("hidden", p !== "bite");
  $("tension").classList.toggle("hidden", p !== "reeling");
  $("btnCast").disabled = p !== "idle";
  $("btnWait").disabled = p !== "idle";
}

function updateHUD() {
  $("coins").textContent = state.coins;
  $("dayLabel").textContent = "第 " + state.day + " 日";
  $("clock").textContent = fmtClock();
  $("phase").textContent = phaseName();
  $("weather").textContent = state.rain ? "落雨 ☔" : "晴";
  $("combo").textContent = "x" + state.combo;
  $("todayEarned").textContent = "今日收入 " + state.earnedToday + " 金幣";
  $("creelLine").textContent = "魚簍：" + state.creel.length + " 條（未賣出）";
  const claimable = QUESTS.some((q) => !state.questsDone[q.id] && state.stats[q.stat] >= q.target);
  $("questDot").classList.toggle("hidden", !claimable);
}

function renderSpots() {
  const wrap = $("spots");
  wrap.innerHTML = "";
  SPOTS.forEach((s, i) => {
    const b = document.createElement("button");
    b.className = "spot-btn" + (state.spot === i ? " active" : "");
    const locked = !state.unlocked[i];
    b.innerHTML = '<div class="spot-name">' + s.name + " · " + s.en + "</div>" +
      '<div class="spot-sub">' + s.depth + " — " + s.desc + "</div>" +
      (locked ? '<div class="spot-lock">🔒 未解鎖 · ' + s.cost + " 金幣（商店購買）</div>" : "");
    b.addEventListener("click", () => {
      if (locked) {
        toast("呢個釣點未解鎖，去商店用 " + s.cost + " 金幣買船解鎖");
        openOverlay("shop");
        return;
      }
      if (state.phase !== "idle") return;
      state.spot = i;
      save();
      renderSpots();
      toast("去咗" + s.name);
    });
    wrap.appendChild(b);
  });
}

function splashAt(x, y, n) {
  for (let i = 0; i < n; i++) {
    state.splashes.push({
      x: x + (Math.random() - 0.5) * 30,
      y: y + (Math.random() - 0.5) * 10,
      r: 2 + Math.random() * 4,
      life: 1
    });
  }
}

function doCast() {
  if (state.phase !== "idle") return;
  sound.ensure();
  sound.cast();
  state.bobberX = 520 + Math.random() * 560;
  state.bobberY = WATER_Y + 46 + Math.random() * 30;
  state.castAnim = 1;
  state.rodAngle = -0.25;
  const delay = (2.5 + Math.random() * 4.5) * (state.rain ? 0.6 : 1) * (1 - state.upgrades.bait * 0.08);
  state.biteAt = state.time + delay;
  setPhase("waiting");
  splashAt(state.bobberX, state.bobberY, 10);
  sound.splash();
  updateHUD();
}

function doHook() {
  if (state.phase !== "bite") return;
  sound.hook();
  const fish = pickFish(state.spot, state.upgrades.bait, isNight(), state.rain);
  state.fish = fish;
  state.weight = Math.round((fish.minKg + Math.random() * (fish.maxKg - fish.minKg)) * 100) / 100;
  state.dist = 55 + fish.pull * 9;
  state.tension = 18;
  state.slackTime = 0;
  state.nextSurge = state.time + 1.2 + Math.random() * 1.6;
  state.surgeUntil = 0;
  state.rodAngle = -1.0;
  setPhase("reeling");
  splashAt(state.bobberX, state.bobberY, 14);
  updateTensionUI();
}

function fishValue() {
  const mult = RARITY[state.fish.rarity].mult;
  const comboMult = 1 + 0.1 * Math.min(state.combo, 10);
  return Math.round(state.weight * state.fish.price * mult * comboMult);
}

function doCatch() {
  const fish = state.fish;
  state.value = fishValue();
  state.combo += 1;
  state.stats.caught += 1;
  if (fish.rarity === "rare" || fish.rarity === "epic" || fish.rarity === "legendary") state.stats.rarePlus += 1;
  if (fish.rarity === "epic" || fish.rarity === "legendary") state.stats.epicPlus += 1;
  state.creel.push({ fish, weight: state.weight, value: state.value });
  const prev = state.codex[fish.id] || 0;
  state.codex[fish.id] = Math.max(prev, state.weight);
  addLog(fmtClock() + " 釣到 " + fish.name + " " + state.weight.toFixed(2) + "kg ＋" + state.value + " 金幣", fish.rarity);
  sound.catch();
  splashAt(state.bobberX, state.bobberY, 22);
  $("catchName").textContent = fish.name + " · " + fish.en;
  const rEl = $("catchRarity");
  rEl.textContent = RARITY[fish.rarity].label + (fish.rarity === "legendary" ? " ★ 傳說之魚！" : "");
  rEl.className = "catch-rarity " + fish.rarity;
  $("catchStats").innerHTML = "重量 " + state.weight.toFixed(2) + " kg　價值 " + state.value + " 金幣" +
    "<br>連釣 x" + state.combo + "　圖鑑 " + Object.keys(state.codex).length + " / " + FISH.length;
  const cc = $("catchCanvas");
  const cg = cc.getContext("2d");
  const cgGrad = cg.createLinearGradient(0, 0, 0, 150);
  cgGrad.addColorStop(0, SPOTS[state.spot].water[0]);
  cgGrad.addColorStop(1, SPOTS[state.spot].water[1]);
  cg.fillStyle = cgGrad;
  cg.fillRect(0, 0, 360, 150);
  cg.strokeStyle = "rgba(255,255,255,0.3)";
  for (let i = 0; i < 3; i++) {
    cg.beginPath();
    cg.moveTo(0, 40 + i * 40);
    cg.lineTo(360, 34 + i * 40);
    cg.stroke();
  }
  drawFishShape(cg, fish, 180, 78, fish.size * 1.7, 1, 1);
  $("catchModal").classList.remove("hidden");
  setPhase("caught");
  save();
  updateHUD();
}

function doMiss(reason) {
  state.combo = 0;
  if (reason === "late") toast("太遲啦，魚走甩咗…");
  if (reason === "snap") { toast("魚線斷咗！條魚走咗…"); sound.snap(); }
  if (reason === "escape") { toast("魚線太鬆，條魚逃走咗…"); sound.escape(); }
  if (reason === "early") toast("太早啦，空竿…");
  state.rodAngle = -0.6;
  setPhase("idle");
  save();
  updateHUD();
}

function sellAll() {
  if (state.creel.length === 0) {
    toast("魚簍係空嘅，釣到魚先可以賣");
    return;
  }
  let total = 0;
  for (const c of state.creel) total += c.value;
  const n = state.creel.length;
  state.coins += total;
  state.earnedToday += total;
  state.stats.earnedToday = state.earnedToday;
  state.creel = [];
  addLog(fmtClock() + " 賣出 " + n + " 條魚 ＋" + total + " 金幣");
  sound.coin();
  toast("賣出 " + n + " 條魚，賺咗 " + total + " 金幣！");
  save();
  updateHUD();
}

function buyUpgrade(id) {
  const up = UPGRADES.find((u) => u.id === id);
  const lv = state.upgrades[id];
  if (lv >= up.max) return;
  const cost = up.costs[lv];
  if (state.coins < cost) {
    toast("金幣唔夠，要 " + cost + " 金幣");
    return;
  }
  state.coins -= cost;
  state.upgrades[id] += 1;
  sound.buy();
  toast(up.name + " 升到 Lv " + state.upgrades[id] + "！");
  save();
  updateHUD();
  openOverlay("shop");
}

function buySpot(i) {
  const s = SPOTS[i];
  if (state.unlocked[i]) return;
  if (state.coins < s.cost) {
    toast("金幣唔夠，要 " + s.cost + " 金幣");
    return;
  }
  state.coins -= s.cost;
  state.unlocked[i] = true;
  state.spot = i;
  sound.buy();
  toast("解鎖咗 " + s.name + "！");
  save();
  updateHUD();
  renderSpots();
  openOverlay("shop");
}

function claimQuest(id) {
  const q = QUESTS.find((x) => x.id === id);
  if (state.questsDone[id]) return;
  if (state.stats[q.stat] < q.target) return;
  state.questsDone[id] = true;
  state.coins += q.reward;
  sound.coin();
  toast("完成任務「" + q.name + "」，獎勵 " + q.reward + " 金幣！");
  save();
  updateHUD();
  openOverlay("quests");
}

function openOverlay(kind) {
  const ov = $("overlay");
  const body = $("overlayBody");
  ov.classList.remove("hidden");
  if (kind === "codex") {
    $("overlayTitle").textContent = "圖鑑 — " + Object.keys(state.codex).length + " / " + FISH.length + " 種";
    body.innerHTML = '<div class="codex-grid">' + FISH.map((f) => {
      const caught = state.codex[f.id];
      const glyph = f.rarity === "legendary" ? "🐉" : f.rarity === "epic" ? "🐟" : f.rarity === "rare" ? "🐠" : "🐡";
      return '<div class="codex-cell ' + f.rarity + (caught ? "" : " uncaught") + '">' +
        '<div class="fish-glyph">' + (caught ? glyph : "❓") + "</div>" +
        '<div class="fish-name">' + (caught ? f.name : "？？？") + "</div>" +
        '<div class="fish-meta">' + RARITY[f.rarity].label + " · " + f.minKg + "–" + f.maxKg + "kg</div>" +
        '<div class="fish-meta">' + (caught ? "最大紀錄 " + caught.toFixed(2) + "kg" : "未釣過") + "</div></div>";
    }).join("") + "</div>" +
      '<div class="overlay-note">夜晚同落雨會引出稀有魚；傳說魚只喺深海沉船、夜晚出現。</div>';
  } else if (kind === "shop") {
    $("overlayTitle").textContent = "商店 — 升級裝備";
    body.innerHTML = UPGRADES.map((u) => {
      const lv = state.upgrades[u.id];
      const maxed = lv >= u.max;
      return '<div class="shop-row"><div class="shop-info"><div class="shop-name">' + u.name +
        ' <span class="shop-lv">Lv ' + lv + " / " + u.max + "</span></div>" +
        '<div class="shop-desc">' + u.desc + "</div></div>" +
        '<button class="btn primary" data-up="' + u.id + '" ' + (maxed ? "disabled" : "") + ">" +
        (maxed ? "已滿級" : "升級 · " + u.costs[lv] + " 金幣") + "</button></div>";
    }).join("") +
    SPOTS.map((s, i) => {
      if (i === 0 || state.unlocked[i]) return "";
      return '<div class="shop-row"><div class="shop-info"><div class="shop-name">🚢 解鎖釣點：' + s.name +
        '</div><div class="shop-desc">' + s.depth + " — " + s.desc + "</div></div>" +
        '<button class="btn primary" data-spot="' + i + '">解鎖 · ' + s.cost + " 金幣</button></div>";
    }).join("") +
    '<div class="overlay-note">升級即時生效；金幣靠賣魚賺返嚟。</div>';
    body.querySelectorAll("[data-up]").forEach((b) => b.addEventListener("click", () => buyUpgrade(b.dataset.up)));
    body.querySelectorAll("[data-spot]").forEach((b) => b.addEventListener("click", () => buySpot(Number(b.dataset.spot))));
  } else if (kind === "quests") {
    $("overlayTitle").textContent = "任務";
    body.innerHTML = QUESTS.map((q) => {
      const prog = Math.min(state.stats[q.stat] || 0, q.target);
      const done = !!state.questsDone[q.id];
      const ready = !done && prog >= q.target;
      return '<div class="quest-row"><div class="quest-info"><div class="quest-name">' + q.name +
        ' <span style="color:#ffd98a">獎勵 ' + q.reward + ' 金幣</span></div>' +
        '<div class="quest-desc">' + q.desc + " — " + prog + " / " + q.target + "</div>" +
        '<div class="quest-bar"><div style="width:' + Math.round((prog / q.target) * 100) + '%"></div></div></div>' +
        '<button class="btn primary" data-q="' + q.id + '" ' + (ready ? "" : "disabled") + ">" +
        (done ? "已領取" : ready ? "領取獎勵" : "未完成") + "</button></div>";
    }).join("") +
    '<div class="overlay-note">重設存檔會清走金幣、圖鑑同升級。</div>' +
    '<div style="text-align:center;margin-top:8px"><button class="btn" id="btnReset">重設存檔</button></div>';
    body.querySelectorAll("[data-q]").forEach((b) => b.addEventListener("click", () => claimQuest(b.dataset.q)));
    $("btnReset").addEventListener("click", () => {
      try { localStorage.removeItem(SAVE_KEY); } catch (e) {}
      location.reload();
    });
  }
}

function closeOverlay() {
  $("overlay").classList.add("hidden");
}

function updateTensionUI() {
  if (!state.fish) return;
  $("tensionFish").textContent = state.fish.name + " · 距離 " + Math.max(0, Math.round(state.dist)) + "m";
  $("tensionBar").style.width = Math.min(100, state.tension) + "%";
  $("tensionLimit").style.left = lineLimit() + "%";
  $("distLine").textContent = "距離 " + Math.max(0, Math.round(state.dist)) + "m　張力 " + Math.round(state.tension) + " / " + lineLimit();
}

function advanceClock(dtMin) {
  state.clockMin += dtMin;
  if (state.clockMin >= 1440) {
    state.clockMin -= 1440;
    state.day += 1;
    state.earnedToday = 0;
    state.stats.earnedToday = 0;
    addLog("—— 第 " + state.day + " 日 ——");
  }
  const h = Math.floor(state.clockMin / 60);
  if (h !== state.lastHour) {
    state.lastHour = h;
    if (!state.rain && Math.random() < 0.16) {
      state.rain = true;
      state.rainUntil = state.clockMin + 60 + Math.random() * 120;
      toast("開始落雨！咬鈎率上升，稀有魚更活躍");
    }
  }
  if (state.rain && state.clockMin >= state.rainUntil) state.rain = false;
}

let lastT = performance.now();
function loop(now) {
  const dt = Math.min(0.05, (now - lastT) / 1000);
  lastT = now;
  state.time += dt;
  advanceClock(dt);
  if (state.phase === "waiting") {
    state.rodAngle += (-0.45 - state.rodAngle) * dt * 3;
    if (state.time >= state.biteAt) {
      setPhase("bite");
      state.biteUntil = state.time + 1.1;
      sound.bite();
      splashAt(state.bobberX, state.bobberY, 8);
    }
  } else if (state.phase === "bite") {
    if (state.time >= state.biteUntil) doMiss("late");
  } else if (state.phase === "reeling") {
    const fish = state.fish;
    if (state.time >= state.nextSurge) {
      state.surgeUntil = state.time + 0.7;
      state.nextSurge = state.time + 1.4 + Math.random() * 1.6;
    }
    const surging = state.time < state.surgeUntil;
    const pull = fish.pull * (surging ? 2.1 : 1) * (1 - state.upgrades.rod * 0.08);
    if (state.holding) {
      state.dist -= reelSpeed() * dt;
      state.tension += (5 + pull * 6) * dt;
    } else {
      state.tension -= 24 * dt;
      state.dist += pull * 1.4 * dt;
    }
    state.tension += pull * 1.2 * dt;
    if (state.tension < 8) {
      state.slackTime += dt;
      if (state.slackTime > 2.5) { doMiss("escape"); }
    } else {
      state.slackTime = 0;
    }
    if (state.tension >= lineLimit()) { doMiss("snap"); }
    else if (state.dist >= 135) { doMiss("escape"); }
    else if (state.dist <= 0) { doCatch(); }
    else updateTensionUI();
    state.rodAngle += (-1.05 - state.rodAngle) * dt * 4;
  } else if (state.phase === "idle") {
    state.rodAngle += (-0.6 - state.rodAngle) * dt * 2;
  }
  for (const s of state.shadows) {
    s.x += s.speed * s.dir * dt;
    s.wob += dt * 2;
    s.y += Math.sin(s.wob) * 6 * dt;
    if (s.x > W + 40) { s.x = -40; s.dir = 1; }
    if (s.x < -40) { s.x = W + 40; s.dir = -1; }
  }
  for (let i = state.splashes.length - 1; i >= 0; i--) {
    const p = state.splashes[i];
    p.life -= dt * 1.8;
    p.y -= 14 * dt;
    if (p.life <= 0) state.splashes.splice(i, 1);
  }
  render();
  updateHUD();
  requestAnimationFrame(loop);
}

function pressAction(down) {
  if (down) {
    if (state.phase === "idle") doCast();
    else if (state.phase === "bite") doHook();
    else if (state.phase === "reeling") state.holding = true;
  } else {
    state.holding = false;
  }
}

function init() {
  load();
  initShadows();
  renderSpots();
  renderLog();
  setPhase("idle");
  updateHUD();
  $("btnCast").addEventListener("click", () => { if (state.phase === "idle") doCast(); });
  $("btnWait").addEventListener("click", () => {
    if (state.phase !== "idle") return;
    advanceClock(120);
    toast("等咗 2 個鐘，而家 " + fmtClock() + "（" + phaseName() + "）");
    save();
    updateHUD();
  });
  $("btnCodex").addEventListener("click", () => openOverlay("codex"));
  $("btnShop").addEventListener("click", () => openOverlay("shop"));
  $("btnQuests").addEventListener("click", () => openOverlay("quests"));
  $("btnCloseOverlay").addEventListener("click", closeOverlay);
  $("overlay").addEventListener("click", (e) => { if (e.target === $("overlay")) closeOverlay(); });
  $("btnSell").addEventListener("click", sellAll);
  $("btnContinue").addEventListener("click", () => {
    $("catchModal").classList.add("hidden");
    state.fish = null;
    setPhase("idle");
  });
  $("btnSound").addEventListener("click", () => {
    sound.muted = !sound.muted;
    $("btnSound").textContent = sound.muted ? "🔇" : "🔊";
  });
  canvas.addEventListener("mousedown", (e) => { e.preventDefault(); pressAction(true); });
  window.addEventListener("mouseup", () => pressAction(false));
  window.addEventListener("keydown", (e) => {
    if (e.code === "Space") {
      e.preventDefault();
      if (!e.repeat) pressAction(true);
    }
    if (e.code === "Escape") closeOverlay();
  });
  window.addEventListener("keyup", (e) => {
    if (e.code === "Space") pressAction(false);
  });
  requestAnimationFrame(loop);
}

init();
