// UI — 剧情驱动

var _currentScene = null;
var _currentSceneIndex = 0;

// ==== 主渲染 ====
function render() {
  renderTopBar();
  renderSidebar();
  loadNextScene();
}

// ==== 顶栏 ====
function renderTopBar() {
  document.getElementById('tb-date').textContent = formatDate();
  document.getElementById('tb-phase').textContent = getPhaseLabel();
  document.getElementById('tb-dp').textContent = GameState.destinyPoints;
  document.getElementById('tb-fans').textContent = GameState.fans.toLocaleString();
}

// ==== 侧栏 ====
function renderSidebar() {
  var age = getAge();
  document.getElementById('side-age').textContent = age + '岁 · ' + getPhaseLabel();
  var q = getCurrentQuote();
  document.getElementById('side-quote').innerHTML = '"' + q.text + '"<br><span style="font-size:10px;color:#bfb09e;font-style:normal;">—— ' + q.context + '</span>';

  // 数值
  var defs = [
    { k:'dance', l:'舞蹈', m:999 },
    { k:'vocal', l:'唱功', m:999 },
    { k:'creativity', l:'创作', m:999 },
    { k:'stagePresence', l:'台风', m:999 },
    { k:'varietySense', l:'综艺感', m:999 },
    { k:'stamina', l:'体力', m:100 },
    { k:'stress', l:'压力', m:100, inv:true },
    { k:'stressResistance', l:'抗压', m:100 },
  ];
  document.getElementById('side-stats').innerHTML = defs.map(function(d) {
    var v = GameState.stats[d.k];
    var p = Math.round(v/d.m*100);
    var c = d.inv ? (p>70?'#c97d60':p>40?'#d4b96a':'#8ab47d') : (p<30?'#c97d60':p<60?'#d4b96a':'#8ab47d');
    return '<div class="stat-row"><div class="stat-row-top"><span class="stat-row-label">'+d.l+'</span><span class="stat-row-val">'+v+'</span></div><div class="stat-bar"><div class="stat-bar-fill" style="width:'+p+'%;background:'+c+';"></div></div></div>';
  }).join('');

  drawRadar();
}

function getCurrentQuote() {
  var qs = Timeline.quotes || [{text:'努力是会被看到的。',context:'苏新皓'}];
  return qs[(GameState.year+GameState.month) % qs.length];
}

function drawRadar() {
  var c = document.getElementById('radar-canvas'); if(!c) return;
  var ctx = c.getContext('2d'); var w=c.width,h=c.height,cx=w/2,cy=h/2,r=Math.min(w,h)/2-18;
  ctx.clearRect(0,0,w,h);
  var dims=['dance','vocal','stagePresence','creativity','varietySense','instruments'];
  var labs=['舞蹈','唱功','台风','创作','综艺','乐器'];
  var n=dims.length;
  for(var l=1;l<=5;l++){ctx.beginPath();for(var i=0;i<n;i++){var a=Math.PI*2/n*i-Math.PI/2,rr=r/5*l,x=cx+rr*Math.cos(a),y=cy+rr*Math.sin(a);i===0?ctx.moveTo(x,y):ctx.lineTo(x,y);}ctx.closePath();ctx.strokeStyle='rgba(0,0,0,.06)';ctx.stroke();}
  for(var i=0;i<n;i++){var a=Math.PI*2/n*i-Math.PI/2;ctx.beginPath();ctx.moveTo(cx,cy);ctx.lineTo(cx+r*Math.cos(a),cy+r*Math.sin(a));ctx.strokeStyle='rgba(0,0,0,.1)';ctx.stroke();ctx.fillStyle='#8c7a6b';ctx.font='11px sans-serif';ctx.textAlign='center';ctx.fillText(labs[i],cx+(r+16)*Math.cos(a),cy+(r+16)*Math.sin(a));}
  ctx.beginPath();for(var i=0;i<n;i++){var a=Math.PI*2/n*i-Math.PI/2,v=GameState.stats[dims[i]]/999,rr=v*r,x=cx+rr*Math.cos(a),y=cy+rr*Math.sin(a);i===0?ctx.moveTo(x,y):ctx.lineTo(x,y);}ctx.closePath();ctx.fillStyle='rgba(201,125,96,.2)';ctx.fill();ctx.strokeStyle='rgba(201,125,96,.5)';ctx.lineWidth=1.5;ctx.stroke();
  for(var i=0;i<n;i++){var a=Math.PI*2/n*i-Math.PI/2,v=GameState.stats[dims[i]]/999,x=cx+v*r*Math.cos(a),y=cy+v*r*Math.sin(a);ctx.beginPath();ctx.arc(x,y,3,0,Math.PI*2);ctx.fillStyle='#c97d60';ctx.fill();}
}

// ==== 场景推进 ====
function loadNextScene() {
  try {
    var nextDate = formatDateShort();
    var idx = GameState.flags['scene_index'] || 0;

    // 找到第一个未播放场景（检查条件）
    var scene = null;
    for (var i = 0; i < StoryScenes.length; i++) {
      var s = StoryScenes[i];
      if (GameState.flags['scene_done_'+s.id]) continue;
      // 检查场景条件
      if (s.condition) {
        var met = checkSceneCondition(s.condition);
        if (!met) {
          // 条件不满足，标记为已跳过
          GameState.flags['scene_done_'+s.id] = true;
          continue;
        }
      }
      scene = s;
      _currentSceneIndex = i;
      break;
    }

    if (scene) {
      // 跳转时间到场景日期
      var parts = scene.date.split('-');
      var sYear = parseInt(parts[0]), sMonth = parseInt(parts[1]);
      var monthsPassed = (sYear - GameState.year) * 12 + (sMonth - GameState.month);
      if (monthsPassed > 0) {
        GameState.fans += Math.floor(GameState.fans * 0.02 * Math.max(monthsPassed, 1));
        GameState.stats.stress = Math.max(0, GameState.stats.stress - monthsPassed);
        GameState.stats.stamina = Math.min(100, GameState.stats.stamina + monthsPassed);
        GameState.destinyPoints += Math.floor(monthsPassed / 3);
      }
      GameState.year = sYear;
      GameState.month = sMonth;
      GameState.week = 1;
      GameState.weekInMonth = 1;
      GameState.phase = getCurrentPhase();
      checkAchievements();

      _currentScene = scene;
      renderScene(scene);
      return;
    }

    // 无未播放场景
    document.getElementById('story-date').textContent = formatDate();
    document.getElementById('story-title').textContent = '旅程继续';
    document.getElementById('story-text').textContent = '苏新皓的旅程仍在继续。命运之书尚未写完……';
    document.getElementById('story-choices').innerHTML = '';
    document.getElementById('story-result').style.display = 'none';
    document.getElementById('btn-continue').style.display = '';

  } catch(e) {
    console.error('loadNextScene error:', e);
    document.getElementById('story-text').textContent = '加载错误: ' + e.message;
  }
}

function advanceWeekWithCheck() {
  advanceWeek();
  GameState.weekInMonth++;
  if (GameState.weekInMonth > 4) { GameState.weekInMonth = 1; }
  // 每月命运点
  var tm = GameState.flags['training_months'] || 0;
  GameState.flags['training_months'] = ++tm;
  if (tm % 6 === 0) { GameState.destinyPoints += 2; }
  checkAchievements();
  checkEndings();
}

function renderScene(scene) {
  document.getElementById('story-date').textContent = scene.date;
  document.getElementById('story-title').textContent = scene.title;
  document.getElementById('story-text').textContent = scene.narrative;

  var choicesEl = document.getElementById('story-choices');
  choicesEl.innerHTML = '';

  if (scene.choices) {
    for (var i = 0; i < scene.choices.length; i++) {
      var ch = scene.choices[i];
      // 检查条件
      if (ch.condition) {
        var met = true;
        for (var k in ch.condition) { if (GameState.stats[k] < ch.condition[k]) met = false; }
        if (!met && scene.choices.length > 1) continue; // 条件不足，跳过此选项（除非只剩一个）
      }
      var btn = document.createElement('button');
      btn.className = 'choice-btn';
      var hint = formatChoiceEffects(ch.effects);
      btn.innerHTML = ch.text + (hint ? '<span class="choice-hint">' + hint + '</span>' : '');
      btn.setAttribute('data-index', i);
      btn.onclick = function(j) { return function() { makeChoice(j); }; }(i);
      choicesEl.appendChild(btn);
    }
  }

  document.getElementById('story-result').style.display = 'none';
  document.getElementById('btn-continue').style.display = 'none';
}

// 检查场景条件（命运节点状态等）
function checkSceneCondition(cond) {
  if (cond.destinyNode) {
    var status = getDestinyNodeStatus(cond.destinyNode);
    if (cond.status === 'rewritten') return status.indexOf('rewritten') === 0;
    if (cond.status === 'passed') return status === 'passed';
    return status === cond.status;
  }
  if (cond.flag) return !!GameState.flags[cond.flag];
  if (cond.notFlag) return !GameState.flags[cond.notFlag];
  return true;
}

function formatChoiceEffects(effects) {
  if (!effects || Object.keys(effects).length === 0) return '';
  return Object.entries(effects).slice(0,4).map(function(e) {
    var l = statLabel(e[0]), v = e[1];
    var r = Array.isArray(v) ? (v[0]>=0?'+':'')+v[0]+'~'+(v[1]>=0?'+':'')+v[1] : (v>=0?'+':'')+v;
    return l + ' ' + r;
  }).join(' · ');
}

function makeChoice(index) {
  var scene = _currentScene;
  if (!scene) return;
  var choice = scene.choices[index];
  if (!choice) return;

  // 特殊选项：二周目
  if (choice.isSpecial && choice.specialAction === 'new_game_plus') {
    finishScene(scene);
    document.getElementById('story-choices').innerHTML = '';
    document.getElementById('story-result').style.display = '';
    document.getElementById('story-result').innerHTML = '<div class="result-text">' + choice.resultText + '</div>';
    setTimeout(function() { restartWithNGPlus(); }, 3000);
    return;
  }

  // 特殊选项（如命运改写）
  if (choice.isSpecial && choice.specialAction === 'destiny_rank') {
    var node = null;
    for (var i = 0; i < Timeline.destinyNodes.length; i++) {
      if (Timeline.destinyNodes[i].id === 'dengland_final') { node = Timeline.destinyNodes[i]; break; }
    }
    if (node) {
      var result = triggerDestinyNode(node);
      if (result) {
        finishScene(scene);
        showDestinyModal(result);
        return;
      }
    }
  }

  // 应用效果
  var changes = {};
  if (choice.effects) changes = applyEffects(choice.effects);

  // 更新场景状态
  GameState.flags['scene_done_' + scene.id] = true;
  GameState.flags['scene_index'] = _currentSceneIndex + 1;

  // 显示结果
  document.getElementById('story-choices').innerHTML = '';
  var resultEl = document.getElementById('story-result');
  resultEl.style.display = '';
  resultEl.innerHTML = '<div class="result-text">' + (choice.resultText || '') + '</div>' +
    '<div class="result-changes">' + Object.entries(changes).map(function(e) {
      var l = statLabel(e[0]), v = e[1], s = v>=0?'+':''; return '<span class="result-tag">'+l+' '+s+v+'</span>';
    }).join('') + '</div>';

  // 如果场景是命运节点，弹出选择
  if (scene.isDestinyNode && scene.destinyNodeId) {
    var node = null;
    for (var i = 0; i < Timeline.destinyNodes.length; i++) {
      if (Timeline.destinyNodes[i].id === scene.destinyNodeId) { node = Timeline.destinyNodes[i]; break; }
    }
    if (node) {
      var dresult = triggerDestinyNode(node);
      if (dresult) {
        document.getElementById('btn-continue').style.display = 'none';
        // 延迟弹出命运选择
        setTimeout(function() { showDestinyModal(dresult); }, 600);
        return;
      }
    }
  }

  document.getElementById('btn-continue').style.display = '';
}

function finishScene(scene) {
  GameState.flags['scene_done_' + scene.id] = true;
  GameState.flags['scene_index'] = _currentSceneIndex + 1;
}

// ==== 继续按钮 ====
function proceedToNext() {
  advanceWeekWithCheck();
  renderTopBar();
  renderSidebar();
  document.getElementById('story-result').style.display = 'none';
  document.getElementById('btn-continue').style.display = 'none';
  loadNextScene();
}

// ==== 命运弹窗 ====
function showDestinyModal(choice) {
  var node = choice.node;
  var m = document.getElementById('destiny-modal'); if(!m) return;
  document.getElementById('dm-title').textContent = node.title;
  document.getElementById('dm-date').textContent = node.date;
  document.getElementById('dm-reality').textContent = node.reality;
  document.getElementById('dm-rewrite').textContent = node.rewrite;
  document.getElementById('dm-balance').textContent = GameState.destinyPoints;

  var btnsDiv = document.getElementById('dm-btns');
  var passBtn = document.getElementById('dm-btn-pass');

  // 检查是否有排名改写目标（出道夜专用）
  if (node.effect_rewrite_targets) {
    var ranks = node.effect_rewrite_targets;
    document.getElementById('dm-cost').textContent = '选择目标排名';
    btnsDiv.innerHTML = '';

    var rankKeys = ['rank1', 'rank2', 'rank3'];
    for (var r = 0; r < rankKeys.length; r++) {
      var rk = rankKeys[r];
      var target = ranks[rk];
      if (!target) continue;

      var canDo = GameState.destinyPoints >= target.cost;
      var condMet = true;
      if (target.condition) {
        for (var k in target.condition) {
          if (GameState.stats[k] < target.condition[k]) { condMet = false; break; }
        }
      }

      var btn = document.createElement('button');
      btn.className = canDo && condMet ? 'btn-gold' : 'btn-ghost';
      btn.style.cssText = 'display:block;width:100%;margin-bottom:8px;';
      btn.disabled = !(canDo && condMet);
      var statusText = '';
      if (!condMet) statusText = ' [条件不足]';
      else if (!canDo) statusText = ' [命运点不足]';
      btn.textContent = target.label + ' — 消耗 ' + target.cost + ' 命运点' + statusText;

      btn.onclick = (function(rk, t) {
        return function() {
          applyRewrite(node, rk);
          m.style.display = 'none';
          document.getElementById('btn-continue').style.display = '';
        };
      })(rk, target);

      btnsDiv.appendChild(btn);
    }

    // 顺其自然按钮
    var passWrapper = document.createElement('div');
    passWrapper.style.cssText = 'text-align:center;margin-top:8px;';
    var passCopy = document.createElement('button');
    passCopy.className = 'btn-ghost';
    passCopy.textContent = '顺其自然';
    passCopy.onclick = function() { applyReality(node); m.style.display='none'; document.getElementById('btn-continue').style.display=''; };
    passWrapper.appendChild(passCopy);
    btnsDiv.appendChild(passWrapper);
  } else {
    // 普通命运节点
    var cost = node.cost || 0;
    document.getElementById('dm-cost').textContent = cost;
    btnsDiv.innerHTML = '';
    var rb = document.createElement('button');
    rb.className = 'btn-gold';
    rb.style.marginRight = '12px';
    if (choice.canAfford) {
      rb.disabled = false; rb.textContent = '✨ 改写命运（消耗 '+cost+' 点）';
      rb.onclick = function() { applyRewrite(node); m.style.display='none'; document.getElementById('btn-continue').style.display=''; };
    } else {
      rb.disabled = true; rb.textContent = '🔒 命运点不足（需要 '+cost+' 点）';
    }
    btnsDiv.appendChild(rb);

    var pb = document.createElement('button');
    pb.className = 'btn-ghost';
    pb.textContent = '顺其自然';
    pb.onclick = function() { applyReality(node); m.style.display='none'; document.getElementById('btn-continue').style.display=''; };
    btnsDiv.appendChild(pb);
  }

  m.style.display = 'flex';
}

// ==== 结局 ====
function showEndingModal(endingId) {
  var e = Timeline.endings.find(function(x){return x.id===endingId;}); if(!e) return;
  document.getElementById('em-name').textContent = e.name;
  document.getElementById('em-desc').textContent = e.desc;
  document.getElementById('em-restart').onclick = restartWithNGPlus;
  document.getElementById('ending-modal').style.display = 'flex';
}

function checkEndings() {
  var s = GameState.stats;
  if (GameState.year > 2027 || (GameState.year===2027 && GameState.month>12)) {
    var eid = 'reality';
    if (s.dance>=500&&s.vocal>=400&&s.stagePresence>=400&&s.creativity>=300) eid='ace';
    if (s.creativity>=500&&GameState.flags['creator_route']) eid='creator';
    if (s.varietySense>=500&&GameState.flags['variety_route']) eid='variety';
    if (GameState.destinyNodes['dengland_final']&&GameState.destinyNodes['dengland_final'].indexOf('rewritten:rank1')===0) { if(s.dance>=600&&s.vocal>=500) eid='legend'; }
    if (s.stamina<=10&&GameState.reputation<=-50) eid='fallen';
    if (s.stressResistance>=80&&s.stagePresence>=300) eid='healer';
    if (GameState.unlockedEndings.indexOf(eid)===-1) GameState.unlockedEndings.push(eid);
    showEndingModal(eid);
  }
}

// ==== 成就 ====
function checkAchievements() {
  var cym = formatDateShort(), s = GameState.stats;
  var checks = {
    'first_solo_stage': cym>='2018-11',
    'hotsearch_100m': cym>='2022-08'&&s.vocal>=100,
    'offline_return_king': cym>='2023-04'&&s.stagePresence>=120,
    'phoenix_vocal': cym>='2023-07'&&s.vocal>=150,
    'dengland_first_golden': cym>='2024-06'&&s.dance>=250,
    'dengland_c_center': cym>='2024-06'&&s.dance>=280&&s.stagePresence>=220,
    'debut_confirmed': cym>='2024-08',
  };
  for (var id in checks) {
    var key = 'ach_'+id;
    if (checks[id] && !GameState.flags[key]) {
      GameState.flags[key] = true;
      GameState.destinyPoints += 2;
    }
  }
}

// ==== 命运之书 ====
function showDestinyBook() {
  var p = getDestinyProgress();
  document.getElementById('bm-progress').textContent = '命运改写进度: '+p.rewritten+'/'+p.total;

  document.getElementById('bm-nodes').innerHTML = Timeline.destinyNodes.map(function(n) {
    var s = getDestinyNodeStatus(n.id), ic, cls;
    if (s.indexOf('rewritten')===0) { ic='✨ 已改写'; cls='rewritten'; }
    else if (s==='passed') { ic='📜 已度过'; cls='passed'; }
    else { ic='🔮 等待中'; cls='pending'; }
    return '<div class="node-item '+cls+'"><div class="nd">'+n.date+'</div><div class="nt">'+n.title+'</div><div class="ns">'+ic+'</div></div>';
  }).join('');

  document.getElementById('bm-achievements').innerHTML = (Timeline.achievements||[]).map(function(a) {
    var u = GameState.flags['ach_'+a.id];
    return '<div class="ending-row '+(u?'unlocked':'locked')+'"><span>'+(u?'🏅':'🔒')+'</span> '+a.name+'<span class="ed">'+(u?a.desc:'???')+'</span></div>';
  }).join('');

  document.getElementById('bm-endings').innerHTML = Timeline.endings.map(function(e) {
    var u = GameState.unlockedEndings.indexOf(e.id)!==-1;
    return '<div class="ending-row '+(u?'unlocked':'locked')+'"><span>'+(u?'🏆':'🔒')+'</span> '+e.name+'<span class="ed">'+(u?e.desc:'???')+'</span></div>';
  }).join('');

  document.getElementById('book-modal').style.display = 'flex';
}

// ==== Toast ====
function showToast(msg) {
  var t = document.getElementById('toast'); if(!t) return;
  t.textContent = msg; t.className='toast show';
  setTimeout(function(){t.className='toast';},2000);
}

// ==== 开场 ====
var _introTimer = null;

function showIntro() {
  var screen = document.getElementById('intro-screen');
  var titleEl = document.getElementById('intro-title');
  var bodyEl = document.getElementById('intro-body');
  var startBtn = document.getElementById('intro-start-btn');
  var skipEl = document.getElementById('intro-skip');
  var app = document.getElementById('app');
  if (!screen||!titleEl||!bodyEl||!startBtn) { if(app)app.style.display=''; return; }
  generateStars();
  var intros = getIntroStory(), step = 0;

  function hideIntro() { screen.style.display='none'; if(app)app.style.display=''; }

  function showStep() {
    if (step >= intros.length) { startBtn.classList.add('visible'); return; }
    var story = intros[step];
    titleEl.style.opacity='0'; bodyEl.style.opacity='0';
    setTimeout(function() {
      titleEl.textContent=story.title; bodyEl.textContent=story.text;
      titleEl.style.opacity='1'; bodyEl.style.opacity='1';
    },200);
    step++; _introTimer=setTimeout(showStep,4500);
  }

  skipEl.onclick=function(){clearTimeout(_introTimer);hideIntro();};
  startBtn.onclick=function(){hideIntro();};
  if(app)app.style.display='none';
  showStep();
}

function generateStars() {
  var c = document.getElementById('intro-stars'); if(!c) return; c.innerHTML='';
  for(var i=0;i<50;i++){var s=document.createElement('div');s.className='star';s.style.left=Math.random()*100+'%';s.style.top=Math.random()*100+'%';s.style.width=(Math.random()*2+1)+'px';s.style.height=s.style.width;s.style.animationDelay=Math.random()*3+'s';c.appendChild(s);}
}

// ==== 按钮绑定 ====
function bindButtons() {
  document.getElementById('btn-continue').onclick = proceedToNext;
  document.getElementById('btn-save').onclick = saveGame;
  document.getElementById('btn-load').onclick = loadGame;
  document.getElementById('btn-destiny-book').onclick = showDestinyBook;
  document.querySelectorAll('.modal-close').forEach(function(b) {
    b.onclick = function() { this.closest('.modal-overlay').style.display='none'; };
  });
}

// ==== 存档 ====
function saveGame() {
  var d = {
    version:3, timestamp:Date.now(),
    state:{
      year:GameState.year,month:GameState.month,week:GameState.week,phase:GameState.phase,
      stats:Object.assign({},GameState.stats),
      funds:GameState.funds,fans:GameState.fans,reputation:GameState.reputation,
      destinyPoints:GameState.destinyPoints,
      destinyNodes:Object.assign({},GameState.destinyNodes),
      unlockedEndings:GameState.unlockedEndings.slice(),
      flags:Object.assign({},GameState.flags),
      weekInMonth:GameState.weekInMonth,
    }
  };
  localStorage.setItem('sxh_manager_save', JSON.stringify(d));
  showToast('已保存');
}

function loadGame() {
  var r = localStorage.getItem('sxh_manager_save'); if(!r){showToast('没有存档');return;}
  try {
    var d=JSON.parse(r),s=d.state;
    GameState.year=s.year;GameState.month=s.month;GameState.week=s.week;GameState.phase=s.phase;
    GameState.stats=Object.assign({},s.stats);
    GameState.funds=s.funds;GameState.fans=s.fans;GameState.reputation=s.reputation;
    GameState.destinyPoints=s.destinyPoints;
    GameState.destinyNodes=Object.assign({},s.destinyNodes);
    GameState.unlockedEndings=s.unlockedEndings.slice();
    GameState.flags=Object.assign({},s.flags||{});
    GameState.weekInMonth=s.weekInMonth||1;
    render(); showToast('已读取');
  } catch(e) { showToast('存档损坏'); }
}

function statLabel(k) {
  var m={dance:'舞蹈',vocal:'唱功',creativity:'创作',instruments:'乐器',stagePresence:'台风',varietySense:'综艺感',stamina:'体力',stress:'压力',stressResistance:'抗压',academics:'学业',fans:'粉丝',funds:'资金',reputation:'口碑',destinyPoints:'命运点'};
  return m[k]||k;
}
