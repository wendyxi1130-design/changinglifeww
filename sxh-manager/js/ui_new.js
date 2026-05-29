// ===== UI 模块 — 匹配新设计 =====

var _currentScene = null;
var _currentSceneIndex = 0;

// ==== 主渲染 ====
function render() {
  renderTopBar();
  renderSidebar();
  renderResources();
  renderRightPanel();
  loadNextScene();
}

// ==== 顶栏 ====
function renderTopBar() {
  var d = document.getElementById('tb-date'); if(d) d.textContent = formatDate();
  var p = document.getElementById('tb-phase'); if(p) p.textContent = getPhaseLabel();
  var dp = document.getElementById('tb-dp'); if(dp) dp.textContent = GameState.destinyPoints;
  var f = document.getElementById('tb-fans'); if(f) f.textContent = GameState.fans.toLocaleString();
}

// ==== 经纪人资源面板 ====
function renderResources() {
  var el = document.getElementById('resource-panel'); if(!el) return;
  el.innerHTML = '<div class="stat-item"><div class="stat-header"><span class="stat-name">💰 资金</span><span class="stat-num">¥'+(GameState.funds||0).toLocaleString()+'</span></div></div>' +
    '<div class="stat-item"><div class="stat-header"><span class="stat-name">🔗 人脉</span><span class="stat-num">'+(GameState.connections||0)+'</span></div><div class="stat-track"><div class="stat-fill" style="width:'+((GameState.connections||0)/50*100)+'%;background:#c8962a;"></div></div></div>';
}

// ==== 左侧栏：艺人档案 ====
function renderSidebar() {
  var age = getAge();
  var a = document.getElementById('artist-age'); if(a) a.textContent = age + '岁 · ' + getPhaseLabel();
  var q = getCurrentQuote();
  var qe = document.getElementById('artist-quote');
  if(qe) qe.innerHTML = '"' + q.text + '"<span class="artist-quote-src">—— ' + q.context + '</span>';
  drawRadar();
  renderStatsList();
}

function getCurrentQuote() {
  var qs = Timeline.quotes || [{text:'努力是会被看到的。',context:'苏新皓'}];
  return qs[(GameState.year+GameState.month) % qs.length];
}

function drawRadar() {
  var c = document.getElementById('radar-canvas'); if(!c) return;
  var ctx = c.getContext('2d'), w=c.width,h=c.height,cx=w/2,cy=h/2,r=Math.min(w,h)/2-16;
  ctx.clearRect(0,0,w,h);
  var dims=['dance','vocal','stagePresence','creativity','varietySense','instruments'];
  var labs=['舞蹈','唱功','台风','创作','综艺','乐器'];
  var n=dims.length;
  for(var l=1;l<=5;l++){ctx.beginPath();for(var i=0;i<n;i++){var a=Math.PI*2/n*i-Math.PI/2,rr=r/5*l,x=cx+rr*Math.cos(a),y=cy+rr*Math.sin(a);i===0?ctx.moveTo(x,y):ctx.lineTo(x,y);}ctx.closePath();ctx.strokeStyle='rgba(100,80,60,0.1)';ctx.stroke();}
  for(var i=0;i<n;i++){var a=Math.PI*2/n*i-Math.PI/2;ctx.beginPath();ctx.moveTo(cx,cy);ctx.lineTo(cx+r*Math.cos(a),cy+r*Math.sin(a));ctx.strokeStyle='rgba(100,80,60,0.12)';ctx.stroke();ctx.fillStyle='#8a7a6e';ctx.font='10px sans-serif';ctx.textAlign='center';ctx.fillText(labs[i],cx+(r+14)*Math.cos(a),cy+(r+14)*Math.sin(a));}
  ctx.beginPath();for(var i=0;i<n;i++){var a=Math.PI*2/n*i-Math.PI/2,v=GameState.stats[dims[i]]/999,rr=v*r,x=cx+rr*Math.cos(a),y=cy+rr*Math.sin(a);i===0?ctx.moveTo(x,y):ctx.lineTo(x,y);}ctx.closePath();ctx.fillStyle='rgba(200,150,42,0.18)';ctx.fill();ctx.strokeStyle='rgba(200,150,42,0.5)';ctx.lineWidth=1.5;ctx.stroke();
  for(var i=0;i<n;i++){var a=Math.PI*2/n*i-Math.PI/2,v=GameState.stats[dims[i]]/999,x=cx+v*r*Math.cos(a),y=cy+v*r*Math.sin(a);ctx.beginPath();ctx.arc(x,y,3,0,Math.PI*2);ctx.fillStyle='#c8962a';ctx.fill();}
}

function renderStatsList() {
  var defs = [
    {k:'dance',l:'舞蹈',m:999},{k:'vocal',l:'唱功',m:999},{k:'creativity',l:'创作',m:999},
    {k:'stagePresence',l:'台风',m:999},{k:'varietySense',l:'综艺感',m:999},
    {k:'stamina',l:'体力',m:100},{k:'stress',l:'压力',m:100,inv:true},{k:'stressResistance',l:'抗压',m:100}
  ];
  var el = document.getElementById('stats-list'); if(!el) return;
  el.innerHTML = defs.map(function(d){
    var v=GameState.stats[d.k],p=Math.round(v/d.m*100);
    var c=d.inv?(p>70?'#c07070':p>40?'#d4b96a':'#8ab47d'):(p<30?'#c07070':p<60?'#d4b96a':'#8ab47d');
    return '<div class="stat-item"><div class="stat-header"><span class="stat-name">'+d.l+'</span><span class="stat-num">'+v+'</span></div><div class="stat-track"><div class="stat-fill" style="width:'+p+'%;background:'+c+';"></div></div></div>';
  }).join('');
}

// ==== 右侧栏：时间线 + 成就 ====
function renderRightPanel() {
  var tl = document.getElementById('tl-list'); if(tl) {
    tl.innerHTML = Timeline.destinyNodes.map(function(n){
      var s = getDestinyNodeStatus(n.id), dot='';
      if(s.indexOf('rewritten')===0) dot='rewritten';
      else if(s==='passed') dot='done';
      else dot='';
      return '<div class="tl-item"><div class="tl-dot '+dot+'"></div><div class="tl-info"><div class="tl-date">'+n.date+'</div><div class="tl-name">'+n.title+'</div></div></div>';
    }).join('');
  }
  var ach = document.getElementById('ach-list'); if(ach) {
    ach.innerHTML = (Timeline.achievements||[]).map(function(a){
      var u = GameState.flags['ach_'+a.id];
      return '<div class="ach-item '+(u?'unlocked':'locked')+'"><span class="ach-icon">'+(u?'🏅':'○')+'</span><span class="ach-name">'+(u?a.name:'???')+'</span></div>';
    }).join('');
  }
}

// ==== 场景加载 ====
function loadNextScene() {
  try {
    if (typeof StoryScenes === 'undefined') { document.getElementById('story-text').textContent='数据加载失败'; return; }

    var scene = null;
    for (var i = 0; i < StoryScenes.length; i++) {
      var s = StoryScenes[i];
      if (GameState.flags['scene_done_'+s.id]) continue;
      if (s.condition) { if (!checkSceneCondition(s.condition)) { GameState.flags['scene_done_'+s.id]=true; continue; } }
      scene = s; _currentSceneIndex = i; break;
    }

    if (scene) {
      var parts = scene.date.split('-');
      var sYear = parseInt(parts[0]), sMonth = parseInt(parts[1]);
      var monthsPassed = (sYear-GameState.year)*12+(sMonth-GameState.month);
      if (monthsPassed>0) {
        GameState.fans += Math.floor(GameState.fans*0.02*Math.max(monthsPassed,1));
        GameState.stats.stress = Math.max(0, GameState.stats.stress-monthsPassed);
        GameState.stats.stamina = Math.min(100, GameState.stats.stamina+monthsPassed);
        GameState.destinyPoints += Math.floor(monthsPassed/3);
      }
      GameState.year=sYear; GameState.month=sMonth; GameState.week=1; GameState.weekInMonth=1;
      GameState.phase = getCurrentPhase();
      checkAchievements();
      _currentScene = scene;
      renderScene(scene);
      return;
    }
    // 无未播放场景
    document.getElementById('story-date').textContent = formatDate();
    document.getElementById('story-tag').textContent = '';
    document.getElementById('story-title').textContent = '旅程继续';
    document.getElementById('story-text').textContent = '苏新皓的旅程仍在继续。命运之书尚未写完……';
    document.getElementById('choices-wrap').style.display = 'none';
    document.getElementById('result-wrap').style.display = 'none';
    document.getElementById('continue-wrap').style.display = 'none';
  } catch(e) { console.error(e); document.getElementById('story-text').textContent='错误: '+e.message; }
}

function renderScene(scene) {
  // 检查是否有改写后的替代内容
  var narrative = scene.narrative;
  var choices = scene.choices;
  var title = scene.title;
  if (scene.altContent) {
    for (var a = 0; a < scene.altContent.length; a++) {
      var alt = scene.altContent[a];
      var met = true;
      if (alt.condition) { met = checkSceneCondition(alt.condition); }
      if (met) { narrative = alt.narrative || narrative; choices = alt.choices || choices; title = alt.title || title; break; }
    }
  }

  // 照片
  var pw = document.getElementById('scene-photo-wrap');
  var pi = document.getElementById('scene-photo');
  if (scene.photo && pw && pi) {
    pw.style.display = ''; pi.src = scene.photo;
  } else if (pw) { pw.style.display = 'none'; }

  document.getElementById('story-date').textContent = scene.date;
  document.getElementById('story-tag').textContent = scene.isPrologue ? '序章' : (scene.isEpilogue ? '终章' : '');
  document.getElementById('story-title').textContent = title;
  document.getElementById('story-text').textContent = narrative;

  var choicesEl = document.getElementById('story-choices');
  choicesEl.innerHTML = '';

  if (choices) {
    for (var i = 0; i < choices.length; i++) {
      var ch = choices[i];
      var cc = ch.condition ? checkChoiceCondition(ch.condition) : {met:true,reasons:[]};
      if (!cc.met && choices.length > 1) {
        // 显示锁定选项
        var btn = document.createElement('button');
        btn.className = 'choice-btn';
        btn.style.opacity = '0.45'; btn.style.cursor = 'not-allowed';
        btn.innerHTML = '<span class="choice-text">'+ch.text+'</span><span class="choice-hint" style="color:#c07070;">需要: '+cc.reasons.join(' · ')+'</span><span class="choice-index">🔒</span>';
        btn.onclick = function(){ showToast('条件不足: '+cc.reasons.join(', ')); };
        choicesEl.appendChild(btn);
      } else {
        var btn = document.createElement('button');
        btn.className = 'choice-btn';
        var hint = formatChoiceEffects(ch.effects);
        btn.innerHTML = '<span class="choice-text">'+ch.text+'</span>' + (hint ? '<span class="choice-hint">'+hint+'</span>' : '') + '<span class="choice-index">' + ['Ⅰ','Ⅱ','Ⅲ','Ⅳ'][i] + '</span>';
        btn.onclick = (function(j){return function(){makeChoice(j);};})(i);
        choicesEl.appendChild(btn);
      }
    }
    document.getElementById('choices-wrap').style.display = '';
  } else {
    document.getElementById('choices-wrap').style.display = 'none';
  }

  document.getElementById('result-wrap').style.display = 'none';
  document.getElementById('continue-wrap').style.display = 'none';
}

function formatChoiceEffects(effects) {
  if (!effects || Object.keys(effects).length === 0) return '';
  return Object.entries(effects).slice(0,4).map(function(e){
    var l=statLabel(e[0]),v=e[1];
    var r=Array.isArray(v)?(v[0]>=0?'+':'')+v[0]+'~'+(v[1]>=0?'+':'')+v[1]:(v>=0?'+':'')+v;
    return l+' '+r;
  }).join(' · ');
}

function checkSceneCondition(cond) {
  if (!cond) return true;
  if (cond.destinyNode) {
    var s = getDestinyNodeStatus(cond.destinyNode);
    if (cond.status === 'rewritten') return s.indexOf('rewritten') === 0;
    if (cond.status === 'passed') return s === 'passed';
    return s === cond.status;
  }
  if (cond.stat) for (var k in cond.stat) { if (GameState.stats[k] < cond.stat[k]) return false; }
  if (cond.funds && GameState.funds < cond.funds) return false;
  if (cond.connections && GameState.connections < cond.connections) return false;
  if (cond.fans && GameState.fans < cond.fans) return false;
  if (cond.flag) return !!GameState.flags[cond.flag];
  if (cond.notFlag) return !GameState.flags[cond.notFlag];
  return true;
}

// 检查单个选项的条件，返回 {met, reasons}
function checkChoiceCondition(cond) {
  if (!cond) return {met:true,reasons:[]};
  var reasons=[], met=true;
  if (cond.stat) for (var k in cond.stat) { if (GameState.stats[k] < cond.stat[k]) { met=false; reasons.push(statLabel(k)+'>='+cond.stat[k]); } }
  if (cond.funds && GameState.funds < cond.funds) { met=false; reasons.push('资金>='+cond.funds); }
  if (cond.connections && GameState.connections < cond.connections) { met=false; reasons.push('人脉>='+cond.connections); }
  if (cond.fans && GameState.fans < cond.fans) { met=false; reasons.push('粉丝>='+cond.fans); }
  return {met:met,reasons:reasons};
}

// ==== 选择处理 ====
function makeChoice(index) {
  var scene = _currentScene; if(!scene) return;
  var choice = scene.choices[index]; if(!choice) return;

  // 二周目
  if (choice.isSpecial && choice.specialAction === 'new_game_plus') {
    finishScene(scene);
    document.getElementById('choices-wrap').style.display = 'none';
    document.getElementById('result-wrap').style.display = '';
    document.getElementById('result-text').textContent = choice.resultText;
    document.getElementById('result-tags').innerHTML = '';
    setTimeout(function(){restartWithNGPlus();},3000);
    return;
  }
  // 命运改写
  if (choice.isSpecial && choice.specialAction === 'destiny_rank') {
    var node = null;
    for (var i=0;i<Timeline.destinyNodes.length;i++){if(Timeline.destinyNodes[i].id==='dengland_final'){node=Timeline.destinyNodes[i];break;}}
    if(node){var r=triggerDestinyNode(node);if(r){finishScene(scene);showDestinyModal(r);return;}}
  }

  var changes = {};
  if (choice.effects) changes = applyEffects(choice.effects);
  GameState.flags['scene_done_'+scene.id] = true;
  GameState.flags['scene_index'] = _currentSceneIndex + 1;

  document.getElementById('choices-wrap').style.display = 'none';
  document.getElementById('result-wrap').style.display = '';
  document.getElementById('result-text').textContent = choice.resultText || '';
  document.getElementById('result-tags').innerHTML = Object.entries(changes).map(function(e){
    var l=statLabel(e[0]),v=e[1],s=v>=0?'+':'',cls=(e[0]==='stress'||e[0]==='stamina'&&v<0)?'neg':'';
    return '<span class="result-tag'+(cls?' '+cls:'')+'">'+l+' '+s+v+'</span>';
  }).join('');

  if (scene.isDestinyNode && scene.destinyNodeId) {
    var node = null;
    for (var i=0;i<Timeline.destinyNodes.length;i++){if(Timeline.destinyNodes[i].id===scene.destinyNodeId){node=Timeline.destinyNodes[i];break;}}
    if(node){var dr=triggerDestinyNode(node);if(dr){document.getElementById('continue-wrap').style.display='none';setTimeout(function(){showDestinyModal(dr);},600);return;}}
  }
  document.getElementById('continue-wrap').style.display = '';
}

function finishScene(scene) {
  GameState.flags['scene_done_'+scene.id] = true;
  GameState.flags['scene_index'] = _currentSceneIndex + 1;
}

// ==== 继续按钮 ====
function proceedToNext() {
  advanceWeekWithCheck();
  renderTopBar();
  renderSidebar();
  renderRightPanel();

  document.getElementById('result-wrap').style.display = 'none';
  document.getElementById('continue-wrap').style.display = 'none';
  document.getElementById('mini-event-wrap').style.display = 'none';

  // 30% 概率触发短事件
  if (Math.random() < 0.3 && !_currentScene.isEpilogue && !_currentScene.isPrologue) {
    var mev = getMiniEvent();
    if (mev) { showMiniEvent(mev); return; }
  }
  // 关键场景后显示粉丝反馈
  if (_currentScene.id === 'butterfly_2023' || _currentScene.id === 'land_2022' || _currentScene.id === 'dengland_final' || _currentScene.id === 'bloom_2024') {
    var fb = getFanFeedback(_currentScene.id);
    if (fb && !GameState.flags['fb_done_'+_currentScene.id]) {
      GameState.flags['fb_done_'+_currentScene.id] = true;
      showFanFeedback(fb); return;
    }
  }

  loadNextScene();
}

// ==== 短事件池 ====
var _miniEventUsed = {};
function getMiniEvent() {
  var pool = [
    { text:'品牌方的邮件静静躺在收件箱里——一家运动品牌想邀请苏新皓做线下体验官。酬劳不高，但这是他的第一个独立商务。', choices:[
      {text:'马上接下——任何曝光都是机会', effects:{funds:[8000,15000],fans:[500,1500],connections:[1,2]}, result:'合作很顺利。苏新皓在现场即兴跳了一段，品牌方的人眼睛发亮。临走时说了一句："下次有大的再找你。"'},
      {text:'婉拒——品牌调性和他目前的定位不太匹配', effects:{reputation:[1,3],connections:[-1,1]}, result:'你礼貌地回绝了。同行有人说你太挑——但你知道，宁缺毋滥。苏新皓的第一个品牌合作，要配得上他的未来。'}
    ]},
    { text:'练习室深夜。苏新皓已经连续加练第四天了。你在监控里看到他对着镜子重复同一个八拍，汗把T恤浸透了。', choices:[
      {text:'走进去——"够了，回去休息"', effects:{stamina:[8,15],stress:[-5,-10]}, result:'苏新皓抬起头，眼睛里有疲惫也有感激。"最后一遍。"他说。你站在门口等到他跳完。回去的路上，他在车上睡着了。'},
      {text:'不去打扰——他比任何人都清楚自己的极限', effects:{dance:[3,6],stamina:[-5,-10],stressResistance:[2,4]}, result:'你没有进去。第二天早上你发现他在练习室的地板上睡了一夜。你叹了口气，在他身上盖了一条毯子。这个孩子——你有时候不知道该拿他怎么办。'}
    ]},
    { text:'微博上一条关于苏新皓的帖子被营销号转了——标题写着"TF三代练习生疑似内部不和"。评论区已经开始发酵了。', choices:[
      {text:'立刻联系公司宣传部门发声明——快刀斩乱麻', effects:{reputation:[2,5],connections:[-1,-2],stress:[-2,-5]}, result:'声明发出后一小时，舆论风向稳住了。速度就是一切。你松了一口气——但也意识到，以后这种事只会越来越多。'},
      {text:'冷处理——这种事越描越黑，不回应是最好的回应', effects:{stressResistance:[2,4],stress:[3,6]}, result:'你没有回应。帖子在热搜上挂了一天，然后被新的热点淹没了。苏新皓从头到尾不知道这件事——你替他过滤掉了。'}
    ]},
    { text:'一位圈内前辈的经纪人约你喝咖啡。"你带的那个孩子——叫什么来着？苏新皓？我老板上次看了他的舞台，说想认识一下。"', choices:[
      {text:'抓住机会——安排一次见面，哪怕是五分钟', effects:{connections:[3,6],reputation:[3,8],varietySense:[2,4]}, result:'见面安排在一周后。苏新皓有点紧张——这是他第一次以"艺人"的身份被前辈约见。回来的路上他一直在说"前辈人好好"。你笑了笑。孩子，这就是人脉。'},
      {text:'礼貌感谢但不推进——现在根基还不稳，攀高枝容易被看轻', effects:{stressResistance:[2,4],reputation:[1,2]}, result:'你没有安排见面。不是不想要机会——是你想等苏新皓再强一点，再见前辈。那时候的见面，不是"求机会"，是"合作"。'}
    ]},
    { text:'学校的期末考试成绩出来了。苏新皓的排名比上次下滑了——但他已经好几个月没睡够六小时了。', choices:[
      {text:'跟公司协调——减少下周的训练量，先补学业', effects:{academics:[5,10],stamina:[5,10],stress:[-3,-8],dance:[-2,0]}, result:'公司勉强同意了。苏新皓用了一周把落下的课补了回来。"谢谢。"他说。你知道这两个字不是客套——是真的。'},
      {text:'学业可以放一放——艺人这条路才是他的未来', effects:{dance:[5,10],stagePresence:[3,6],academics:[-3,-5],stress:[2,5]}, result:'你做了一个冷酷的决定。苏新皓没有抱怨——他早就习惯了把舞台放在第一位。但你看着他疲惫的眼睛，偶尔会想：这条路是不是走得太快了。'}
    ]},
    { text:'B站上一个路人发的苏新皓舞蹈合集突然火了——播放量一晚上涨了30万。弹幕全是"这谁啊好强""被封面骗进来的没想到这么厉害"。', choices:[
      {text:'趁热打铁——让运营团队跟进，推一把热搜', effects:{fans:[3000,8000],reputation:[5,12],connections:[1,2]}, result:'你连夜联系了运营团队。第二天——视频播放破百万。评论区最高赞：\n\n"他跳舞的时候像被什么东西附身了。"\n\n那是你不知道的东西——叫天赋。'},
      {text:'顺其自然——口碑比热搜更有价值', effects:{fans:[1000,3000],reputation:[3,6],stressResistance:[2,4]}, result:'你没有额外操作。但视频还是继续涨——真实的传播有自己的生命力。苏新皓后来知道了这件事，只是笑了笑："我还有很多要学的。"'}
    ]},
  ];
  var avail = pool.filter(function(_,i){return !_miniEventUsed[i];});
  if (avail.length === 0) { _miniEventUsed = {}; avail = pool; }
  var idx = Math.floor(Math.random() * avail.length);
  var orig = pool.indexOf(avail[idx]);
  _miniEventUsed[orig] = true;
  return avail[idx];
}

function showMiniEvent(ev) {
  document.getElementById('mini-event-wrap').style.display = '';
  document.getElementById('mini-event-text').textContent = ev.text;
  var ec = document.getElementById('mini-event-choices'); ec.innerHTML = '';
  for (var i = 0; i < ev.choices.length; i++) {
    var ch = ev.choices[i];
    var btn = document.createElement('button'); btn.className = 'choice-btn';
    btn.innerHTML = '<span class="choice-text">'+ch.text+'</span><span class="choice-index">'+['Ⅰ','Ⅱ'][i]+'</span>';
    btn.onclick = (function(j){return function(){
      var changes = {}; if (ev.choices[j].effects) changes = applyEffects(ev.choices[j].effects);
      document.getElementById('mini-event-text').innerHTML = '<i>'+ev.choices[j].result+'</i>';
      ec.innerHTML = '';
      var tags = '<div class="result-tags">'+Object.entries(changes).map(function(e){var l=statLabel(e[0]),v=e[1],s=v>=0?'+':'';return '<span class="result-tag">'+l+' '+s+v+'</span>';}).join('')+'</div>';
      ec.innerHTML = tags;
      setTimeout(function(){ document.getElementById('mini-event-wrap').style.display='none'; loadNextScene(); }, 2500);
    }; })(i);
    ec.appendChild(btn);
  }
}

// ==== 粉丝反馈 ====
function getFanFeedback(sceneId) {
  var pool = {
    'land_2022': { text:'【粉丝来信】\n\n"苏新皓你好，我是一个从秋日幻想曲就开始关注你的老粉。昨天看到盛夏光年破亿热搜的时候，我在工位上哭了。我同事问我怎么了，我说——我喜欢了四年的小孩，终于被看到了。你值得所有掌声。你值得。"\n\n—— 一个从2018年就在的老粉', style:'warm' },
    'butterfly_2023': { text:'【微博超话热帖】\n\n"蝴蝶效应三天看下来，最大的感受：苏新皓在线下就是另一个人。屏幕会削弱他的气场，但现场——他的每一个动作都在告诉你：我在发光，你看到了吗？没看到的话我跳近一点。"\n\n转发 1.2万 | 点赞 3.8万', style:'hot' },
    'bloom_2024': { text:'【B站评论区精选】\n\n"路人，首页推了LALALALA的直拍。实话说——点进去之前我不知道苏新皓是谁。但现在我知道了。他跳舞的时候有一种逼人的专注力，像整个世界都被关在练习室外面了。关注了。"\n\n👍 2.3万', style:'trend' },
    'dengland_final': { text:'【豆瓣长评节选】\n\n"六年前在秋日幻想曲摘话筒自我介绍的11岁男孩，六年后在吉隆坡说了同一句话。时间改变了太多东西——他的身高、他的轮廓、他在舞台上的眼神。但有些东西没有变。他还是那个说"努力是会被看到的"的小孩。\n\n今天，他不用再说了。因为我们都看到了。"\n\n—— 来自《登陆日》专组', style:'deep' },
  };
  return pool[sceneId] || null;
}

function showFanFeedback(fb) {
  document.getElementById('story-date').textContent = '';
  document.getElementById('story-tag').textContent = '💌 粉丝来信';
  document.getElementById('story-title').textContent = '';
  document.getElementById('story-text').textContent = fb.text;
  document.getElementById('choices-wrap').style.display = 'none';
  document.getElementById('result-wrap').style.display = 'none';
  document.getElementById('scene-photo-wrap').style.display = 'none';
  document.getElementById('mini-event-wrap').style.display = 'none';
  document.getElementById('continue-wrap').style.display = '';
}

// ==== 命运弹窗 ====
function showDestinyModal(choice) {
  var node = choice.node, m = document.getElementById('destiny-modal'); if(!m) return;
  document.getElementById('dm-title').textContent = node.title;
  document.getElementById('dm-date').textContent = node.date;
  document.getElementById('dm-reality').textContent = node.reality;
  document.getElementById('dm-rewrite').textContent = node.rewrite;
  document.getElementById('dm-cost-line').innerHTML = '当前命运点：<strong id="dm-balance">'+GameState.destinyPoints+'</strong>';

  var actions = document.getElementById('dm-actions'); actions.innerHTML = '';

  if (node.effect_rewrite_targets) {
    var ranks = node.effect_rewrite_targets;
    var keys = ['rank1','rank2','rank3'];
    for (var r=0;r<keys.length;r++) {
      var rk=keys[r],t=ranks[rk]; if(!t) continue;
      var canDo=GameState.destinyPoints>=t.cost;
      var btn=document.createElement('button');
      btn.className='btn-rewrite';
      btn.disabled=!canDo;
      btn.innerHTML='<span>'+t.label+' — '+t.cost+' 命运点</span>'+(canDo?'<span>→</span>':'<span style="color:#c07070">不足</span>');
      btn.onclick=(function(rk,t){return function(){applyRewrite(node,rk);m.style.display='none';document.getElementById('continue-wrap').style.display='';};})(rk,t);
      actions.appendChild(btn);
    }
  } else {
    var cost=node.cost||0,canDo=choice.canAfford;
    var btn=document.createElement('button');
    btn.className='btn-rewrite';btn.disabled=!canDo;
    btn.innerHTML='<span>✨ 改写命运 — '+cost+' 命运点</span>'+(canDo?'<span>→</span>':'<span style="color:#c07070">不足</span>');
    btn.onclick=function(){applyRewrite(node);m.style.display='none';document.getElementById('continue-wrap').style.display='';};
    actions.appendChild(btn);
  }
  var pass=document.createElement('button');
  pass.className='btn-pass';pass.textContent='顺其自然';
  pass.onclick=function(){applyReality(node);m.style.display='none';document.getElementById('continue-wrap').style.display='';};
  actions.appendChild(pass);
  m.style.display='flex';
}

// ==== 结局弹窗 ====
function showEndingModal(endingId) {
  var e=Timeline.endings.find(function(x){return x.id===endingId;});if(!e)return;
  document.getElementById('em-name').textContent=e.name;
  document.getElementById('em-desc').textContent=e.desc;
  document.getElementById('em-restart').onclick=restartWithNGPlus;
  document.getElementById('ending-modal').style.display='flex';
}

function checkEndings() {
  var s=GameState.stats;
  if (GameState.year>2027||(GameState.year===2027&&GameState.month>12)) {
    var eid='reality';
    if(s.dance>=500&&s.vocal>=400&&s.stagePresence>=400&&s.creativity>=300)eid='ace';
    if(s.creativity>=500&&GameState.flags['creator_route'])eid='creator';
    if(s.varietySense>=500&&GameState.flags['variety_route'])eid='variety';
    if(GameState.destinyNodes['dengland_final']&&GameState.destinyNodes['dengland_final'].indexOf('rewritten:rank1')===0){if(s.dance>=600&&s.vocal>=500)eid='legend';}
    if(s.stamina<=10&&GameState.reputation<=-50)eid='fallen';
    if(s.stressResistance>=80&&s.stagePresence>=300)eid='healer';
    if(GameState.unlockedEndings.indexOf(eid)===-1)GameState.unlockedEndings.push(eid);
    showEndingModal(eid);
  }
}

// ==== 成就 ====
function checkAchievements() {
  var cym=formatDateShort(),s=GameState.stats;
  var checks={
    'first_solo_stage':cym>='2018-11','hotsearch_100m':cym>='2022-08'&&s.vocal>=100,
    'offline_return_king':cym>='2023-04'&&s.stagePresence>=120,'phoenix_vocal':cym>='2023-07'&&s.vocal>=150,
    'dengland_first_golden':cym>='2024-06'&&s.dance>=250,'dengland_c_center':cym>='2024-06'&&s.dance>=280,
    'debut_confirmed':cym>='2024-08'
  };
  for(var id in checks){var key='ach_'+id;if(checks[id]&&!GameState.flags[key]){GameState.flags[key]=true;GameState.destinyPoints+=2;}}
}

// ==== 命运之书 ====
function showDestinyBook() {
  var p=getDestinyProgress();
  document.getElementById('bm-progress').textContent='命运改写进度: '+p.rewritten+'/'+p.total;
  document.getElementById('bm-nodes').innerHTML=Timeline.destinyNodes.map(function(n){
    var s=getDestinyNodeStatus(n.id),ic,cls;
    if(s.indexOf('rewritten')===0){ic='✨ 已改写';cls='rewritten';}
    else if(s==='passed'){ic='📜 已度过';cls='passed';}
    else{ic='🔮 等待中';cls='pending';}
    return '<div class="book-node '+cls+'"><div class="book-node-date">'+n.date+'</div><div class="book-node-title">'+n.title+'</div><div class="book-node-status">'+ic+'</div></div>';
  }).join('');
  document.getElementById('bm-achs').innerHTML=(Timeline.achievements||[]).map(function(a){
    var u=GameState.flags['ach_'+a.id];
    return '<div class="book-ach '+(u?'unlocked':'locked')+'"><span>'+(u?'🏅':'○')+'</span><span class="book-ach-name">'+(u?a.name:'???')+'</span><span class="book-ach-desc">'+(u?a.desc:'???')+'</span></div>';
  }).join('');
  document.getElementById('bm-endings').innerHTML=Timeline.endings.map(function(e){
    var u=GameState.unlockedEndings.indexOf(e.id)!==-1;
    return '<div class="book-ach '+(u?'unlocked':'locked')+'"><span>'+(u?'🏆':'○')+'</span><span class="book-ach-name">'+(u?e.name:'???')+'</span><span class="book-ach-desc">'+(u?e.desc:'???')+'</span></div>';
  }).join('');
  document.getElementById('book-modal').style.display='flex';
}

// ==== Toast ====
function showToast(msg) {
  var t=document.getElementById('toast');if(!t)return;
  t.textContent=msg;t.className='show';setTimeout(function(){t.className='';},2000);
}

// ==== 开场动画（已禁用） ====
// ==== 开场动画（文字在HTML里，JS只做粒子背景） ====
function showIntro() {
  var screen=document.getElementById('intro-screen');
  var app=document.getElementById('app');
  if(!screen){if(app)app.style.display='';return;}

  // Canvas粒子背景
  try {
    var c=document.getElementById('intro-canvas');
    if(c){c.width=c.offsetWidth||window.innerWidth;c.height=c.offsetHeight||window.innerHeight;
    var ctx=c.getContext('2d'),w=c.width,h=c.height;
    var pts=[];for(var i=0;i<50;i++){pts.push({x:Math.random()*w,y:Math.random()*h,r:Math.random()*1.5+0.5,o:Math.random()*0.4+0.1,s:Math.random()*0.3+0.1});}
    (function anim(){ctx.clearRect(0,0,w,h);for(var i=0;i<pts.length;i++){var p=pts[i];ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);ctx.fillStyle='rgba(200,180,150,'+p.o+')';ctx.fill();p.y-=p.s;if(p.y<0){p.y=h;p.x=Math.random()*w;}}requestAnimationFrame(anim);})();}
  } catch(e) {}

  if(app)app.style.display='none';
  screen.style.display='flex';
}

// ==== BGM 播放 ====
var _bgmAudio = null;
function initBGM() {
  try {
    _bgmAudio = new Audio('玻璃.mp3');
    _bgmAudio.loop = true;
    _bgmAudio.volume = 0.35;
    document.getElementById('bgm-track-name').textContent = '玻璃';
    document.getElementById('bgm-wave').classList.remove('stopped');

    document.getElementById('bgm-play').onclick = function(){
      if(_bgmAudio.paused){_bgmAudio.play();document.getElementById('bgm-wave').classList.remove('stopped');}
      else{_bgmAudio.pause();document.getElementById('bgm-wave').classList.add('stopped');}
    };
    document.getElementById('bgm-vol').oninput = function(){if(_bgmAudio)_bgmAudio.volume=this.value;};
    // 首次需要用户交互才能播放，startBtn点击时触发
    _bgmAudio.play().catch(function(){});
  } catch(e) {}
}

// ==== 时间推进 ====
function advanceWeekWithCheck() {
  advanceWeek();
  GameState.weekInMonth++;
  if (GameState.weekInMonth>4) { GameState.weekInMonth=1; }
  var tm=GameState.flags['training_months']||0;GameState.flags['training_months']=++tm;
  if(tm%6===0){GameState.destinyPoints+=2;}
  checkAchievements();
  checkEndings();
}

// ==== 按钮绑定 ====
function bindButtons() {
  document.getElementById('btn-continue').onclick = proceedToNext;
  document.getElementById('btn-save').onclick = saveGame;
  document.getElementById('btn-load').onclick = loadGame;
  document.getElementById('btn-book').onclick = showDestinyBook;
  var closes = document.querySelectorAll('.modal-close');
  for(var i=0;i<closes.length;i++){closes[i].onclick=function(){this.closest('.modal-overlay').style.display='none';};}
}

// ==== 存档 ====
function saveGame() {
  var d={version:3,timestamp:Date.now(),state:{year:GameState.year,month:GameState.month,week:GameState.week,phase:GameState.phase,stats:Object.assign({},GameState.stats),funds:GameState.funds,fans:GameState.fans,reputation:GameState.reputation,destinyPoints:GameState.destinyPoints,destinyNodes:Object.assign({},GameState.destinyNodes),unlockedEndings:GameState.unlockedEndings.slice(),flags:Object.assign({},GameState.flags),weekInMonth:GameState.weekInMonth}};
  localStorage.setItem('sxh_manager_save',JSON.stringify(d));showToast('已保存');
}

function loadGame() {
  var r=localStorage.getItem('sxh_manager_save');if(!r){showToast('没有存档');return;}
  try{var d=JSON.parse(r),s=d.state;GameState.year=s.year;GameState.month=s.month;GameState.week=s.week;GameState.phase=s.phase;GameState.stats=Object.assign({},s.stats);GameState.funds=s.funds;GameState.fans=s.fans;GameState.reputation=s.reputation;GameState.destinyPoints=s.destinyPoints;GameState.destinyNodes=Object.assign({},s.destinyNodes);GameState.unlockedEndings=s.unlockedEndings.slice();GameState.flags=Object.assign({},s.flags||{});GameState.weekInMonth=s.weekInMonth||1;render();showToast('已读取');}catch(e){showToast('存档损坏');}
}

function statLabel(k) {
  var m={dance:'舞蹈',vocal:'唱功',creativity:'创作',instruments:'乐器',stagePresence:'台风',varietySense:'综艺感',stamina:'体力',stress:'压力',stressResistance:'抗压',academics:'学业',fans:'粉丝',funds:'资金',reputation:'口碑',destinyPoints:'命运点'};
  return m[k]||k;
}
