// 核心游戏状态
const GameState = {
  // ---- 时间 ----
  year: 2018,
  month: 8,
  week: 1,
  day: 1,
  phase: 'trainee',

  // ---- 艺人数值 (苏新皓 2018年初始) ----
  stats: {
    dance: 78,
    vocal: 15,
    creativity: 5,
    instruments: 20,
    stagePresence: 20,
    varietySense: 5,
    stamina: 65,
    stressResistance: 30,
    stress: 20,
    academics: 75,
  },

  // ---- 资源 ----
  funds: 5000,
  connections: 10,   // 人脉点数，用于争取资源
  fans: 100,
  reputation: 0,
  destinyPoints: 5,

  // ---- 命运系统 ----
  destinyNodes: {},    // { nodeId: 'rewritten' | 'passed' | 'pending' }
  unlockedEndings: [],
  flags: {},

  // ---- 周计数 ----
  weekInMonth: 1,           // 本月第几周 (1-4)

  // ---- 事件日志 ----
  eventLog: [],

  // ---- 存档 ----
  version: 1,
};

// 重置为初始状态
function resetGameState() {
  GameState.year = 2018;
  GameState.month = 8;
  GameState.week = 1;
  GameState.day = 1;
  GameState.phase = 'trainee';
  GameState.stats = {
    dance: 78,
    vocal: 15,
    creativity: 5,
    instruments: 20,
    stagePresence: 20,
    varietySense: 5,
    stamina: 65,
    stressResistance: 30,
    stress: 20,
    academics: 75,
  };
  GameState.funds = 5000;
  GameState.connections = 10;
  GameState.fans = 100;
  GameState.reputation = 0;
  GameState.destinyPoints = 5;
  GameState.destinyNodes = {};
  GameState.unlockedEndings = [];
  GameState.flags = {};
  GameState.weekInMonth = 1;
  GameState.eventLog = [];
}

// 限制数值范围
function clampStats() {
  const s = GameState.stats;
  for (const key of Object.keys(s)) {
    if (['stamina', 'stressResistance', 'stress', 'academics'].includes(key)) {
      s[key] = Math.max(0, Math.min(100, s[key]));
    } else {
      s[key] = Math.max(0, Math.min(999, s[key]));
    }
  }
  GameState.fans = Math.max(0, GameState.fans);
  GameState.funds = Math.max(0, GameState.funds);
  GameState.reputation = Math.max(-100, Math.min(100, GameState.reputation));
}

// 获取当前阶段
function getCurrentPhase() {
  const ym = GameState.year + '-' + String(GameState.month).padStart(2, '0');
  if (ym >= '2024-09') return 'postDebut';
  if (ym >= '2024-06') return 'debutBattle';
  return 'trainee';
}

// 应用效果对象 { stat: value 或 [min, max] }
function applyEffects(effects) {
  const changes = {};
  for (const [key, val] of Object.entries(effects)) {
    let delta;
    if (Array.isArray(val)) {
      delta = val[0] + Math.floor(Math.random() * (val[1] - val[0] + 1));
    } else {
      delta = val;
    }
    changes[key] = delta;

    if (key in GameState.stats) {
      GameState.stats[key] += delta;
    } else if (key === 'fans') {
      GameState.fans += delta;
    } else if (key === 'funds') {
      GameState.funds += delta;
    } else if (key === 'reputation') {
      GameState.reputation += delta;
    } else if (key === 'destinyPoints') {
      GameState.destinyPoints += delta;
    }
  }
  clampStats();
  return changes;
}

// 添加事件日志
function addLog(text, type = 'info') {
  GameState.eventLog.unshift({
    date: formatDate(),
    text,
    type,
  });
  if (GameState.eventLog.length > 100) {
    GameState.eventLog.length = 100;
  }
}

// 检查命运分歧点是否在当前日期附近
function checkDestinyNode() {
  const currentDate = formatDate();
  for (const node of Timeline.destinyNodes) {
    if (GameState.destinyNodes[node.id]) continue; // 已处理

    // 检查是否到达节点日期（当前周覆盖了节点日期）
    const nodeYM = node.date.substring(0, 7);
    const currentYM = GameState.year + '-' + String(GameState.month).padStart(2, '0');
    if (currentYM === nodeYM) {
      return node;
    }
  }
  return null;
}
