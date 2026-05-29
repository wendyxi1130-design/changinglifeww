// 训练项目定义
const Trainings = [
  {
    id: 'dance_practice',
    name: '舞蹈训练',
    icon: '💃',
    desc: '参加公司舞蹈课，练习Breaking和编舞。',
    effects: { dance: [5, 10], stamina: [-8, -15], stress: [2, 5] },
    flavor: [
      '对着镜子重复同一个动作一百遍，直到肌肉记住。',
      '今天的Breaking地板动作把膝盖磕青了，但总算练成了。',
      '老师拍了拍你的肩说"有进步"，这句话够你开心一整天。',
    ],
  },
  {
    id: 'vocal_lesson',
    name: '声乐训练',
    icon: '🎤',
    desc: '跟声乐老师学气息控制和音准。',
    effects: { vocal: [5, 10], stamina: [-5, -12], stress: [1, 4] },
    flavor: [
      '练声练到嗓子发哑，但高音又稳了一点点。',
      '老师说你的音色辨识度很高，就是技巧还跟不上。',
      '录音室里反复录了十几遍副歌，每一遍都比上一遍好一点。',
    ],
  },
  {
    id: 'instrument_practice',
    name: '乐器练习',
    icon: '🎹',
    desc: '练钢琴、架子鼓或吉他。',
    effects: { instruments: [5, 10], creativity: [1, 3], stamina: [-5, -10], stress: [0, 2] },
    flavor: [
      '坐在琴房里弹了两个小时，时间过得好快。',
      '今天试着用吉他扒了一首喜欢的歌，和弦走向很有意思。',
      '打架子鼓的时候觉得整个人都自由了。',
    ],
  },
  {
    id: 'fitness',
    name: '体能训练',
    icon: '💪',
    desc: '跑步、力量训练、核心训练。',
    effects: { stamina: [5, 10], dance: [1, 3], stress: [3, 8] },
    flavor: [
      '跑完五公里腿都在抖，但感觉体力条确实变长了。',
      '健身房里的镜子映出一个努力的少年。',
      '教练说体能是偶像的基本盘，没有体力什么都白搭。',
    ],
  },
  {
    id: 'study',
    name: '文化课学习',
    icon: '📚',
    desc: '完成学校作业和课程。',
    effects: { academics: [5, 8], stamina: [-3, -8], stress: [1, 5] },
    flavor: [
      '练习和学业两边跑，累但值得。',
      '今天数学考得还不错，妈妈发来消息说"加油"。',
      '做完作业已经深夜了，明天还要早起练舞。',
    ],
  },
  {
    id: 'free_practice',
    name: '自由练习',
    icon: '✨',
    desc: '自己摸索，写歌、编舞、拍视频。',
    effects: { creativity: [3, 8], stagePresence: [1, 5], stamina: [-3, -8], stress: [-2, 2] },
    flavor: [
      '在练习室角落里录了一段即兴编舞，发到小号上。',
      '写了几句歌词，关于月亮和少年心事。',
      '对着手机镜头练习表情管理，第三次终于不尴尬了。',
    ],
  },
  {
    id: 'rest',
    name: '休息调整',
    icon: '😴',
    desc: '好好睡一觉，恢复体力和精神。',
    effects: { stamina: [15, 25], stress: [-10, -20] },
    flavor: [
      '难得睡到自然醒，阳光透过窗帘洒进来。',
      '今天没有训练，和室友一起点了外卖看电影。',
      '躺在床上放空，感觉到身体在慢慢恢复。',
    ],
  },
  {
    id: 'social_media',
    name: '营业互动',
    icon: '📱',
    desc: '发微博、拍短视频、和粉丝互动。',
    effects: { fans: [50, 200], varietySense: [1, 3], stress: [-5, 3] },
    flavor: [
      '拍了一条日常vlog，评论区好多暖心的话。',
      '粉丝说今天的练习室自拍是"颜值暴击"。',
      '翻牌了几个粉丝的评论，她们开心你也开心。',
    ],
  },
];
