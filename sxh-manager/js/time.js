// 时间推进系统

const WEEKDAYS = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];
const MONTHS = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'];

function formatDate() {
  return `${GameState.year}年${GameState.month}月 第${GameState.week}周`;
}

function formatDateShort() {
  return `${GameState.year}-${String(GameState.month).padStart(2, '0')}`;
}

function getMonthDays() {
  return 28; // 简化：每月4周 = 28天
}

// 推进一周
function advanceWeek() {
  GameState.week++;
  if (GameState.week > 4) {
    GameState.week = 1;
    GameState.month++;
    if (GameState.month > 12) {
      GameState.month = 1;
      GameState.year++;
    }
  }
  GameState.phase = getCurrentPhase();
}

// 获取当前年龄
function getAge() {
  return GameState.year - 2007;
}

// 获取当前阶段标签
function getPhaseLabel() {
  const info = Timeline.phases[GameState.phase];
  return info ? info.label : '未知';
}

// 获取日程日期范围描述
function getWeekDateRange() {
  const dayStart = (GameState.week - 1) * 7 + 1;
  const dayEnd = GameState.week * 7;
  return `${GameState.year}年${GameState.month}月 ${dayStart}日-${dayEnd}日`;
}
