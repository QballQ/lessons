// Shared content for the Year 8CI PE indoor cover lesson.
// Used by build_slides.js (pptx) and build_print.js (student and teacher PDFs).
// Chinese text status: draft, needs native-speaker check.

const TITLE = { en: 'Indoor PE: The Big Sports Quiz and Mindful Colouring', zh: '室内体育课：体育知识大挑战与静心涂色' };
const CLASS = '8CI';

const GOALS = [
  { en: 'I can recall rules and facts about sport and my body.', zh: '我能回忆运动规则以及关于身体的知识。' },
  { en: 'I can use slow breathing to calm my body and mind, like an athlete.', zh: '我能像运动员一样，用慢呼吸让身心平静下来。' },
];

const PLAN = [
  { min: '0 to 5', en: 'Settle, register, make teams', zh: '安静坐好，点名，分组' },
  { min: '5 to 25', en: 'The Big Sports Quiz: 4 rounds', zh: '体育知识大挑战：4轮' },
  { min: '25 to 27', en: 'Box breathing', zh: '方形呼吸' },
  { min: '27 to 37', en: 'Mindful colouring', zh: '静心涂色' },
  { min: '37 to 40', en: 'Exit ticket and tidy up', zh: '离场小测和整理' },
];

const RULES = [
  { en: 'Work in teams of 3 or 4.', zh: '3到4人一组。' },
  { en: 'Talk quietly, with your team only.', zh: '只和本组同学小声讨论。' },
  { en: 'Circle one letter for each question.', zh: '每道题圈出一个字母。' },
  { en: 'No phones.', zh: '不使用手机。' },
  { en: 'The calmest team gets 1 bonus point each round.', zh: '每轮最安静的小组加1分。' },
];

// a = correct letter. Each option: [en, zh] (zh may be '' for numbers).
const ROUNDS = [
  {
    en: 'Know the game', zh: '了解比赛', icon: 'basketball',
    qs: [
      { en: 'How many players from one basketball team are on the court at the same time?', zh: '一支篮球队同时有几名球员在场上？',
        opts: [['4', ''], ['5', ''], ['6', ''], ['11', '']], a: 'B', ans: '5 players', ansZh: '5名球员',
        fact: 'The other players are substitutes on the bench.', factZh: '其他球员是坐在替补席上的替补。' },
      { en: 'How long is a normal football (soccer) match, not counting added time?', zh: '一场正常的足球比赛（不算补时）有多长时间？',
        opts: [['60 minutes', '60分钟'], ['80 minutes', '80分钟'], ['90 minutes', '90分钟'], ['100 minutes', '100分钟']], a: 'C', ans: '90 minutes', ansZh: '90分钟',
        fact: 'Two halves of 45 minutes.', factZh: '上下半场各45分钟。' },
      { en: 'In badminton, how many points do you usually need to win a game?', zh: '羽毛球比赛中，通常要得多少分才能赢一局？',
        opts: [['10', ''], ['15', ''], ['18', ''], ['21', '']], a: 'D', ans: '21 points', ansZh: '21分',
        fact: 'You must also be 2 points ahead, up to a limit of 30.', factZh: '还必须领先2分，最多打到30分。' },
      { en: 'In volleyball, how many touches can a team use to send the ball back over the net?', zh: '排球比赛中，一个队最多可以触球几次把球打回对方场地？',
        opts: [['1', ''], ['2', ''], ['3', ''], ['4', '']], a: 'C', ans: '3 touches', ansZh: '3次',
        fact: 'For example: dig, set, spike. A block does not count.', factZh: '例如：垫球、传球、扣球。拦网不算。' },
      { en: 'In table tennis, how many points do you need to win a game?', zh: '乒乓球比赛中，要得多少分才能赢一局？',
        opts: [['11', ''], ['15', ''], ['21', ''], ['25', '']], a: 'A', ans: '11 points', ansZh: '11分',
        fact: 'You must be 2 points ahead. Before 2001 a game was 21 points.', factZh: '必须领先2分。2001年以前一局是21分。' },
      { en: 'In which sport do players score a "try"?', zh: '在哪项运动中，球员可以"达阵"（try）得分？',
        opts: [['basketball', '篮球'], ['tennis', '网球'], ['hockey', '曲棍球'], ['rugby', '橄榄球']], a: 'D', ans: 'rugby', ansZh: '橄榄球',
        fact: 'In rugby union a try is worth 5 points.', factZh: '在英式橄榄球联合会比赛中，一次达阵得5分。' },
    ],
  },
  {
    en: 'Your body in action', zh: '运动中的身体', icon: 'heart',
    qs: [
      { en: 'Which organ pumps blood around your body?', zh: '哪个器官把血液泵送到全身？',
        opts: [['heart', '心脏'], ['lungs', '肺'], ['stomach', '胃'], ['brain', '大脑']], a: 'A', ans: 'the heart', ansZh: '心脏',
        fact: 'Your heart is a muscle. It beats about 100,000 times a day.', factZh: '心脏是一块肌肉，每天跳动约10万次。' },
      { en: 'Which gas do your muscles need from the air to release energy?', zh: '肌肉需要空气中的哪种气体来释放能量？',
        opts: [['carbon dioxide', '二氧化碳'], ['oxygen', '氧气'], ['nitrogen', '氮气'], ['helium', '氦气']], a: 'B', ans: 'oxygen', ansZh: '氧气',
        fact: 'You breathe in oxygen and breathe out carbon dioxide.', factZh: '我们吸入氧气，呼出二氧化碳。' },
      { en: 'What joins a muscle to a bone?', zh: '什么把肌肉连接到骨骼上？',
        opts: [['ligament', '韧带'], ['cartilage', '软骨'], ['skin', '皮肤'], ['tendon', '肌腱']], a: 'D', ans: 'a tendon', ansZh: '肌腱',
        fact: 'Tendons join muscle to bone. Ligaments join bone to bone.', factZh: '肌腱连接肌肉和骨骼；韧带连接骨骼和骨骼。' },
      { en: 'Which is the largest muscle in your body?', zh: '人体最大的肌肉是哪一块？',
        opts: [['biceps (upper arm)', '肱二头肌（上臂）'], ['deltoid (shoulder)', '三角肌（肩膀）'], ['gluteus maximus (bottom)', '臀大肌（臀部）'], ['hamstrings (back of thigh)', '腘绳肌（大腿后侧）']], a: 'C', ans: 'gluteus maximus', ansZh: '臀大肌',
        fact: 'It helps you run, jump and climb stairs.', factZh: '它帮助你跑步、跳跃和爬楼梯。' },
      { en: 'Where are your quadriceps?', zh: '股四头肌在身体的哪个部位？',
        opts: [['back of the lower leg', '小腿后侧'], ['front of the thigh', '大腿前侧'], ['upper arm', '上臂'], ['chest', '胸部']], a: 'B', ans: 'front of the thigh', ansZh: '大腿前侧',
        fact: '"Quad" means four: there are four muscles in the group.', factZh: '"Quad"的意思是"四"：这组肌肉共有四块。' },
      { en: 'How many bones are in an adult human body?', zh: '成年人体内有多少块骨头？',
        opts: [['106', ''], ['156', ''], ['206', ''], ['306', '']], a: 'C', ans: '206 bones', ansZh: '206块',
        fact: 'Babies have about 300. Some join together as we grow.', factZh: '婴儿大约有300块，长大过程中有些会长在一起。' },
    ],
  },
  {
    en: 'Fit and healthy', zh: '健康与体能', icon: 'stopwatch',
    qs: [
      { en: 'What is the main reason for a warm-up?', zh: '热身的主要目的是什么？',
        opts: [['to make you tired', '让你变累'], ['to cool you down', '让身体降温'], ['to finish the lesson faster', '让课更快结束'], ['to get ready and avoid injury', '做好准备，避免受伤']], a: 'D', ans: 'to get your body ready and avoid injury', ansZh: '让身体做好准备，避免受伤',
        fact: 'A warm-up raises your heart rate and body temperature.', factZh: '热身能提高心率和体温。' },
      { en: 'What is the best drink to keep you hydrated in a PE lesson?', zh: '体育课上，喝什么最能帮你补充水分？',
        opts: [['water', '水'], ['cola', '可乐'], ['energy drink', '能量饮料'], ['coffee', '咖啡']], a: 'A', ans: 'water', ansZh: '水',
        fact: 'Drink small amounts before, during and after exercise.', factZh: '运动前、运动中和运动后都要少量多次喝水。' },
      { en: 'What happens to your heart rate when you exercise?', zh: '运动时你的心率会怎样变化？',
        opts: [['it goes down', '下降'], ['it goes up', '上升'], ['it stays the same', '保持不变'], ['it stops', '停止']], a: 'B', ans: 'it goes up', ansZh: '上升',
        fact: 'Your heart beats faster to send more oxygen to your muscles.', factZh: '心脏跳得更快，把更多氧气送到肌肉。' },
      { en: 'What does "flexibility" mean?', zh: '"柔韧性"（flexibility）是什么意思？',
        opts: [['how far your joints can move', '关节能活动的范围'], ['how strong you are', '你有多强壮'], ['how fast you can run', '你跑得有多快'], ['how long you can keep going', '你能坚持多久']], a: 'A', ans: 'how far your joints can move', ansZh: '关节能活动的范围',
        fact: 'Stretching after exercise helps you stay flexible.', factZh: '运动后拉伸有助于保持柔韧性。' },
      { en: 'The World Health Organization says young people should be active for how long each day?', zh: '世界卫生组织建议青少年每天运动多长时间？',
        opts: [['15 minutes', '15分钟'], ['30 minutes', '30分钟'], ['45 minutes', '45分钟'], ['60 minutes', '60分钟']], a: 'D', ans: '60 minutes', ansZh: '60分钟',
        fact: 'At least 60 minutes a day on average, for ages 5 to 17.', factZh: '5至17岁的青少年平均每天至少60分钟。' },
      { en: 'Which nutrient is the main source of quick energy for sport?', zh: '哪种营养素是运动时快速能量的主要来源？',
        opts: [['carbohydrates (rice, bread)', '碳水化合物（米饭、面包）'], ['vitamins', '维生素'], ['water', '水'], ['fibre', '膳食纤维']], a: 'A', ans: 'carbohydrates', ansZh: '碳水化合物',
        fact: 'Athletes often eat extra carbohydrates before a big race.', factZh: '运动员常在重要比赛前多吃碳水化合物。' },
    ],
  },
  {
    en: 'World of sport', zh: '体育世界', icon: 'medal',
    qs: [
      { en: 'Which city hosted the 2008 Summer Olympic Games?', zh: '哪座城市举办了2008年夏季奥运会？',
        opts: [['Tokyo', '东京'], ['London', '伦敦'], ['Beijing', '北京'], ['Sydney', '悉尼']], a: 'C', ans: 'Beijing', ansZh: '北京',
        fact: 'Beijing also hosted the 2022 Winter Olympics: the first city to host both.', factZh: '北京还举办了2022年冬奥会，成为第一座"双奥之城"。' },
      { en: 'How many rings are on the Olympic flag?', zh: '奥运会会旗上有几个环？',
        opts: [['4', ''], ['5', ''], ['6', ''], ['7', '']], a: 'B', ans: '5 rings', ansZh: '5个环',
        fact: 'The rings stand for the continents joined together by sport.', factZh: '五环代表各大洲通过体育团结在一起。' },
      { en: 'Where were the 2024 Summer Olympic Games held?', zh: '2024年夏季奥运会在哪里举行？',
        opts: [['Los Angeles', '洛杉矶'], ['Tokyo', '东京'], ['Rome', '罗马'], ['Paris', '巴黎']], a: 'D', ans: 'Paris', ansZh: '巴黎',
        fact: 'The next Summer Olympics are in Los Angeles in 2028.', factZh: '下一届夏季奥运会将于2028年在洛杉矶举行。' },
      { en: 'About how long is a marathon?', zh: '马拉松全程大约多长？',
        opts: [['10 km', '10公里'], ['21 km', '21公里'], ['42 km', '42公里'], ['100 km', '100公里']], a: 'C', ans: '42 km', ansZh: '42公里',
        fact: 'Exactly 42.195 km. About 21 km is a half marathon.', factZh: '准确距离是42.195公里；约21公里是半程马拉松。' },
      { en: 'In which sport does the word "love" mean a score of zero?', zh: '在哪项运动中，"love"表示零分？',
        opts: [['tennis', '网球'], ['football', '足球'], ['basketball', '篮球'], ['swimming', '游泳']], a: 'A', ans: 'tennis', ansZh: '网球',
        fact: 'Tennis scoring goes: love, 15, 30, 40, game.', factZh: '网球计分：0（love）、15、30、40、赢一局。' },
      { en: 'Which famous tennis tournament is played on grass in London?', zh: '哪项著名网球赛事在伦敦的草地球场上举行？',
        opts: [['US Open', '美国网球公开赛'], ['Wimbledon', '温布尔登网球锦标赛'], ['French Open', '法国网球公开赛'], ['Australian Open', '澳大利亚网球公开赛']], a: 'B', ans: 'Wimbledon', ansZh: '温布尔登网球锦标赛',
        fact: 'It is the oldest tennis tournament in the world, first played in 1877.', factZh: '它是世界上最古老的网球赛事，始于1877年。' },
    ],
  },
];

const TIEBREAK = {
  en: 'How many hurdles does a runner jump in a 110 metres hurdles race? Write a number. The closest team wins.',
  zh: '在110米栏比赛中，运动员要跨过多少个栏架？写一个数字，最接近的小组获胜。',
  ans: '10 hurdles', ansZh: '10个栏架',
};

// Bonus: sport scramble (letters checked by build script)
const SCRAMBLE = [
  ['LABLTOOF', 'FOOTBALL', '足球'],
  ['SINNET', 'TENNIS', '网球'],
  ['MIWSMNIG', 'SWIMMING', '游泳'],
  ['GNOBIX', 'BOXING', '拳击'],
  ['NOTNIMBAD', 'BADMINTON', '羽毛球'],
  ['GLINCCY', 'CYCLING', '自行车'],
  ['SCHITLEAT', 'ATHLETICS', '田径'],
  ['LELBLOVYLA', 'VOLLEYBALL', '排球'],
  ['SNICYTAGSM', 'GYMNASTICS', '体操'],
  ['KLEBASLABT', 'BASKETBALL', '篮球'],
];

// Bonus: word search words (grid made by build script)
const WORDS = [
  ['HEART', '心脏'], ['MUSCLE', '肌肉'], ['OXYGEN', '氧气'], ['TENDON', '肌腱'],
  ['STRETCH', '拉伸'], ['SPRINT', '冲刺'], ['RELAY', '接力'], ['BALANCE', '平衡'],
  ['AGILITY', '灵敏性'], ['STAMINA', '耐力'], ['TEAMWORK', '团队合作'], ['COOLDOWN', '放松整理'],
];

const BREATHING = {
  steps: [
    { en: 'Breathe in for 4', zh: '吸气，数4下' },
    { en: 'Hold for 4', zh: '屏住呼吸，数4下' },
    { en: 'Breathe out for 4', zh: '呼气，数4下' },
    { en: 'Hold for 4', zh: '屏住呼吸，数4下' },
  ],
  why: { en: 'Athletes use this before a penalty, a serve or a big race.', zh: '运动员在罚点球、发球或重要比赛前会用这个方法。' },
  repeat: { en: 'Repeat 4 times. Eyes closed or looking down.', zh: '重复4次。闭上眼睛或看着桌面。' },
};

const COLOURING_RULES = [
  { en: 'Choose one sheet.', zh: '选择一张涂色纸。' },
  { en: 'Colour slowly and carefully.', zh: '慢慢地、仔细地涂色。' },
  { en: 'Silent for the first 5 minutes.', zh: '前5分钟保持安静。' },
  { en: 'Notice your breathing.', zh: '留意你的呼吸。' },
  { en: 'Finished? Try the bonus sheet.', zh: '涂完了？试试附加题。' },
];

const EXIT = [
  { en: 'One new fact I learned today:', zh: '今天我学到的一个新知识：' },
  { en: 'One sport I would like to try, and why:', zh: '我想尝试的一项运动，以及原因：' },
];

module.exports = { TITLE, CLASS, GOALS, PLAN, RULES, ROUNDS, TIEBREAK, SCRAMBLE, WORDS, BREATHING, COLOURING_RULES, EXIT };
