// 「每日亲子听」示例节目。所有稿件均为演示用示例，不是真实新闻；没有音频。
import { addDays, dayNumber } from "./dates";
import type { ListenTier } from "./rules";

export const WEEKDAYS = ["一", "二", "三", "四", "五", "六", "日"];

export interface Segment {
  kind: string;
  title: string;
  minutes: number;
  /** 文字稿摘录：低年级版 / 高年级版。 */
  script: Record<ListenTier, string>;
}
export interface Episode {
  id: string;
  title: string;
  hook: string;
  tags: string[];
  segments: Segment[];
  /** 听完后的亲子话题。 */
  talk: string;
  /** 延伸阅读的文章。 */
  relatedId: string;
}

const seg = (kind: string, title: string, minutes: number, low: string, high: string): Segment => ({
  kind,
  title,
  minutes,
  script: { low, high },
});
const brief = "（示例节目，文字稿略）";

export const EPISODES: Episode[] = [
  {
    id: "e18",
    title: "机器人为什么会自己绕开桌子腿？",
    hook: "从一条 AI 启蒙课的消息，聊到家里的扫地机器人",
    tags: ["看世界", "机器人", "AI"],
    segments: [
      seg(
        "今天看世界",
        "越来越多小学开设人工智能启蒙课",
        3,
        "很多学校开始上一门新课：人工智能启蒙课。同学们在课上教电脑认识猫和狗，就像教小弟弟小妹妹认图片一样。",
        "不少地区的小学把人工智能启蒙纳入课程。课堂上不讲复杂公式，而是让学生亲手“训练”一个识别图片的小模型，体会机器是怎样从例子中学习的。",
      ),
      seg(
        "一个新发现",
        "扫地机器人怎样“看见”桌子腿",
        7,
        "扫地机器人没有眼睛，但它有“小触角”——传感器。它发出一束看不见的光，光碰到桌子腿弹回来，它就知道：前面有东西，要拐弯啦！",
        "扫地机器人靠传感器测量自己和障碍物的距离，再由算法规划路线：先画出房间的地图，再决定怎样走才不重复、不遗漏。这和自动驾驶汽车的思路是相通的。",
      ),
      seg(
        "和孩子聊一句",
        "如果家里有一个机器人，你最想让它学会什么？",
        2,
        "没有标准答案。可以先听孩子说，再问一句：它要先“知道”什么，才能学会这件事？",
        "没有标准答案。可以追问：要完成这件事，机器人需要哪些传感器？哪一步最难教会它？",
      ),
      seg(
        "今日关键词",
        "传感器 · 算法",
        1,
        "传感器：机器人的“眼睛”和“触角”。算法：机器人做事的步骤。",
        "传感器负责收集信息，算法负责根据信息做决定。明天我们聊：AI 会不会“说错话”？",
      ),
    ],
    talk: "如果家里有一个机器人，你最想让它学会什么？",
    relatedId: "a12",
  },
  {
    id: "e17",
    title: "风是怎样变成电的？",
    hook: "一条新能源消息，带出风力发电的原理",
    tags: ["看世界", "科技"],
    segments: [
      seg("今天看世界", "海上的“大风车”越建越多", 3, brief, brief),
      seg("一个新发现", "叶片转一圈，能点亮多少盏灯", 6, brief, brief),
      seg("和孩子聊一句", "我们家哪些东西离不开电？", 2, brief, brief),
      seg("今日关键词", "能源 · 发电机", 1, brief, brief),
    ],
    talk: "我们家哪些东西离不开电？",
    relatedId: "a5",
  },
  {
    id: "e16",
    title: "AI 画的画，算谁画的？",
    hook: "和孩子聊聊 AI 能做什么、不能做什么",
    tags: ["AI", "看世界"],
    segments: [
      seg("今天看世界", "一场小学生 AI 绘画展", 3, brief, brief),
      seg("一个新发现", "AI 是怎样“学会”画画的", 7, brief, brief),
      seg("和孩子聊一句", "你觉得 AI 画的画，算谁画的？", 2, brief, brief),
      seg("今日关键词", "训练 · 数据", 2, brief, brief),
    ],
    talk: "你觉得 AI 画的画，算谁画的？",
    relatedId: "a2",
  },
  {
    id: "e15",
    title: "种子上太空，回来会变样吗？",
    hook: "从航天消息聊到太空育种",
    tags: ["看世界", "太空"],
    segments: [
      seg("今天看世界", "又一批种子搭上了飞船", 3, brief, brief),
      seg("一个新发现", "太空里的种子经历了什么", 7, brief, brief),
      seg("和孩子聊一句", "你想把什么带上太空？", 2, brief, brief),
      seg("今日关键词", "失重 · 育种", 1, brief, brief),
    ],
    talk: "你想把什么带上太空？",
    relatedId: "a2",
  },
  {
    id: "e14",
    title: "垃圾分类之后，它们去了哪儿？",
    hook: "一条身边的消息，一次家里的小观察",
    tags: ["看世界", "生活"],
    segments: [
      seg("今天看世界", "社区里的新回收站", 3, brief, brief),
      seg("一个新发现", "一只塑料瓶的旅行", 6, brief, brief),
      seg("和孩子聊一句", "今天我们家扔了几样东西？", 2, brief, brief),
      seg("今日关键词", "回收 · 再生", 1, brief, brief),
    ],
    talk: "今天我们家扔了几样东西？",
    relatedId: "a4",
  },
  {
    id: "e09",
    title: "机器狗为什么摔不倒？",
    hook: "专题回听：机器人是怎样保持平衡的",
    tags: ["机器人"],
    segments: [
      seg("今天看世界", "机器狗走进了科技馆", 3, brief, brief),
      seg("一个新发现", "四条腿怎样配合", 8, brief, brief),
      seg("和孩子聊一句", "你单脚能站多久？", 2, brief, brief),
      seg("今日关键词", "平衡 · 重心", 1, brief, brief),
    ],
    talk: "你单脚能站多久？为什么会晃？",
    relatedId: "a5",
  },
];

export const getEpisode = (id: string) => EPISODES.find((e) => e.id === id);
/** 节目计划时长（分钟）。原型没有音频，只用来说明每段大概多长。 */
export const episodeMinutes = (e: Episode) => e.segments.reduce((n, s) => n + s.minutes, 0);

/**
 * 某一天播哪一期：示例节目只有几期，按日期循环排期。
 * anchor 是第一次打开原型的那天，排第一期；之后每天往后排一期，所以同一个日期永远对应同一期。
 */
export function episodeOn(date: string, anchor: string): Episode | undefined {
  const n = EPISODES.length;
  if (n === 0) return undefined;
  return EPISODES[(((dayNumber(date) - dayNumber(anchor)) % n) + n) % n];
}

/** 最近几天的节目，今天排在最前。 */
export function recentEpisodes(today: string, anchor: string, days = 7): { date: string; ep: Episode }[] {
  return Array.from({ length: days }, (_, i) => addDays(today, -i)).flatMap((date) => {
    const ep = episodeOn(date, anchor);
    return ep ? [{ date, ep }] : [];
  });
}
