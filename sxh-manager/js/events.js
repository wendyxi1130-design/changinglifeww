// 事件引擎 — 月度重心 + 每周叙事选择

// 选择月度重心
function setMonthlyFocus(focus) {
  GameState.monthlyFocus = focus;
  GameState.monthFocusLocked = true;
  addLog(`🎯 本月训练重心已锁定：${getFocusLabel(focus)}`, 'system');
}

// 获取当前周的事件
function getCurrentWeekEvent() {
  const focus = GameState.monthlyFocus || 'balanced';
  return getWeeklyEvent(focus);
}

// 执行玩家选择的选项
function executeChoice(event, choiceIndex) {
  const choice = event.choices[choiceIndex];
  if (!choice) return null;

  const changes = applyEffects(choice.effects);

  // 周生活开销
  const livingCost = GameState.phase === 'trainee' ? 125 : GameState.phase === 'debutBattle' ? 250 : 500;
  GameState.funds -= livingCost;
  if (GameState.funds < 0) GameState.funds = 0;

  // 粉丝自然增长
  const organicFans = Math.floor(GameState.fans * 0.005) + Math.floor(Math.random() * 20);
  if (organicFans > 0) GameState.fans += organicFans;

  return {
    changes,
    flavor: choice.flavor,
    organicFans,
    livingCost,
  };
}

// 检查成就解锁
function checkAchievements() {
  const currentYM = formatDateShort();
  const s = GameState.stats;

  for (const ach of (Timeline.achievements || [])) {
    const key = 'ach_' + ach.id;
    if (GameState.flags[key]) continue; // 已解锁

    let unlock = false;
    const achYM = ach.date.substring(0, 7);

    // 基于日期和条件的检测
    if (ach.id === 'first_online_vote_1st' && currentYM >= achYM) unlock = true;
    if (ach.id === 'first_solo_stage' && currentYM >= achYM) unlock = true;
    if (ach.id === 'hotsearch_100m' && currentYM >= achYM && s.vocal >= 100) unlock = true;
    if (ach.id === 'offline_return_king' && currentYM >= achYM && s.stagePresence >= 120) unlock = true;
    if (ach.id === 'phoenix_vocal' && currentYM >= achYM && s.vocal >= 150) unlock = true;
    if (ach.id === 'dengland_first_golden' && currentYM >= achYM && s.dance >= 250) unlock = true;
    if (ach.id === 'dengland_c_center' && currentYM >= achYM && s.dance >= 280 && s.stagePresence >= 220) unlock = true;
    if (ach.id === 'debut_confirmed' && currentYM >= achYM) unlock = true;

    if (unlock) {
      GameState.flags[key] = true;
      GameState.destinyPoints += 2;
      addLog(`🏅 里程碑解锁：${ach.name} — ${ach.desc}`, 'system');
    }
  }
}

// 推进到下一周
function advanceToNextWeek() {
  GameState.weekInMonth++;
  advanceWeek();

  // 月底检查
  if (GameState.weekInMonth > 4) {
    GameState.weekInMonth = 1;
    GameState.monthFocusLocked = false;
    GameState.monthlyFocus = null;

    // 每月命运点奖励（坚持训练）
    const trainingMonths = GameState.flags['training_months'] || 0;
    GameState.flags['training_months'] = trainingMonths + 1;
    if (GameState.flags['training_months'] % 3 === 0) {
      GameState.destinyPoints += 2;
      addLog('🌟 坚持训练三个月，获得 2 命运点。', 'system');
    }

    // 检查成就
  checkAchievements();

  // 月底命运分歧点检查
    const destinyNode = checkDestinyNode();
    if (destinyNode) {
      const result = triggerDestinyNode(destinyNode);
      if (result) {
        return { newMonth: true, destinyChoice: result };
      }
    }

    return { newMonth: true, destinyChoice: null };
  }

  return { newMonth: false };
}

// 获取每周的完整流程结果
function getWeekResult(event, choiceIndex) {
  if (!event) return null;

  const execResult = executeChoice(event, choiceIndex);
  if (!execResult) return null;

  const advanceResult = advanceToNextWeek();

  // 每周剧情
  const story = getStoryAfterWeek();

  // 添加日志
  const changeStr = Object.entries(execResult.changes)
    .map(([k, v]) => {
      const label = statLabel(k);
      const sign = v >= 0 ? '+' : '';
      return `${label}${sign}${v}`;
    })
    .join(' ');

  addLog(
    `本周选择：${event.choices[choiceIndex].text} | ${changeStr} — ${execResult.flavor}`,
    'schedule'
  );

  if (execResult.organicFans > 0) {
    addLog(`📊 本周自然涨粉 ${execResult.organicFans} 人。`, 'system');
  }

  return {
    changes: execResult.changes,
    flavor: execResult.flavor,
    organicFans: execResult.organicFans,
    livingCost: execResult.livingCost,
    story,
    newMonth: advanceResult.newMonth,
    destinyChoice: advanceResult.destinyChoice,
  };
}

// 标签
function getFocusLabel(focus) {
  const labels = {
    dance: '💃 舞蹈专攻',
    vocal: '🎤 声乐突破',
    creativity: '✍️ 创作觉醒',
    balanced: '⚖️ 综合发展',
    rest: '😴 休整恢复',
  };
  return labels[focus] || focus;
}

const FOCUS_DESC = {
  dance: '专注提升舞蹈与台风，适合舞蹈型舞台准备期。',
  vocal: '重点攻克声乐短板，适合考核前的突击期。',
  creativity: '探索词曲创作，培养原创能力。',
  balanced: '各项均衡发展，适合日常稳步提升。',
  rest: '降低训练强度，恢复体力与精神。',
};
