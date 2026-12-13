export const RARITY = {
  common: { label: "常見", color: "#b8c4cc", mult: 1 },
  rare: { label: "稀有", color: "#5fb2ff", mult: 1.6 },
  epic: { label: "史詩", color: "#c07bff", mult: 2.4 },
  legendary: { label: "傳說", color: "#ffc93c", mult: 4 }
};

export const FISH = [
  { id: "sardine", name: "潮汐沙甸", en: "Tide Sardine", rarity: "common", minKg: 0.1, maxKg: 0.4, price: 8, spots: [0, 1], pull: 1.0, size: 0.55, color: "#c7d3da", belly: "#eef4f6", pattern: "plain", tail: "fork" },
  { id: "bluegill", name: "藍鰓太陽魚", en: "Bluegill Sunfish", rarity: "common", minKg: 0.2, maxKg: 0.8, price: 12, spots: [0], pull: 1.1, size: 0.7, color: "#5da88a", belly: "#e8c96a", pattern: "spots", tail: "round" },
  { id: "crucian", name: "金鯽", en: "Golden Crucian", rarity: "common", minKg: 0.3, maxKg: 1.2, price: 15, spots: [0, 1], pull: 1.2, size: 0.8, color: "#d9a441", belly: "#f2d98c", pattern: "plain", tail: "fork" },
  { id: "hatchet", name: "銀刀魚", en: "Silver Hatchetfish", rarity: "common", minKg: 0.2, maxKg: 0.6, price: 10, spots: [0, 1], night: true, pull: 1.0, size: 0.6, color: "#dfe6ea", belly: "#ffffff", pattern: "plain", tail: "fork" },
  { id: "mullet", name: "灰鱸", en: "Grey Mullet", rarity: "common", minKg: 0.5, maxKg: 1.5, price: 14, spots: [0, 1], pull: 1.5, size: 0.95, color: "#8a97a3", belly: "#cfd8dd", pattern: "stripes", tail: "fork" },
  { id: "grouper", name: "紅斑石斑", en: "Red-spotted Grouper", rarity: "rare", minKg: 1.0, maxKg: 4.0, price: 40, spots: [1, 2], pull: 2.5, size: 1.25, color: "#a4553f", belly: "#e0a184", pattern: "spots", tail: "round" },
  { id: "snapper", name: "紅鯛", en: "Crimson Snapper", rarity: "rare", minKg: 0.8, maxKg: 3.0, price: 45, spots: [1, 2], pull: 2.5, size: 1.15, color: "#d24545", belly: "#f2b8a0", pattern: "plain", tail: "fork" },
  { id: "cuttle", name: "墨魚", en: "Ink Cuttlefish", rarity: "rare", minKg: 0.5, maxKg: 2.0, price: 38, spots: [1], night: true, pull: 2.0, size: 1.0, color: "#7a5a9e", belly: "#c9b3e0", pattern: "spots", tail: "round" },
  { id: "bass", name: "海鱸", en: "Sea Bass", rarity: "rare", minKg: 1.0, maxKg: 3.5, price: 42, spots: [1, 2], pull: 2.8, size: 1.2, color: "#4f7d9e", belly: "#bcd6e2", pattern: "stripes", tail: "fork" },
  { id: "tuna", name: "藍鰭吞拿", en: "Bluefin Tuna", rarity: "epic", minKg: 5.0, maxKg: 20.0, price: 90, spots: [2], pull: 4.5, size: 1.9, color: "#2c4d8f", belly: "#cdd9e8", pattern: "plain", tail: "crescent" },
  { id: "sword", name: "劍魚", en: "Swordfish", rarity: "epic", minKg: 4.0, maxKg: 15.0, price: 85, spots: [2], pull: 4.2, size: 1.8, color: "#5d7ea6", belly: "#d7e2ea", pattern: "plain", tail: "crescent", bill: true },
  { id: "mahi", name: "鬼頭刀", en: "Mahi-mahi", rarity: "epic", minKg: 2.0, maxKg: 8.0, price: 80, spots: [1, 2], pull: 4.0, size: 1.5, color: "#3fae7a", belly: "#f2d54b", pattern: "spots", tail: "fork" },
  { id: "moon", name: "月光龍躉", en: "Moonlight Grouper", rarity: "legendary", minKg: 6.0, maxKg: 18.0, price: 200, spots: [2], night: true, minBait: 2, pull: 6.0, size: 2.1, color: "#e8d27a", belly: "#fff6c9", pattern: "spots", tail: "round", glow: true },
  { id: "dragon", name: "潮汐龍王", en: "Tide Dragonfish", rarity: "legendary", minKg: 8.0, maxKg: 25.0, price: 300, spots: [2], night: true, rain: true, minBait: 3, pull: 7.0, size: 2.4, color: "#8a5fd0", belly: "#e3c8ff", pattern: "stripes", tail: "crescent", glow: true }
];

export const SPOTS = [
  { id: 0, name: "淺灘碼頭", en: "Shallows Pier", depth: "淺水 2–5 米", cost: 0, water: ["#2f6f8f", "#1d4a63"], sand: "#c9a86a", desc: "新手釣點，常見魚為主" },
  { id: 1, name: "礁石區", en: "Rocky Reef", depth: "中水 8–15 米", cost: 150, water: ["#1f5f7d", "#123a52"], sand: "#8a7a5c", desc: "礁石藏住稀有魚，間中有史詩" },
  { id: 2, name: "深海沉船", en: "Sunken Wreck", depth: "深水 25–40 米", cost: 400, water: ["#14324a", "#0a1c2e"], sand: "#5c5648", desc: "沉船殘骸，史詩同傳說之魚出沒" }
];

export const UPGRADES = [
  { id: "rod", name: "魚竿", desc: "收線速度 ＋3，魚拉力 －8%", costs: [60, 120, 220, 380, 600], max: 5 },
  { id: "line", name: "魚線", desc: "斷線張力上限 ＋10", costs: [50, 100, 180, 320, 520], max: 5 },
  { id: "bait", name: "魚餌", desc: "稀有魚機率 ＋25%，解鎖傳說魚", costs: [80, 200, 450], max: 3 }
];

export const QUESTS = [
  { id: "q1", name: "初試身手", desc: "釣到 10 條魚", target: 10, reward: 100, stat: "caught" },
  { id: "q2", name: "稀有獵手", desc: "釣到 3 條稀有或以上嘅魚", target: 3, reward: 150, stat: "rarePlus" },
  { id: "q3", name: "深海挑戰", desc: "釣到 1 條史詩或以上嘅魚", target: 1, reward: 300, stat: "epicPlus" },
  { id: "q4", name: "日賺五百", desc: "一日之內賺到 500 金幣", target: 500, reward: 200, stat: "earnedToday" }
];

export function rarityWeight(rarity, baitLevel, night, rain) {
  let w = { common: 55, rare: 28, epic: 12, legendary: 5 }[rarity];
  if (rarity === "rare" || rarity === "epic" || rarity === "legendary") w *= 1 + baitLevel * 0.25;
  if (rarity === "epic" || rarity === "legendary") w *= night ? 1.8 : 0.45;
  if (rarity === "legendary" && rain) w *= 1.6;
  return w;
}

export function pickFish(spotId, baitLevel, night, rain) {
  const pool = [];
  for (const f of FISH) {
    if (!f.spots.includes(spotId)) continue;
    if (f.night && !night) continue;
    if (f.rain && !rain) continue;
    if (f.minBait && baitLevel < f.minBait) continue;
    pool.push({ fish: f, w: rarityWeight(f.rarity, baitLevel, night, rain) });
  }
  let total = 0;
  for (const p of pool) total += p.w;
  let r = Math.random() * total;
  for (const p of pool) {
    r -= p.w;
    if (r <= 0) return p.fish;
  }
  return pool[pool.length - 1].fish;
}
