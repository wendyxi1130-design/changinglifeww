var isNGPlus = false;

function init() {
  // 清除不兼容存档
  try {
    var raw = localStorage.getItem('sxh_manager_save');
    if (raw) {
      var d = JSON.parse(raw);
      if (!d.version || d.version < 3) {
        localStorage.removeItem('sxh_manager_save');
      }
    }
  } catch(e) { localStorage.removeItem('sxh_manager_save'); }

  var hasSave = !!localStorage.getItem('sxh_manager_save');

  isNGPlus = !!localStorage.getItem('sxh_manager_ngplus');
  if (isNGPlus) { localStorage.removeItem('sxh_manager_ngplus'); }

  GameState.phase = getCurrentPhase();

  if (!hasSave) {
    if (isNGPlus) { GameState.destinyPoints += 30; }
  }

  try { render(); } catch(e) { console.error(e); }
  try { bindButtons(); } catch(e) { console.error(e); }

  // 跳过开场动画，直接进入游戏（调试）
  document.getElementById('intro-screen').style.display = 'none';
  document.getElementById('app').style.display = '';
  console.log('Game init done, app visible, StoryScenes length:', typeof StoryScenes !== 'undefined' ? StoryScenes.length : 'undefined');
}

function restartWithNGPlus() {
  localStorage.setItem('sxh_manager_ngplus', '1');
  resetGameState();
  localStorage.removeItem('sxh_manager_save');
  location.reload();
}

document.addEventListener('DOMContentLoaded', init);
