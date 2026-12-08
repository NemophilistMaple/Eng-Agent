// 智探工程 · 结构化知识卡（学习中心展示 + 系统提示词共用同一份数据）
// 求助资源是提示词与页面共用的唯一数据源：agent.js 与 app.js 都从这里读，避免两处维护漂移。
window.RESOURCES = {
  national: [
    { name: '全国统一心理援助热线', nums: ['12356'], href: ['tel:12356'] },
    { name: '青少年服务台（共青团）', nums: ['12355'], href: ['tel:12355'] },
    { name: '中国心理危机与自杀干预中心救助热线', nums: ['800-810-1117', '(010) 62715275'], href: ['tel:8008101117', 'tel:01062715275'] },
  ],
  regional: [
    { name: '上海心理危机干预热线', nums: ['(021) 64383562'], href: ['tel:02164383562'] },
    { name: '南京生命求助热线', nums: ['(025) 86528082'], href: ['tel:02586528082'] },
    { name: '杭州心理研究与干预中心救助热线', nums: ['(0571) 85029595'], href: ['tel:057185029595'] },
    { name: '武汉市中心危机干预中心救助热线', nums: ['(027) 85844666', '51826188'], href: ['tel:02785844666', 'tel:02751826188'] },
    { name: '深圳心理危机干预热线', nums: ['(0755) 25629459'], href: ['tel:075525629459'] },
    { name: '广州市青少年心理健康热线', nums: ['(020) 83182110'], href: ['tel:02083182110'] },
    { name: '天津市心理危机干预热线', nums: ['(022) 96051199'], href: ['tel:02296051199'] },
    { name: '四川省心理危机干预中心热线', nums: ['(028) 87577510', '87528604'], href: ['tel:02887577510', 'tel:02887528604'] },
    { name: '湖南省《法制周报》心理危机干预中心热线', nums: ['(0731) 4839110'], href: ['tel:07314839110'] },
    { name: '重庆市心理危机干预中心热线', nums: ['(023) 66644499', '67070707'], href: ['tel:02366644499', 'tel:02367070707'] },
    { name: '青岛市心理危机干预中心自杀干预热线', nums: ['(0532) 85659516'], href: ['tel:053285659516'] },
    { name: '石家庄心理危机干预热线', nums: ['(0311) 6799116'], href: ['tel:03116799116'] },
  ],
};

// 出处口径：W01–W08 以「北师大_工程心理学_W1-04 / W05-08 课件」的实际页序为准；
//           W09–W10 无对应课件，依据 Wickens et al. (2021) 第 5 版 Ch.8 与课程 W1 总览表（课件 P59）核实。
// 注意：W1 课件 P59 的「16 周教材章节总览」是早期规划，主题与实际课件有出入，
//       本文件一律以实际课件主题为准，不照抄总览表。
// 每条 concept：t=术语，d=一句话定义，e=生活/UX 例子，s=可核对出处。

window.KNOWLEDGE_CARDS = [
  {
    week: 'W01',
    title: '课程导论与学科起源',
    subtitle: '从战场到公路，再到家门',
    concepts: [
      { t: '工程心理学', d: '研究人与技术系统之间交互规律的交叉学科，强调从人的能力与局限出发设计系统。', e: '不是训练飞行员更小心，而是把起落架杆做成轮胎形状，让手一摸就知道。', s: 'W1 课件 PDF P56、P11', shot: 'assets/src/w01/p56.png', pg: 'P56' },
      { t: 'B-17 着陆事故与 Fitts', d: 'Fitts & Jones (1947) 分析 460 起被归为「飞行员错误」的事件，把事故原因从人转向控制器设计。', e: '「人犯错」往往说明设计把人放到了容易犯错的位置。', s: 'W1 课件 PDF P9–P12', shot: 'assets/src/w01/p12.png', pg: 'P12' },
      { t: 'Chapanis 形状编码', d: '起落架杆顶端加小轮胎、襟翼杆做成楔形，仅凭触觉即可区分，控制器混淆几乎被消除。', e: '今天飞机、汽车上「摸得出区别」的操纵杆都源于此。', s: 'W1 课件 PDF P11', shot: 'assets/src/w01/p11.png', pg: 'P11' },
      { t: '驾驶分心（Strayer 线）', d: '手持与免提通话都使信号检测率下降约 50%、反应时变慢，干扰来自认知任务而非手部操作。', e: '免提并不安全：眼睛在路上，注意已经离开。', s: 'W1 课件 PDF P25–P27', shot: 'assets/src/w01/p26.png', pg: 'P26' },
      { t: '人类信息加工模型', d: '感觉输入 → 知觉加工 → 注意分配 → 记忆存储 → 决策判断 → 反应控制，是贯穿全课的主线。', e: '每一周推进其中一个环节，从经典理论走到 AI 时代的新应用。', s: 'W1 课件 PDF P58', shot: 'assets/src/w01/p58.png', pg: 'P58' },
      { t: '诺曼门与可供性', d: 'Don Norman 用「一看就知道怎么推」的门说明可供性、概念模型、映射与反馈。', e: '需要贴「推/拉」标签的门，就是设计没有把用法表达出来。', s: 'W1 课件 PDF P42–P45', shot: 'assets/src/w01/p42.png', pg: 'P42' },
    ],
    source: 'W1 课件 PDF P4–P58；Wickens et al. (2021), Ch.1',
    status: '已对照课件核实',
  },
  {
    week: 'W02',
    title: '研究方法',
    subtitle: '如何科学地研究「人」',
    concepts: [
      { t: '研究方法的本质', d: '把「不好用」的主观感受，转化为可测量、可重复、可验证的客观证据。', e: '「错误率高 37%、反应慢 1.2 秒」才是工程心理学的语言。', s: 'W2 课件 PDF P83', shot: 'assets/src/w02/p83.png', pg: 'P83' },
      { t: '四类研究方法', d: '现场事故分析、实验研究、仿真与模拟、人因评估（含可用性测试与启发式评估）。', e: '事故分析看真实场景，实验建立因果，仿真探索高风险情境。', s: 'W2 课件 PDF P84–P88', shot: 'assets/src/w02/p84.png', pg: 'P84' },
      { t: '实验三要素', d: '自变量（研究者操纵）、因变量（测量指标）、控制变量（需保持恒定）。', e: '比较圆形/方形按钮时，按钮形状是 IV，误操作次数是 DV。', s: 'W2 课件 PDF P86', shot: 'assets/src/w02/p86.png', pg: 'P86' },
      { t: '绩效测量', d: '把表现量化为速度类（RT、完成时间、学习曲线）与准确性类（漏报、误操作等）指标。', e: '只看「用户喜欢」不够，还要看完成率与错误恢复时间。', s: 'W2 课件 PDF P89、P98', shot: 'assets/src/w02/p89.png', pg: 'P89' },
      { t: '内部效度与外部效度', d: '内部效度是因果结论是否成立，外部效度是能否推广到真实世界；二者常需权衡。', e: '实验室里控制得越干净，越难直接推到真实驾驶舱。', s: 'W2 课件 PDF P90', shot: 'assets/src/w02/p90.png', pg: 'P90' },
      { t: '系统观', d: '人的作业由人、任务、技术、环境、组织五类因素共同塑造，绩效是系统关系的结果。', e: '任一环节为 0，局部最优也会变成系统失败。', s: 'W2 课件 PDF P96–P97', shot: 'assets/src/w02/p96.png', pg: 'P96' },
    ],
    source: 'W2 课件 PDF P81–P101；Wickens et al. (2021), Ch.2',
    status: '已对照课件核实',
  },
  {
    week: 'W03',
    title: '信号检测论基础',
    subtitle: '看见之后，怎么判断',
    concepts: [
      { t: '四种结果', d: '击中（有信号报有）、漏报（有信号报无）、虚报（无信号报有）、正确拒斥（无信号报无）。', e: '找真爱：对方是对的人而你抓住了 = 击中；把过客当真爱 = 虚报。', s: 'W3 课件 PDF P115（混淆矩阵）；P120–P130（找真爱类比）', shot: 'assets/src/w03/p115.png', pg: 'P115' },
      { t: '敏感性 d′', d: 'd′ = z(击中率) − z(虚报率)，衡量区分信号与噪声的能力，与判断标准无关。', e: '视力好的人 d′ 高；但他是否愿意说「看见了」是另一回事。', s: 'W3 课件 PDF P118–P124；教材 Ch.3 §3.2.3', shot: 'assets/src/w03/p121.png', pg: 'P121' , math: { rows: ['<i>d</i>′ = <i>z</i>(击中率) − <i>z</i>(虚报率)'], note: 'z(·) 是标准正态的 z 分数。d′ 衡量区分信号与噪声的能力，与判断标准无关：d′ = 0 完全分不清，d′ ≥ 3 接近完美。' } },
      { t: '判断标准 c 与 β', d: 'c = −½[z(H)+z(FA)]，c > 0 偏保守；β 是判断点上信号分布与噪声分布的高度之比。', e: '宁可错杀不可放过 → 标准宽松；宁可漏报不可冤枉 → 标准严格。', s: 'W3 课件 PDF P125–P129；教材 Ch.3 §3.2.2', shot: 'assets/src/w03/p128.png', pg: 'P128' , math: { rows: ['<i>β</i> = <span class="frac"><span class="frac__num"><i>O</i>(Hit)</span><span class="frac__den"><i>O</i>(FA)</span></span>', '<i>c</i> = −<span class="frac"><span class="frac__num"><i>z</i>(H) + <i>z</i>(FA)</span><span class="frac__den">2</span></span>', '<i>β</i> = exp(−<i>c</i> · <i>d</i>′)'], note: 'β = 1 中性标准，β > 1 偏严格，β < 1 偏宽松；c = 0 是中点，c > 0 偏严格，c < 0 偏宽松。第三式只在等方差正态假设下成立。现代研究更常用 c：它与 d′ 无关，解释更直观。' } },
      { t: 'ROC 曲线', d: '以虚报率为横轴、击中率为纵轴，描绘同一敏感性下不同判断标准的权衡。', e: '曲线越靠左上角，d′ 越高；沿曲线移动只改变标准。', s: 'W3 课件 PDF P135–P141；教材 Ch.3 §3.3', shot: 'assets/src/w03/p136.png', pg: 'P136' },
      { t: '最优标准', d: '最优 β 由信号先验概率与四种结果的收益/代价共同决定；信号越少见，最优标准越保守。', e: '机场安检危险品极少见，过度紧张会带来大量虚报。', s: 'W3 课件 PDF P129–P132；教材 Ch.3 §3.2.2.1–3.2.2.2', shot: 'assets/src/w03/p129.png', pg: 'P129' },
    ],
    source: 'W3 课件 PDF P102–P142；Wickens et al. (2021), Ch.3',
    status: '已对照课件核实',
  },
  {
    week: 'W04',
    title: '信号检测论的工程应用',
    subtitle: '警报、警戒与 AI',
    concepts: [
      { t: '「狼来了」效应', d: '假报警过多会降低报警的可信度，使人提高判断标准，真报警也可能被忽略。', e: 'ICU 报警太多，医护人员对报警反应变慢甚至关闭声音。', s: 'W4 课件 PDF P146；教材 Ch.3 §3.4.3', shot: 'assets/src/w04/p146.png', pg: 'P146' },
      { t: '与机器学习混淆矩阵的映射', d: '击中/漏报/虚报/正确拒斥分别对应 TP/FN/FP/TN；准确率不能替代 d′ 与标准分析。', e: '99% 准确率的筛查，在罕见病场景可能全是虚报。', s: 'W4 课件 PDF P160–P162；教材 Ch.3 §3.4', shot: 'assets/src/w04/p160.png', pg: 'P160' },
      { t: '警戒衰退', d: '长时间监控中信号检测率随时间下降，可用提高敏感性或调整判断标准来缓解。', e: '值守两小时后，雷达员对微弱回波的击中率明显下降。', s: 'W4 课件 PDF P166–P170；教材 Ch.3 §3.5', shot: 'assets/src/w04/p168.png', pg: 'P168' },
      { t: '低流行率效应', d: '目标出现率越低，漏报越多；它主要改变判断标准，而不是敏感性。', e: '安检 X 光中危险品出现率从 50% 降到 1%，漏报约从 7% 升到 30%。', s: 'W6 课件 PDF P101；教材 Ch.3 §3.2.2.1', shot: 'assets/src/w06/p101.png', pg: 'P101（W6 课件）' },
      { t: 'AI 告警评估', d: 'AI 告警系统本质上仍是信号检测系统，需同时评估 d′ 与判断标准，不能只看命中数。', e: '评估 AI 预警，要问「分不分得清」和「宁可报还是宁可不报」。', s: 'W4 课件 PDF P155–P157', shot: 'assets/src/w04/p155.png', pg: 'P155' },
    ],
    source: 'W4 课件 PDF P143–P177；Wickens et al. (2021), Ch.3 §3.4–3.5',
    status: '已对照课件核实',
  },
  {
    week: 'W05',
    title: '选择性注意',
    subtitle: '看哪里，看不见什么',
    concepts: [
      { t: 'SEEV 模型', d: 'P(AOI) = s·S − ef·EF + ex·EX + v·V：显著性、努力、期望、价值加权决定注视分配。', e: '导航 HUD 降低眼动努力（EF），视线占比就上升。', s: 'W5 课件 PDF P34、P41–P45；教材 Ch.4 §4.2.1', shot: 'assets/src/w05/p34.png', pg: 'P34' , math: { rows: ['<i>P</i>(AOI) = <i>s</i>·<i>S</i> − <i>ef</i>·<i>EF</i> + <i>ex</i>·<i>EX</i> + <i>v</i>·<i>V</i>'], note: 'S 显著性、EF 努力、EX 期望、V 价值，四项加权相加；小写的 s、ef、ex、v 是各自的权重。' } },
      { t: '四类注意', d: '选择性、集中、分配、持续注意；本周主角是「选择」——它决定哪些信息进入后续加工。', e: '开车时选择看后视镜，还是看导航，是选择性注意。', s: 'W5 课件 PDF P15–P17', shot: 'assets/src/w05/p15.png', pg: 'P15' },
      { t: '眼动与中央凹', d: '眼睛约每秒 3 次注视，中央凹只有约 2°；外周看得到「有东西」，看不清「是什么」。', e: '必须把中央凹移过去才看得清，所以「看哪里」是瓶颈。', s: 'W5 课件 PDF P25–P26', shot: 'assets/src/w05/p25.png', pg: 'P25' },
      { t: '变化盲', d: '场景发生变化却没察觉；闪烁范式用空白屏掩蔽变化产生的瞬变信号，让眼睛失去线索。', e: '问路的人换了一个，约一半路人没有发现。', s: 'W5 课件 PDF P60–P64；教材 Ch.4 §4.2.2.1', shot: 'assets/src/w05/p60.png', pg: 'P60' },
      { t: '非注意盲', d: '意外物体就在视野中甚至注视点上，却没有被意识到；与变化盲不同，它不需要「变化」。', e: '打电话的人看不见骑独轮车的小丑走过广场。', s: 'W5 课件 PDF P66–P68；教材 Ch.4 §4.2.2.3', shot: 'assets/src/w05/p66.png', pg: 'P66' },
      { t: 'N-SEEV', d: '在 SEEV 预测注视分布的基础上，加入事件偏心角与剩余注意，预测「会不会注意到」。', e: '设计评审时不能说「用户肯定会注意到」，要测多久、以多大概率注意到。', s: 'W5 课件 PDF P69–P70；教材 Ch.4 §4.2.2.2', shot: 'assets/src/w05/p69.png', pg: 'P69' },
    ],
    source: 'W5 课件 PDF P1–P80；Wickens et al. (2021), Ch.4 §4.2',
    status: '已对照课件核实',
  },
  {
    week: 'W06',
    title: '搜索与并行加工',
    subtitle: '找得到吗？该放在一起吗？',
    concepts: [
      { t: '序列自我终止搜索 SSTS', d: 'RT = a + bN：无顺序地逐项检查，找到即停；项目数越多越慢。', e: '在一堆图标里逐个找红色 O，数量翻倍时间也翻倍。', s: 'W6 课件 PDF P91；教材 Ch.4 §4.2.3.1', shot: 'assets/src/w06/p91.png', pg: 'P91' , math: { rows: ['<i>ST</i> = <i>a</i> + <i>bN</i>', '<i>ST</i> = <i>a</i> + <span class="frac"><span class="frac__num"><i>bN</i></span><span class="frac__den">2</span></span>'], note: '第一式：无目标时必须查完全部；第二式：有目标时平均查到一半就停。a 是不随项目数变化的基础时间，b 是每项检查耗时，N 是项目数。' } },
      { t: '特征整合论 FIT', d: 'Treisman 提出两阶段：前注意平行登记特征图，再由注意把特征绑定成物体。', e: '找蓝色字母「跳」出来（特征搜索），找绿色 T 则要一个个看（联合搜索）。', s: 'W6 课件 PDF P94–P96；教材 Ch.4 §4.3.1', shot: 'assets/src/w06/p96.png', pg: 'P96' },
      { t: '引导搜索与低流行率', d: '知识为搜索排优先级；目标越罕见越容易漏。Wolfe 等 (2005)：出现率 50% 漏报约 7%，1% 约 30%。', e: '安检员越少见危险品，越容易漏掉它。', s: 'W6 课件 PDF P98、P101；教材 Ch.4 §4.2.3.3', shot: 'assets/src/w06/p98.png', pg: 'P98' },
      { t: '多资源理论 MRT', d: '注意不是单一资源池，而是按阶段、通道、代码等维度分立的多个资源池。', e: '边开车边做空间型通话伤害更大，因为都占用视觉空间资源。', s: 'W6 课件 PDF P127–P128；教材 Ch.4 §4.3', shot: 'assets/src/w06/p127.png', pg: 'P127' },
      { t: '接近相容性原则 PCP', d: '需要整合的信息要放得近、用相容编码；需要分别判断的信息要拉开。', e: '总通气量 = 频率 × 潮气量，两个读数放一起才好算。', s: 'W6 课件 PDF P121–P123；教材 Ch.4 §4.3.5', shot: 'assets/src/w06/p121.png', pg: 'P121' },
      { t: 'Stroop / Flanker / Posner', d: '分别演示自动加工干扰、周边分心物挤入、线索可靠性与返回抑制。', e: '说出冲突字的墨色比念普通字慢；线索越可靠，出错时代价越大。', s: 'W6 课件 PDF P104–P118；教材 Ch.4 §4.2.5', shot: 'assets/src/w06/p118.png', pg: 'P118' },
    ],
    source: 'W6 课件 PDF P81–P136；Wickens et al. (2021), Ch.4',
    status: '已对照课件核实',
  },
  {
    week: 'W07',
    title: '显示设计',
    subtitle: '一眼看得懂吗？',
    concepts: [
      { t: '读图四类任务', d: '要点阅读、比较、整合、比例判断等任务需要不同图示；图示有五条准则。', e: '读「2012 年 A 厂产量」和读「A 占总量百分之几」该用不同的图。', s: 'W7 课件 PDF P140–P142；教材 Ch.5 §5.1', shot: 'assets/src/w07/p142.png', pg: 'P142' },
      { t: 'Cleveland–McGill 排序', d: '视觉编码的定量判断精度：位置 > 长度 > 角度 > 面积。', e: '比较两条曲线差多少，直接画差值线（位置）比看两条线间距更准。', s: 'W7 课件 PDF P145–P146；教材 Ch.5 §5.1.3', shot: 'assets/src/w07/p146.png', pg: 'P146' },
      { t: '任务 × 显示匹配（PCP）', d: 'Carswell (1992) 元分析：任务越需要整合，越该用把信息整合呈现的图。', e: '要比较「总量」就用堆叠/整合图，要看单值就用分面图。', s: 'W7 课件 PDF P143；教材 Ch.5 §5.1.2', shot: 'assets/src/w07/p143.png', pg: 'P143' },
      { t: '数据–笔墨比', d: '不描述数据的墨水越少越好；比值越高，判断越快越准。', e: '去掉厚边框和 3D 立体效果，图形反而更好读。', s: 'W7 课件 PDF P150；教材 Ch.5 §5.1.3.1', shot: 'assets/src/w07/p150.png', pg: 'P150' },
      { t: '三相容性 EC · DC · PCP', d: '生态相容性（如实反映物理动态）、显示相容性（心理模型方向）、接近相容性（相关信息靠近）。', e: '指示器随高度上升而向上动，符合 PMP。', s: 'W7 课件 PDF P160–P164；教材 Ch.5 §5.2', shot: 'assets/src/w07/p160.png', pg: 'P160' },
      { t: '2D 还是 3D', d: '看任务：整合/空间任务 3D 往往更好，沿轴精确读取 2D 往往更好。', e: '腹腔镜手术的立体显示只在近距离、线索不足时最有价值。', s: 'W7 课件 PDF P173–P174；教材 Ch.5 §5.3.4', shot: 'assets/src/w07/p173.png', pg: 'P173' },
    ],
    source: 'W7 课件 PDF P137–P174；Wickens et al. (2021), Ch.5',
    status: '已对照课件核实',
  },
  {
    week: 'W08',
    title: '空间认知与态势感知',
    subtitle: '知道自己在哪吗？',
    concepts: [
      { t: '两种参照系', d: '以我为中心（自我中心）与以世界为中心（环境中心）；左右翻转最难。', e: '车头朝上的导航好执行，北朝上的地图好形成心理地图。', s: 'W8 课件 PDF P181；教材 Ch.6 §6.2', shot: 'assets/src/w08/p181.png', pg: 'P181' },
      { t: '心理旋转与 FORT', d: '旋转代价随角度增加而上升，超过 90° 陡增，180° 附近反而回落。', e: '看一张倒过来的地图，判断「星星在我哪边」明显变慢。', s: 'W8 课件 PDF P182–P185；教材 Ch.6 §6.4–6.5', shot: 'assets/src/w08/p182.png', pg: 'P182' },
      { t: '航向上 vs 北向上', d: '导航宜用航向上（转换代价小），理解全局宜用北向上；轮换使用会带来代价。', e: '车头朝上适合跟着走，停下来规划路线时改成北朝上更好。', s: 'W8 课件 PDF P185–P188；教材 Ch.6 §6.6–6.7', shot: 'assets/src/w08/p185.png', pg: 'P185' },
      { t: '「你在这里」地图', d: 'Levine 的两条规则：地图要与视向对齐，先对齐再标注当前位置。', e: '商场导览牌旋转到和你面朝方向一致，才真能指路。', s: 'W8 课件 PDF P187；教材 Ch.6 §6.9', shot: 'assets/src/w08/p187.png', pg: 'P187' },
      { t: '态势感知 SA', d: 'Endsley 三层：L1 知觉、L2 理解、L3 预测；SA 错误中 76% 出在第一层「没看到」。', e: '飞行员的失事往往不是判断错，而是关键元素根本没进入知觉。', s: 'W8 课件 PDF P201、P204；教材 Ch.8 §8.6', shot: 'assets/src/w08/p201.png', pg: 'P201' },
      { t: 'SAGAT 与 SPAM', d: 'SAGAT 用随机冻结画面提问测 SA，SPAM 在运行中在线提问；二者各有代价。', e: '冻结提问能避免记忆污染，但会打断任务。', s: 'W8 课件 PDF P205；教材 Ch.8 §8.6.4', shot: 'assets/src/w08/p205.png', pg: 'P205' },
    ],
    source: 'W8 课件 PDF P175–P222；Wickens et al. (2021), Ch.6、Ch.8 §8.6',
    status: '已对照课件核实',
  },
  {
    week: 'W09',
    title: '工作记忆：从「七」到「四」',
    subtitle: '容量改不了，设计可以改',
    concepts: [
      { t: '工作记忆（工作台，不是仓库）', d: '1960 年 Miller 等用 working memory 指执行计划时临时保留的内容；1974 年 Baddeley 与 Hitch 把它从「仓库」改成「工作台」——存储与加工共用一份有限资源。', e: '一边记着刚才的报警号一边判断故障，记的越多，判断越慢。', s: 'W09 课件 P4：1960 术语诞生 → 1968 多存储模型 → 1974 多成分模型 → 2000 情景缓冲器', shot: 'assets/src/w09/p04.png', pg: 'P4' },
      { t: '双分离：短时存储不是必经之门', d: 'K.F. 听觉数字广度约 2 个却仍能正常学习与生活，遗忘症患者则短时好、长时坏；两个方向的损伤合起来才叫双分离。', e: '有人记不住刚说的号码，却记得住昨天的事。', s: 'W09 课件 P5（Warrington & Shallice, 1969, Brain；Shallice & Warrington, 1970, QJEP）', shot: 'assets/src/w09/p05.png', pg: 'P5' },
      { t: 'Baddeley 四成分模型', d: '中央执行分配注意、切换任务、抑制无关信息且本身不存储；语音回路约保住 2 秒内念得完的内容；视空间画板保持位置与形状；2000 年补入的情景缓冲器把多来源信息绑成整体。', e: '电话号码要分组念（语音回路），导航要看图（视空间画板）。', s: 'W09 课件 P8（Baddeley & Hitch, 1974；Baddeley, Thomson & Buchanan, 1975；Baddeley, 2000）', shot: 'assets/src/w09/p08.png', pg: 'P8' },
      { t: '核心容量 4±1', d: 'Cowan (2001) 先把「什么才算纯容量」定清楚：信息过载、堵住组块、堵住复述，再看成绩断点；年轻成人策略被堵住时只剩 3–5 个组块。', e: '把一串无规律数字念一遍就复述，能记住的往往只有 3–4 个。', s: 'W09 课件 P13（Cowan, 2001, Behavioral and Brain Sciences, 24, 87–114；Cowan, 2010, CDPS, 19, 51–57）', shot: 'assets/src/w09/p13.png', pg: 'P13' },
      { t: '组块变大，组块数不变', d: '学会词对后，无论 1 个词还是 1 对词算 1 个组块，发音抑制下都只回忆出约 3 个组块；象棋大师的优势只在真实棋局，棋子随机摆放时几乎消失。', e: '背「138-0013-8000」按三段记，比记 11 个数字轻松。', s: 'W09 课件 P14（Chen & Cowan, 2009, QJEP, 62, 1420–1429；Chase & Simon, 1973；Gobet & Simon, 1996）', shot: 'assets/src/w09/p14.png', pg: 'P14' },
      { t: '七和四不矛盾，是测量条件不同', d: '材料有意义、能复述、能分组时测到约 7 个项目，是「带拐杖的容量」；关系不可借用、复述被阻断时测到 3–5 个组块，是核心容量。真正稳定的是组块数，不是比特数。', e: '所以 7±2 适合当提示，不适合当界面规范。', s: 'W09 课件 P15（Miller, 1956；Cowan, 2001, 2010）', shot: 'assets/src/w09/p15.png', pg: 'P15' },
      { t: '容量有限的三类解释', d: '衰退（表征随时间变淡，要靠复述或注意刷新）、资源（一份总量，分给的项越多每项越不精确）、干扰（相似表征互相混淆覆盖）。Oberauer 等 (2016) 逐条比对后认为干扰类解释最有前景。', e: '相似材料更难记，换成不同类别成绩就回升——这是干扰的证据。', s: 'W09 课件 P17（Oberauer, Farrell, Jarrold & Lewandowsky, 2016, Psychological Bulletin, 142, 758–799）', shot: 'assets/src/w09/p17.png', pg: 'P17' },
      { t: '体外工作记忆（延展心智）', d: '人不是靠更大的脑子扩容，而是把记忆搬到体外：书写、图表、清单、同伴、数据库、AI。Clark & Chalmers (1998) 称之为延展心智——界面本质上就是体外的工作记忆。', e: '病区白板是护士共享的工作记忆；预览、清单与撤销也是。', s: 'W09 课件 P21（Clark & Chalmers, 1998, Analysis, 58, 7–19；Raichle & Gusnard, 2002, PNAS）', shot: 'assets/src/w09/p21.png', pg: 'P21' },
      { t: '容量有限的四重设计意义', d: '认知负荷可设计（内在负荷留给任务本身，外在负荷尽量砍掉）；识别优于回忆；专家靠更大的组块（训练结构化，不是硬记更多）；人机分工按容量切（机器守上下文与清单，人守判断与责任）。', e: '一屏只让用户同时记住一件事，其余交给界面。', s: 'W09 课件 P22（Sweller, 1988, Cognitive Science, 12, 257–285；Nielsen, 1994；Chase & Simon, 1973）', shot: 'assets/src/w09/p22.png', pg: 'P22' },
      { t: '识别优于回忆：菜单七项的误读', d: 'Miller 测的是无参照的即时回忆；菜单要的是屏幕上的识别。Kiger (1984) 发现同样 64 个终点，宽而浅的 8×8 结构比层层二选一更快、更少出错。真正该管的是分类与层级，不是机械数条目。', e: '把选项摆在眼前，别逼用户从脑子里检索。', s: 'W09 课件 P23（Kiger, 1984, IJMMS, 20, 201–213；LeCompte, 1999, Proc. HFES 43）', shot: 'assets/src/w09/p23.png', pg: 'P23' },
    ],
    source: '北师大《工程心理学》W09 课件《工作记忆：从「神奇的七」到「四」》（郑先隽，2026 秋）P1–P31',
    status: '课件核实（W09 PDF 逐页核对）',
  },
  {
    week: 'W10',
    title: '认知负荷与训练',
    subtitle: '把有限的脑力花在对的地方',
    concepts: [
      { t: '认知负荷理论', d: '区分内在负荷（任务本身）、外在负荷（呈现方式造成）、相关负荷（用于建构图式）。', e: '说明书排版混乱是外在负荷；好的设计要降外在、保相关。', s: '教材 Ch.8 §8.8.2.1' },
      { t: '降低内在负荷', d: '任务简化、分步训练、支持与防错，把复杂任务拆到可承受的水平。', e: '先练单项操作，再练完整流程。', s: '教材 Ch.8 §8.8.2.2–8.8.2.5' },
      { t: '测试效应与主动学习', d: '主动提取比反复阅读更能巩固记忆；应增加相关负荷而非只减少负荷。', e: '合上书自测，比再读三遍有效。', s: '教材 Ch.8 §8.8.2.6' },
      { t: '专长效应', d: '随专长形成，加工自动化、组块变大，工作记忆负担下降。', e: '新手看仪表逐个读，老手一眼看出「整体不对」。', s: '教材 Ch.8 §8.8.2.11、§8.4' },
      { t: '培训迁移', d: '训练所得能否迁移到真实任务，取决于训练与任务在心理要求上的一致性。', e: '仿真器保真度不是越高越好，关键是心理保真度。', s: '教材 Ch.8 §8.8.1' },
      { t: '工作记忆与 SA', d: '注意与工作记忆共同支撑态势感知，负荷过高会先破坏 L1 知觉。', e: '忙到记不住刚才发生了什么，就谈不上预测下一步。', s: '教材 Ch.8 §8.6.1' },
    ],
    source: 'Wickens et al. (2021), Ch.8 §8.6、§8.8；课程 W1 课件 P59 标注 W9–10 主题',
    status: '教材核实（本周无单独课件）',
  },

  // ── 拓展专题（X 系列）：用户指定的 Transformer 论文 + 联网核实的高质量资源 ──
  // 这些不是课程周次，而是「从课程走向文献与实务」的延伸阅读；引用时写「拓展资料里这样说」。
  {
    week: 'X01',
    title: 'Transformer 与注意力机制',
    subtitle: '大模型为什么会「看重点」',
    concepts: [
      { t: 'Transformer 架构', d: 'Vaswani 等 (2017) 提出的序列转换架构，完全基于注意力机制，摒弃循环与卷积；编码器与解码器各由 6 个相同层堆叠。', e: '传统 RNN 逐词读，Transformer 一眼看全句，可并行训练。', s: 'Vaswani et al. (2017), Attention Is All You Need, NeurIPS, PDF P1、P3' },
      { t: '缩放点积注意力', d: 'Attention(Q,K,V) = softmax(QKᵀ / √dₖ)·V；除以 √dₖ 是为避免 dₖ 较大时点积过大，把 softmax 推入梯度极小区。', e: '像在一段话里给每个词打「相关度分数」，再按分数加权取信息。', s: 'Vaswani et al. (2017), §3.2.1, PDF P4' , math: { rows: ['<i>Attention</i>(<i>Q</i>, <i>K</i>, <i>V</i>) = softmax(<span class="frac frac--tight"><span class="frac__num"><i>QK</i><sup>T</sup></span><span class="frac__den">√<i>d</i><sub>k</sub></span></span>)·<i>V</i>'], note: '除以 √dₖ 是避免 dₖ 较大时点积过大、把 softmax 推进梯度极小的区域；Q、K、V 分别是查询、键、值矩阵。' } },
      { t: '多头注意力', d: '把 Q/K/V 线性投影 h 次后并行做注意力再拼接；论文取 h = 8，每头 dₖ = dᵥ = 64，让模型在不同表示子空间同时关注不同位置。', e: '一个头盯语法，一个头盯指代，一个头盯位置。', s: 'Vaswani et al. (2017), §3.2.2, PDF P5' },
      { t: '自注意力与掩码', d: '编码器自注意力的 Q/K/V 都来自上一层输出，每个位置可关注所有位置；解码器用掩码把未来位置的连接置为 −∞，保持自回归性质。', e: '翻译时译到第 3 个词，不能偷看第 4 个词的答案。', s: 'Vaswani et al. (2017), §3.2.3, PDF P5' },
      { t: '位置编码', d: '因无循环与卷积，需注入顺序信息；论文用不同频率的正弦余弦 PE(pos,2i)=sin(pos/10000^(2i/d_model))，使固定偏移可表示为线性函数。', e: '给每个词盖一个「第几名」的戳，模型才知道语序。', s: 'Vaswani et al. (2017), §3.5, PDF P6' , math: { rows: ['<i>PE</i><sub>(pos, 2<i>i</i>)</sub> = sin(<span class="frac frac--tight"><span class="frac__num">pos</span><span class="frac__den">10000<sup class="suplg">2<i>i</i>/<i>d</i><span class="sb">model</span></sup></span></span>)'], note: '因模型没有循环与卷积，必须显式注入顺序信息；用不同频率的正弦、余弦给每个位置一个可线性组合的坐标，于是「往前挪 k 位」在表示上只是一个固定偏移。' } },
      { t: '与人类注意的区别', d: 'AI 的 attention 是加权求和的计算机制，不是人类选择性注意的心理学过程；课程 W05 的 SEEV 描述的是人眼注视分配，两者只是类比，不可等同。', e: '模型「关注」一个词不需要眼睛，也不受中央凹 2° 限制。', s: 'Vaswani et al. (2017), §3.2；对照 W5 课件 P25–P26' },
      { t: '效率与成绩', d: '自注意力每层复杂度 O(n²·d)、顺序操作 O(1)、最大路径 O(1)；WMT 2014 英德 28.4 BLEU、英法 41.8 BLEU，8 GPU 训练 3.5 天。', e: '2017 年用更短训练时间刷新了翻译质量。', s: 'Vaswani et al. (2017), 摘要与 §4 Table 1, PDF P1、P6' },
    ],
    source: 'Vaswani, Shazeer, Parmar, et al. (2017). Attention Is All You Need. NeurIPS.（用户提供 PDF，全 15 页）',
    status: '用户指定论文逐节核实',
  },
  {
    week: 'X02',
    title: '权威学会与期刊',
    subtitle: '去哪里找可信的人因研究',
    concepts: [
      { t: 'HFES', d: 'Human Factors and Ergonomics Society，人因与工效学领域主要学会，出版多种同行评议期刊与年会论文集。', e: '查「人因」一手研究，先看 HFES 旗下期刊。', s: 'HFES 官网 Publications 页（hfes.org/Publications/Journal-and-Proceedings）' },
      { t: 'Human Factors 期刊', d: 'HFES 旗舰期刊，发表人与技术、工具、环境、系统关系的理论与实践进展；2024 年 1 月起改为月刊。', e: '想找「理论进展 + 工程含义」的论文，先看这本。', s: 'HFES 官网期刊说明（2024 起 monthly）' },
      { t: 'JCEDM', d: 'Journal of Cognitive Engineering and Decision Making，聚焦认知工作、决策支持、团队与组织、训练协议的设计研究。', e: '做态势感知、决策、团队协作时，这是对口期刊。', s: 'HFES 官网期刊说明' },
      { t: 'Applied Ergonomics', d: 'Elsevier 出版的国际期刊，聚焦人因工效学在技术与社会系统中的实际应用；官网列 Impact Factor 3.5、CiteScore 8.7。', e: '偏应用、偏现场的研究，常在这本上找到。', s: 'ScienceDirect 期刊页（sciencedirect.com/journal/applied-ergonomics）' },
      { t: 'Ergonomics in Design', d: '面向实践者的 HF/E 期刊，强调可用性原则如何落到产品、系统与工具的设计与实施。', e: 'UX 从业者想看设计落地案例，可从这里入门。', s: 'HFES 官网期刊说明' },
      { t: '文献检索的证据链', d: '看论文先问三件事：研究设计能否支持因果结论、样本与场景能否推广、指标是否真的测到目标构念；这正对应 W02 的内部/外部效度与绩效测量。', e: '实验室结果漂亮，不代表驾驶舱里也成立。', s: 'W2 课件 PDF P89–P98 + HFES/Applied Ergonomics 期刊定位' },
    ],
    source: 'HFES 官网 Publications；ScienceDirect Applied Ergonomics 期刊页（2026-12-07 访问）',
    status: '联网核实（官网原文口径）',
  },
  {
    week: 'X03',
    title: '可用性启发式',
    subtitle: '把设计原则写成可检查的清单',
    concepts: [
      { t: '尼尔森十大启发式', d: 'Nielsen 于 1994 年提出的十条通用 UI 设计经验法则，至今仍是启发式评估（heuristic evaluation）的基础清单。', e: '没有用户可测时，先用十条逐项走查界面。', s: 'NN/g, 10 Usability Heuristics（nngroup.com/articles/usability-heuristics-complex-applications）' },
      { t: '系统状态可见性', d: '系统应在合理时间内用适当反馈让用户知道正在发生什么；等待超过 10 秒时，通用转圈不够，要给已用时间、剩余步骤等细节。', e: '导出报告时显示「第 2/5 步，预计 20 秒」。', s: 'NN/g, Usability Heuristic #1' },
      { t: '系统与现实世界匹配', d: '用用户的语言而非系统术语，遵循现实惯例，让信息以自然逻辑顺序出现。', e: '把「可供性」写成「一看就知道怎么推」。', s: 'NN/g, Usability Heuristic #2' },
      { t: '错误预防与恢复', d: '优先通过设计防止错误，其次帮助用户识别、诊断并从错误中恢复；与课程 W01 诺曼门「用法要被设计表达出来」一致。', e: '需要贴「推/拉」标签的门，就是没预防错。', s: 'NN/g, Heuristic #5 与 #9；W1 课件 PDF P4' },
      { t: '识别而非回忆', d: '把选项可见、可辨认，减少用户从记忆中提取信息的负担；对应 W09 工作记忆「记不住常是设计问题」。', e: '下拉选单比让用户背命令更省力。', s: 'NN/g, Heuristic #6；教材 Ch.8' },
      { t: '帮助分为主动与被动', d: '主动帮助（引导、提示）应在用户需要时出现；情境相关的「拉式」提示比不分场合的「推式」弹窗更少被忽略。', e: '鼠标移到按钮才出说明，胜过开屏教程。', s: 'NN/g, Usability Heuristic #10（nngroup.com/articles/help-and-documentation）' },
    ],
    source: 'Nielsen Norman Group 官网启发式系列文章（2026-12-07 访问）',
    status: '联网核实（NN/g 官网原文口径）',
  },
  {
    week: 'X04',
    title: 'NASA 人因与工作负荷',
    subtitle: '在安全关键系统里研究人',
    concepts: [
      { t: 'HSI 人系统集成', d: '把人的能力与局限系统性地纳入设计、开发与运行的全生命周期，以降低代价并改善人 + 硬件 + 软件的整体绩效。', e: '不是最后做 usability 测试，而是从需求阶段就把人算进去。', s: 'NASA JSC Human Factors & Performance 页（nasa.gov/reference/jsc-human-factors-performance）' },
      { t: 'HITL 人在回路评估', d: '在显示/控制格式、控制器位置、舱内几何等场景中让真人参与测试；尽早迭代可消除会导致错误、疲劳与态势感知丧失的设计缺陷。', e: '先在模拟舱试，再上真机。', s: 'NASA JSC HITL 说明页' },
      { t: '工作负荷与错误率分析', d: 'NASA JSC 的人因服务包含工作负荷评估、任务分析、链接分析、任务分配与错误率分析，与课程 W02 的绩效测量呼应。', e: '不只看完成没完成，还看忙到什么程度、错在哪一步。', s: 'NASA JSC Human Factors 页；W2 课件 PDF P89' },
      { t: 'Ames HCI 分支', d: 'NASA Ames 的人机交互分支遵循「用户研究 → 交互设计 → 可用性评估」的迭代过程，同时关注功能与界面，研究混合主动规划与协作决策。', e: '工具不只是好看，更要支撑任务目标。', s: 'NASA Ames HCI Branch 页（nasa.gov/human-systems-integration-division/human-computer-interaction）' },
      { t: '自动化协同的新问题', d: '机器学习、自适应自动化、先进显示与信息可及性，给人绩效带来新挑战，也带来「人—自动化协同」的新机会。', e: 'AI 建议太多，可能让人放弃监控。', s: 'NASA Human Systems Integration Division 页' },
      { t: '极端情境的负荷建模', d: '火星任务单程通信延迟可达约 22 分钟，地面实时支援不可依赖；NESC 用工作负荷、训练与专长模型量化评估乘员规模与任务可行性。', e: '通讯断掉时，人必须能自主决策。', s: 'NASA NESC 2025 Technical Update 文章' },
    ],
    source: 'NASA 官网 Human Systems Integration / JSC Human Factors / NESC 技术文章（2026-12-07 访问）',
    status: '联网核实（NASA 官网原文口径）',
  },
  {
    week: 'X05',
    title: '人本 AI 设计方法',
    subtitle: 'DEFINE + EVAL，把边界想清楚',
    concepts: [
      { t: 'DEFINE 定义', d: '先把「为谁做、解决什么、边界与红线」写清楚，再动手做智能体；身份、语气、边界三件套是提示词的骨架。', e: '「只依据课程材料回答」就是一条边界。', s: 'i2iLab, DEFINE 讲义（i2ilab.io/learn/define.html）' },
      { t: 'EVAL 评估', d: '用四维评估验证智能体是否「行、稳、安全、可用」；先写参考答案再跑测试，按版本对比，不凭印象判断。', e: 'v1 与 v2 的准确率、拒答率都留在 CSV 里。', s: 'i2iLab, EVAL 讲义（i2ilab.io/learn/index.html）' },
      { t: 'Agent = LLM + Harness', d: '智能体不只是大模型：外层「挽具」提供工具、规划、记忆、安全门，把会聊天的模型变成会干活的系统。', e: '给模型一个知识检索器，比只改措辞更能降幻觉。', s: 'i2iLab, Agent Basic 讲义（i2ilab.io/learn/agent-basic.html）' },
      { t: '两步学习法', d: 'i2iLab 的每个模块都是「先读讲义懂原理，再进 Academy 亲手跑」；这与工程心理学强调的主动学习、测试效应一致。', e: '看完 d′ 定义就去玩一次探测实验。', s: 'i2iLab 学习中心（i2ilab.io/learn/index.html）；教材 Ch.8 测试效应' },
      { t: '从原型到上线', d: '做了不上线就没有影响；前端 + 后端 + 部署是把学习成果变成真实可用的产品的一步。', e: '把作业放到公网，别人才用得上。', s: 'i2iLab, Build & Ship 讲义（i2ilab.io/learn/deploy.html）' },
    ],
    source: 'i2iLab 学习中心讲义（2026-12-07 访问）：define.html / agent-basic.html / deploy.html',
    status: '联网核实（i2iLab 讲义原文口径）',
  },
];

// 深挖技能：信号检测论 + 注意实验室（对应作业一 SDT 网站与作业二 Attention Lab）
// 这条线回答学生最常问的问题：从实验心理学到工程心理学，中间到底怎么接？
window.DEEP_DIVE = `
# 深挖技能：从信号检测论到注意实验室（W03–W08 的一条主线）

## 什么时候用
用户问到 d′、β、c、ROC、警戒衰退、虚警/漏报、报警设计、SEEV、变化盲、非注意盲、
视觉搜索、低流行率、多资源理论，或问「SDT 和注意有什么区别」「作业一/作业二的原理」时，
用下面的讲法回答。这是本课程最能把实验心理学接到工程设计的章节。

## 一句话主线
SDT 管的是「看见之后怎么判断」；注意管的是「信号能不能进来」。
如果雷达员根本没看那块屏幕，d′ 再高也等于 0。（W5 课件 PDF P2 原文口径）

## 核心概念（带出处）
- 四种结果：击中 H、漏报 MISS、虚报 FA、正确拒斥 CR（W3 课件 PDF P120、P130）。
- d′ = z(H) − z(FA)：敏感性，与判断标准无关；d′ = 0 表示完全分不清（W3 课件 P102–P142；教材 Ch.3 §3.2.3）。
- c = −½[z(H)+z(FA)]：c > 0 偏保守；β 为判据点两分布高度之比（W3 课件 P102–P142；教材 Ch.3 §3.2.2）。
- 最优标准由信号先验概率与收益/代价决定：信号少见 → 标准更保守（教材 Ch.3 §3.2.2.1–2；W4 课件 P206）。
- ROC：横轴 FA、纵轴 H，同一 d′ 上不同标准的轨迹；越靠左上越敏感（教材 Ch.3 §3.3）。
- 警戒衰退：长时间监控中检出率随时间下降（W4 课件 P143–P144；教材 Ch.3 §3.5）。
- SEEV：P(AOI) = s·S − ef·EF + ex·EX + v·V（W5 课件 P34；教材 Ch.4 §4.2.1）。
- 变化盲：变化发生却没察觉，闪烁范式掩蔽瞬变信号（W5 课件 P61–P64）。
- 非注意盲：意外物体在注视点上仍未被意识（W5 课件 P66–P68）。
- 低流行率效应：目标越罕见越容易漏；Wolfe 等 (2005) 出现率 50% → 漏报约 7%，1% → 约 30%（W6 课件 P101）。
- 多资源理论：注意按阶段、通道、代码等维度分立，不是单一资源池（W6 课件 P127；教材 Ch.4 §4.3）。

## 经典研究（作者、年份、方法、主要结果）
- Tanner & Swets (1954)：把 SDT 从雷达工程引入心理学（W3 课件 P109）。
- Fitts & Jones (1947)：分析 460 起「飞行员错误」，把事故归因转向控制器设计（W1 课件 P9–P12）。
- Chapanis (1949)：起落架杆/襟翼杆形状编码，消除控制器混淆（W1 课件 P11）。
- Zheng, McConkie & Tai (2003)：12 名被试，DriveSafety 模拟器 + ASL 504 眼动仪 60 Hz，
  3×3 被试内设计（道路 × 通话负荷），8 个 AOI；免提通话使车内后视镜注视时间占比明显下降
  （本班课堂复现：言语 -49%、空间 -59%）（W5 课件 P5、P54；原文 Proc. HFES 47th, 1900–1903）。
- Horrey, Wickens & Consalus (2006)：SEEV 预测与实测注视分配 r = .98，价值是最强因子（W5 课件 P44–P45）。
- Simons & Chabris (1999)：大猩猩 Pass-the-basketball，变化盲/非注意盲经典演示（W5 课件 P59）。
- Simons & Levin (1998)：问路者被换掉，约一半路人没发现（W5 课件 P60）。
- Treisman：特征整合论，特征搜索近乎平、联合搜索随项目数线性上升（W6 课件 P94–P96）。
- Wolfe, Horowitz & Kenner (2005, Nature)：低流行率使漏报从约 7% 升至约 30%（W6 课件 P101）。
- Endsley (1988, 1995a)：SA 三层定义；Jones & Endsley (1996) 航空安全报告中 76% SA 错误在 L1（W8 课件 P201、P204）。

## 学生常见误解与纠正
- 误解：击中率高就说明敏锐。纠正：高击中率也可能只是标准宽松，必须同时看虚报率，算 d′。
- 误解：d′ 和 β 是同一个维度。纠正：d′ 是敏感性、β/c 是标准，ROC 上沿曲线移动只改变标准。
- 误解：7±2 是工作记忆容量的定论。纠正：现代研究更接近 4±1；课件 W4 已明确提示。
- 误解：变化盲和非注意盲是一回事。纠正：变化盲需要「发生变化」，非注意盲不需要，意外物体本身就没被看见。
- 误解：眼动等于注意。纠正：有隐蔽注意，也有「看了却没看见」；眼动是必要线索但不是充分证据。
- 误解：AI 能预测「会看哪里」就等于知道「该看哪里」。纠正：显著性模型只预测自下而上的吸引，不含任务价值（W5 课件 P79）。

## 教学方法
1. 先问学生的直觉（「击中率 95% 是不是很好？」），再给出虚报率让他自己发现矛盾。
2. 用生活例子落地：找真爱、机场安检、ICU 报警、手机导航横幅。
3. 给出实验证据与具体数字（出现率 50%→1% 的漏报变化），不说「研究表明」这种空话。
4. 最后接到设计建议：报警要先降到合理虚警率再看检出率；关键信息的 S 要与 V 对齐；
   低流行率场景要么提高信号可辨识度（d′），要么用辅助手段校正标准。
5. 结尾给【出处】：周次 + 课件 PDF 页序，或教材章节；不确定的直接说不确定。

## 与两个作业的关系（可主动提及）
- 作业一是把 SDT 做成可玩的探测网站：三种场景（雷达/法律证据/工业探伤）用不同支付矩阵
  演示最优判据的差异；d′、β、c 由 js/sdt-core.js 统一计算，可用 ?seed= 复现。
- 作业二是把注意实验做成 Attention Lab：SEEV 驾驶、视觉搜索、Posner、Stroop、Flanker、
  变化盲、SAGAT 等，核心教学点是「复现经典范式 + 加一条自己的改进」。
- 这两个作业正是本课程从实验心理学走向工程心理学的实操路径。
`;

// 关键词 → 知识卡索引，用于「按问题检索相关知识卡」（加分项：少拼无关卡、降 token、提准确率）
window.KNOWLEDGE_INDEX = {
  '导论|起源|B-17|fitts|chapanis|诺曼门|信息加工模型': ['W01'],
  '研究方法|实验设计|效度|因变量|自变量|可用性测试|绩效测量': ['W02'],
  '信号检测|sdt|d′|d\'|β|beta|判断标准|roc|击中|虚报|漏报|警戒': ['W03', 'W04'],
  '报警|警报|狼来了|虚警|混淆矩阵|流行率|安检': ['W04', 'W06'],
  '注意|seev|眼动|变化盲|非注意盲|显著性|n-seev|注视': ['W05'],
  '搜索|fit|特征整合|posner|stroop|flanker|多资源|mrt|相容性|pcp': ['W06'],
  '显示|图表|读图|cleveland|颜色编码|3d|生态界面|eid|姿态仪': ['W07'],
  '空间|导航|地图|参照系|心理旋转|fort|态势感知|sa|sagat|航向': ['W08'],
  '记忆|工作记忆|组块|容量|7±2|4±1|回忆|再认': ['W09'],
  '认知负荷|负荷|训练|迁移|专长|测试效应': ['W10'],
  'transformer|注意力机制|自注意力|多头|qkv|位置编码|大模型|llm|attention is all you need|vaswani': ['X01'],
  '期刊|文献|hfes|human factors|applied ergonomics|iea|学会|发表|检索': ['X02'],
  '启发式|可用性|nielsen|nn/g|十原则|用户体验|ux|错误预防|识别而非回忆': ['X03'],
  'nasa|工作负荷评估|hsi|hitl|人在回路|人机协同|火星|amt|航天': ['X04'],
  'define|eval|智能体设计|agent|harness|人本ai|四维评估|上线': ['X05'],
};

// 根据问题选出相关卡片；没有命中时返回全部（保证不漏答）
window.pickCards = function (question) {
  const q = String(question || '').toLowerCase();
  const hits = [];
  Object.keys(window.KNOWLEDGE_INDEX).forEach((k) => {
    const re = new RegExp(k, 'i');
    if (re.test(q)) hits.push(...window.KNOWLEDGE_INDEX[k]);
  });
  const ids = [...new Set(hits)];
  if (!ids.length) return window.KNOWLEDGE_CARDS;
  return window.KNOWLEDGE_CARDS.filter((c) => ids.includes(c.week));
};

// ─── 学习中心「相关资源」────────────────────────────────────────────
// 与 X02「权威学会与期刊」知识卡同源：卡里讲"去哪里找可信研究"，这里给可点击的入口。
// 链接于 2026-12-08 逐个访问核实；英文期刊全文多数需校园网 / 图书馆权限，页面已注明。
window.LINKS = [
  {
    tone: 'orange',
    title: '期刊：读原始研究',
    note: '课程里 d′、SEEV、态势感知的原始研究，大多发表在这几本上',
    items: [
      { name: 'Human Factors', desc: 'HFES 旗舰刊，人与技术、工具、环境、系统的理论与实践进展', meta: 'SAGE · 英文 · 需机构权限', href: 'https://journals.sagepub.com/home/hfs' },
      { name: 'Journal of Cognitive Engineering and Decision Making', desc: '认知工作、决策支持、团队协作与训练协议的设计研究', meta: 'SAGE · 英文 · 需机构权限', href: 'https://journals.sagepub.com/home/edm' },
      { name: 'Ergonomics in Design', desc: '面向实践者的季刊，主打可用性原则怎么落到产品里', meta: 'SAGE · 英文 · 需机构权限', href: 'https://journals.sagepub.com/home/erg' },
      { name: 'Applied Ergonomics', desc: 'Elsevier 出版，偏应用与现场：办公、工业、消费产品、信息技术', meta: 'ScienceDirect · 英文 · 需机构权限', href: 'https://www.sciencedirect.com/journal/applied-ergonomics' },
      { name: 'Ergonomics', desc: '60 余年历史的老牌人因期刊，认知、组织、环境工效学都收', meta: 'Taylor & Francis · 英文 · 需机构权限', href: 'https://www.tandfonline.com/journals/terg20' },
    ],
  },
  {
    tone: 'sky',
    title: '中文期刊与学会',
    note: '写中文作业、找中文综述时先看这里',
    items: [
      { name: '心理学报', desc: '中文心理学顶刊，实证研究为主；官网可直接读全文', meta: '中科院心理所 · 中文 · 免费全文', href: 'https://journal.psych.ac.cn/xlxb/CN/0439-755X/home.shtml' },
      { name: '心理科学进展', desc: '以综述为主，入门一个方向、找脉络最快', meta: '中科院心理所 · 中文 · 免费全文', href: 'https://journal.psych.ac.cn/xlkxjz/CN/1671-3710/home.shtml' },
      { name: '中国心理学会', desc: '学会主页：分支机构、学术年会与奖项信息入口', meta: '中文', href: 'https://www.cpsbeijing.org/' },
    ],
  },
  {
    tone: 'mint',
    title: '学会与公开课程',
    note: '想知道「这些人平时在做什么」，从学会和公开课看最快',
    items: [
      { name: 'HFES 期刊与论文集', desc: '一次看全 HFES 旗下期刊与年会论文，成员可读全文', meta: '英文', href: 'https://www.hfes.org/Publications/Journals-and-Proceedings' },
      { name: 'HFES：什么是人因与工效学', desc: '用一页讲清 HF/E 与心理学、设计、系统的关系', meta: '英文 · 导读', href: 'https://www.hfes.org/About/What-Is-Human-Factors-and-Ergonomics' },
      { name: 'IEA 国际工效学协会', desc: '全球工效学组织，各国学会、会议与期刊的入口', meta: '英文', href: 'https://iea.cc/' },
      { name: 'MIT OCW 16.400 Human Factors Engineering', desc: '整套课程大纲、讲义与作业，可与本课逐周对照', meta: '英文 · 公开课程 · 免费', href: 'https://ocw.mit.edu/courses/16-400-human-factors-engineering-fall-2011/' },
      { name: '北京师范大学心理学部', desc: '本课所在院系：讲座、学术活动与师资方向', meta: '中文', href: 'https://psych.bnu.edu.cn/' },
    ],
  },
  {
    tone: 'lilac',
    title: '教材与动手工具',
    note: '把「看懂」变成「做出来」的那一步',
    items: [
      { name: 'Wickens 等《Engineering Psychology and Human Performance》第 5 版', desc: '本课主教材，出版社页有配套学生与教师资源', meta: 'Routledge · 英文', href: 'https://www.routledge.com/9781032011738' },
      { name: 'Nielsen Norman Group 文章库', desc: '把认知原理落成可检查的界面规范，写设计建议时很好用', meta: '英文 · 免费', href: 'https://www.nngroup.com/articles/' },
      { name: '中国知网', desc: '中文期刊与学位论文检索；查国内研究现状的起点', meta: '中文 · 需机构权限', href: 'https://www.cnki.net/' },
      { name: 'jsPsych', desc: '在浏览器里搭实验的 JS 框架，Attention Lab 这类任务常用', meta: '英文 · 开源免费', href: 'https://www.jspsych.org/' },
      { name: 'PsychoPy', desc: '精确计时与刺激呈现，适合把线上实验搬到实验室复核', meta: '英文 · 开源免费', href: 'https://www.psychopy.org/' },
    ],
  },
];
