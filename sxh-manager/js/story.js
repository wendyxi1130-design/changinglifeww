// 剧情引擎 — 选择 & 触发

// 获取当前阶段对应的剧情池
function getStoryPhase() {
  const ym = formatDateShort();
  if (ym >= '2024-09') return 'post_debut';
  if (ym >= '2024-06') return 'debut_battle';
  if (ym >= '2022-01') return 'trainee_late';
  if (ym >= '2020-01') return 'trainee_mid';
  return 'trainee_early';
}

// 获取一条本周剧情片段
function getWeeklyStory() {
  const phase = getStoryPhase();
  const pool = StoryPool[phase];
  if (!pool || pool.length === 0) return null;

  // 过滤掉已使用的
  const available = pool.filter((_, i) => !StoryTracker.isUsed(phase, i));
  if (available.length === 0) {
    // 重置当前阶段，允许复用
    StoryTracker.resetPhase(phase);
    return getWeeklyStory();
  }

  // 随机选一条
  const idx = Math.floor(Math.random() * available.length);
  // 找到原始索引
  const origIdx = pool.indexOf(available[idx]);
  StoryTracker.markUsed(phase, origIdx);

  return available[idx];
}

// 检查特殊触发条件
function getSpecialStory() {
  const s = GameState.stats;

  // 生日检查（每年1月第1周）
  if (GameState.month === 1 && GameState.week === 1) {
    if (!StoryTracker.isUsed('special_birthday', GameState.year)) {
      StoryTracker.markUsed('special_birthday', GameState.year);
      return StoryPool.special.find(f => f.id === 'birthday');
    }
  }

  // 元旦
  if (GameState.month === 1 && GameState.week === 1 && !StoryTracker.isUsed('special_newyear', GameState.year)) {
    StoryTracker.markUsed('special_newyear', GameState.year);
    return StoryPool.special.find(f => f.id === 'new_year');
  }

  // 舞蹈里程碑（首次达到 100, 200, 300, 400, 500）
  const danceMilestones = [100, 200, 300, 400, 500, 700, 900];
  for (const m of danceMilestones) {
    const key = 'dance_' + m;
    if (s.dance >= m && !GameState.flags[key]) {
      GameState.flags[key] = true;
      return StoryPool.special.find(f => f.id === 'dance_milestone');
    }
  }

  // 唱功里程碑
  const vocalMilestones = [100, 200, 300, 400, 500];
  for (const m of vocalMilestones) {
    const key = 'vocal_' + m;
    if (s.vocal >= m && !GameState.flags[key]) {
      GameState.flags[key] = true;
      return StoryPool.special.find(f => f.id === 'vocal_milestone');
    }
  }

  // 粉丝里程碑
  const fanMilestones = [10000, 50000, 100000, 500000, 1000000];
  for (const m of fanMilestones) {
    const key = 'fan_' + m;
    if (GameState.fans >= m && !GameState.flags[key]) {
      GameState.flags[key] = true;
      return StoryPool.special.find(f => f.id === 'fan_milestone');
    }
  }

  // 压力过高警告
  if (s.stress >= 70 && !GameState.flags['stress_warned']) {
    GameState.flags['stress_warned'] = true;
    return StoryPool.special.find(f => f.id === 'stress_warning');
  }
  // 重置警告（压力降下来后允许再次触发）
  if (s.stress < 30) {
    GameState.flags['stress_warned'] = false;
  }

  // 命运时刻（命运点 >= 20 时偶尔触发）
  if (GameState.destinyPoints >= 20 && Math.random() < 0.3) {
    if (!StoryTracker.isUsed('special_destiny', GameState.year)) {
      StoryTracker.markUsed('special_destiny', GameState.year);
      return StoryPool.special.find(f => f.id === 'destiny_moment');
    }
  }

  return null;
}

// 在周执行后获取应展示的剧情
function getStoryAfterWeek() {
  // 优先检查特殊触发
  const special = getSpecialStory();
  if (special) return special;

  // 60% 概率触发普通剧情
  if (Math.random() < 0.6) {
    return getWeeklyStory();
  }

  return null;
}

// 获取开场剧情
function getIntroStory() {
  return StoryPool.intro;
}

// 重置剧情追踪（新游戏/NG+时调用）
function resetStoryTracker() {
  StoryTracker.reset();
}
