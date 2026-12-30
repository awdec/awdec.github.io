export type Copy = [string, string];
export type Entry = {id:string, category:string, name:string, subtitle:Copy, paragraphs:Copy[]};

export const profile = {
  name: ['姚仁杰','Renjie Yao'] as Copy,
  github: 'https://github.com/awdec',
  role: ['算法竞赛选手 · 开发者', 'Competitive programmer · Developer'] as Copy,
  intro: ['智能科学与技术专业学生，算法竞赛选手。','I study Intelligent Science and Technology and compete in programming contests.'] as Copy,
  work: ['我开发在线评测系统，\n也在研究算法竞赛选手的成长轨迹。','I build online judges and study how competitive programmers develop over time.'] as Copy,
  about: [
    ['我叫姚仁杰，网名 awdec，主修智能科学与技术。参加 ICPC 和 CCPC 的经历，让我开始关注赛场之外的两个问题。','I’m Renjie Yao, also known as awdec. I study Intelligent Science and Technology. Competing in ICPC and CCPC led me to two questions beyond the contests themselves.'],
    ['一份代码从提交到得到判题结果，背后需要怎样的系统？中学阶段的信息学竞赛经历，又和大学阶段的表现有什么关系？我在自己的在线评测系统和竞赛数据项目中探索这两个问题。','What happens between submitting a program and getting a verdict? How does competing in school relate to performance at university? I explore these questions through my online judge and contest data projects.'],
    ['最近，我也在学习图像与视频生成模型。','I’m also learning about generative models for images and video.']
  ] as Copy[]
};

export const entries:Entry[] = [
  {
    id:'oj', category:'Project', name:'Modern OJ',
    subtitle:['在线评测系统','Online judge'],
    paragraphs:[
      ['我为算法训练搭建了一套在线评测系统。它支持 OI、ACM 和 IOI 三种评测模式，可以运行样例、提交代码，并逐个查看测试点结果。','I built a practice platform with OI, ACM and IOI judging modes. Users can run samples, submit code and inspect individual test results.'],
      ['提交进入队列后，由独立的判题进程在 go-judge 沙箱中执行。应用服务和判题服务分开部署，分别处理日常访问和运行代码的负载。','A worker takes submissions from a queue and runs them in a go-judge sandbox. The application and judging services run on separate hosts.']
    ]
  },
  {
    id:'atlas', category:'Data', name:'XCPCAtlas',
    subtitle:['算法竞赛数据分析','Contest data analysis'],
    paragraphs:[
      ['我整理 ICPC 和 CCPC 的公开榜单，从学校、队伍和选手三个角度观察各赛季的参赛与获奖情况。','I organize public ICPC and CCPC standings to study participation and awards across schools, teams and contestants.'],
      ['我还在探索如何将大学阶段的参赛记录与中学阶段的 OI 获奖记录对应起来。不同选手可能同名，因此需要结合学校、年份等线索核对身份。','I’m exploring links between university contest records and school Olympiad results. Names alone can be ambiguous, so I also check schools and dates.']
    ]
  },
  {
    id:'awards', category:'Awards', name:'ICPC / CCPC',
    subtitle:['多次获得亚洲区域赛金牌','Multiple regional gold medals'],
    paragraphs:[
      ['大学期间，我参加了 ICPC 国际大学生程序设计竞赛和 CCPC 中国大学生程序设计竞赛，多次获得亚洲区域赛金牌。','During university I competed in the ICPC and the China Collegiate Programming Contest, earning multiple regional gold medals.'],
      ['赛场上的分工、读题和调试经历，也影响了我设计在线评测系统的方式。我特别关注选手如何运行样例、定位错误和复盘提交。','The way teams divide tasks, read statements and debug during a contest informs how I design tools for running samples, finding errors and reviewing submissions.']
    ]
  }
];
