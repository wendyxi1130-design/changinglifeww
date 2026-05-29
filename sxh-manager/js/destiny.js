// 命运改写系统

// 尝试触发命运分歧点
function triggerDestinyNode(node) {
  if (GameState.destinyNodes[node.id]) return null; // 已处理

  // 检查条件
  if (node.condition) {
    for (const [stat, threshold] of Object.entries(node.condition)) {
      if (GameState.stats[stat] < threshold) {
        // 条件不足，自动走现实线
        applyReality(node);
        return null;
      }
    }
  }

  // 检查是否有足够点数
  const canAfford = GameState.destinyPoints >= node.cost;

  return {
    node,
    canAfford,
  };
}

// 应用现实线效果
function applyReality(node) {
  const changes = applyEffects(node.effect_reality);
  GameState.destinyNodes[node.id] = 'passed';
  addLog(`📜 【命运之书】${node.title} — 沿着原本的轨迹前行。`, 'destiny_reality');
  return changes;
}

// 应用改写线效果
function applyRewrite(node, rankKey = null) {
  if (rankKey && node.effect_rewrite_targets) {
    // 出道夜排名改写
    const target = node.effect_rewrite_targets[rankKey];
    const changes = applyEffects(target.effect_rewrite || {});
    GameState.destinyNodes[node.id] = 'rewritten:' + rankKey;
    GameState.destinyPoints -= target.cost;
    addLog(`✨ 【命运改写】${node.title} — ${target.label}！你改写了历史！`, 'destiny_rewrite');
    if (node.unlocks) GameState.flags[node.unlocks] = true;
    return changes;
  }

  const changes = applyEffects(node.effect_rewrite);
  GameState.destinyNodes[node.id] = 'rewritten';
  GameState.destinyPoints -= node.cost;
  addLog(`✨ 【命运改写】${node.title} — 你改写了历史！`, 'destiny_rewrite');
  if (node.unlocks) GameState.flags[node.unlocks] = true;
  return changes;
}

// 获取命运节点状态
function getDestinyNodeStatus(nodeId) {
  return GameState.destinyNodes[nodeId] || 'pending';
}

// 获取已改写/已通过的节点数量
function getDestinyProgress() {
  const total = Timeline.destinyNodes.length;
  let rewritten = 0;
  for (const node of Timeline.destinyNodes) {
    const status = GameState.destinyNodes[node.id];
    if (status && status.startsWith('rewritten')) rewritten++;
  }
  return { rewritten, total };
}
