// 随机事件池
const RandomEvents = {

  // 正面事件
  positive: [
    {
      id: 'street_photo',
      title: '被粉丝偶遇街拍',
      text: '有粉丝在火锅店偶遇你，偷拍的照片发到超话后上了热门。照片里你正认真地涮毛肚，网友辣评："帅哥吃饭也这么好看合理吗？"',
      effects: { fans: [300, 800], reputation: [3, 8] },
    },
    {
      id: 'viral_clip',
      title: '练习室视频意外走红',
      text: '公司发的一段练习室花絮被大V转发，评论区全是"这是哪个练习生？跳舞好强！"路转粉效应开始了。',
      effects: { fans: [500, 2000], reputation: [5, 12] },
    },
    {
      id: 'senior_praise',
      title: '前辈公开夸奖',
      text: '一位业内前辈在采访中被问及看好的新人，提到了你的名字，说"眼神里有东西"。',
      effects: { reputation: [8, 18], fans: [200, 600] },
      condition: { stagePresence: 40 },
    },
    {
      id: 'brand_interest',
      title: '品牌方主动接洽',
      text: '一个小众潮牌的主理人看到了你的日常穿搭，想请你做品牌体验官。虽然酬劳不多，但这是第一个商业合作。',
      effects: { funds: [8000, 15000], reputation: [5, 10], fans: [100, 400] },
      condition: { fans: 5000 },
    },
    {
      id: 'talent_discovery',
      title: '意外的才能被发现',
      text: '你在休息室随手变的魔术被工作人员录下来发到网上，网友发现原来你还有这一手。评论区："还有什么是苏新皓不会的？"',
      effects: { fans: [400, 1000], varietySense: [3, 8], reputation: [3, 6] },
    },
  ],

  // 负面事件
  negative: [
    {
      id: 'injury_scare',
      title: '训练中受伤',
      text: '练舞时脚踝轻微扭伤，医生说需要休息三天。但三天不练，感觉会被别人甩开。',
      effects: { stamina: [-15, -25], dance: [-2, -5], stress: [5, 12] },
    },
    {
      id: 'online_hate',
      title: '遭遇黑粉攻击',
      text: '微博上突然出现几条恶意评论，说你"只会跳舞不会唱歌"。虽然理性告诉自己不要在意，但睡前还是翻来覆去想了很久。',
      effects: { stress: [10, 20], stressResistance: [-1, 3] },
    },
    {
      id: 'exam_pressure',
      title: '期末考试与排练撞车',
      text: '学校期末考试正好和公司排练撞期，两头都没法放弃，只能白天考试晚上排练，累到在地铁上睡着。',
      effects: { stress: [8, 15], stamina: [-10, -20], academics: [-3, -8] },
      condition: { academics: 30 },
    },
    {
      id: 'rival_comparison',
      title: '同期练习生被夸，自己被忽略',
      text: '公司内部评价会上，另一位练习生被重点表扬，而你只得到一句"继续保持"。明明这一周练得比谁都拼命。',
      effects: { stress: [8, 15], stressResistance: [-1, 5] },
    },
    {
      id: 'leak_photo',
      title: '私人照片被泄露',
      text: '一张你素颜在便利店买东西的照片被传到网上，评论区有人说你"看起来好憔悴"。公司让你最近出门注意形象。',
      effects: { stress: [5, 10], reputation: [-3, -8], fans: [-100, 100] },
      condition: { stress: 50 },
    },
  ],

  // 中性/趣味事件
  neutral: [
    {
      id: 'pet_encounter',
      title: '在公司楼下遇见一只流浪猫',
      text: '你蹲下来逗了逗它，它居然蹭了你的手。旁边的工作人员说这只猫平时谁都不理的。',
      effects: { stress: [-3, -10] },
    },
    {
      id: 'food_crush',
      title: '发现了公司附近最好吃的小面',
      text: '同组的哥哥带你去的，老板听说你是练习生还多加了一个煎蛋。你说这是本月最幸福的时刻。',
      effects: { stress: [-3, -8], stamina: [3, 8] },
    },
    {
      id: 'birthday_mystery',
      title: '练习室里出现了一份神秘礼物',
      text: '不知道是谁在你练习室的柜子里放了一盒巧克力和一张手写卡片，上面用歪歪扭扭的字写着"加油"。你觉得可能是某个害羞的同期。',
      effects: { stress: [-5, -10] },
    },
    {
      id: 'dream_weird',
      title: '做了一个奇怪的梦',
      text: '梦见自己站在巨大的舞台上，台下是一片红色的灯海。醒来后记不清细节，但那种心跳加速的感觉还在。',
      effects: { stress: [-2, 2], creativity: [1, 5] },
    },
    {
      id: 'rain_rehearsal',
      title: '下雨天的特别排练',
      text: '暴雨导致公司停电，发电机只够给练习室供电。大家在昏黄的灯光下即兴jam了一段，感觉比正式排练还有默契。',
      effects: { creativity: [2, 6], stress: [-3, -8], stagePresence: [1, 3] },
    },
  ],
};

// 返回随机事件的工具函数
function getRandomEvent(category = null) {
  let pool;
  if (category && RandomEvents[category]) {
    pool = RandomEvents[category];
  } else {
    // 加权随机：60% 正面/中性，40% 负面
    const roll = Math.random();
    if (roll < 0.35) {
      pool = RandomEvents.positive;
    } else if (roll < 0.60) {
      pool = RandomEvents.neutral;
    } else {
      pool = RandomEvents.negative;
    }
  }

  // 按条件筛选
  const eligible = pool.filter(ev => {
    if (!ev.condition) return true;
    for (const [stat, threshold] of Object.entries(ev.condition)) {
      if (GameState.stats[stat] < threshold) return false;
    }
    return true;
  });

  if (eligible.length === 0) eligible.push(...pool); // fallback

  return eligible[Math.floor(Math.random() * eligible.length)];
}
