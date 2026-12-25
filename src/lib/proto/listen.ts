// 「每日亲子听」示例节目。所有稿件均为演示用示例，不是真实新闻。
import type { ListenTier } from "./rules";

/** 演示用的“今天”：2026 年 12 月 18 日，周五；本周一为 14 日。 */
export const TODAY = 18;
export const WEEK_START = 14;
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
  no: number;
  /** 12 月的第几天。 */
  day: number;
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
    no: 48,
    day: 18,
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
    no: 47,
    day: 17,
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
    no: 46,
    day: 16,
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
    no: 45,
    day: 15,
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
    no: 44,
    day: 14,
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
    no: 41,
    day: 9,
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
export const todayEpisode = (): Episode | undefined => EPISODES.find((e) => e.day === TODAY);
export const episodeMinutes = (e: Episode) => e.segments.reduce((n, s) => n + s.minutes, 0);
export const episodeSeconds = (e: Episode) => episodeMinutes(e) * 60;
export const dateLabel = (day: number) => `12月${day}日`;

/** 当前播放到第几段。 */
export function segmentAt(e: Episode, seconds: number): number {
  let end = 0;
  for (let i = 0; i < e.segments.length; i++) {
    end += (e.segments[i]?.minutes ?? 0) * 60;
    if (seconds < end) return i;
  }
  return Math.max(0, e.segments.length - 1);
}
/** 某一段的起始秒数。 */
export function segmentStart(e: Episode, index: number): number {
  return e.segments.slice(0, index).reduce((n, s) => n + s.minutes * 60, 0);
}
