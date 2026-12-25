import { art, login, type Screen, type State } from "./store";

export interface Scenario {
  group: string;
  label: string;
  tab: string;
  /** 场景要打开的页面；节目页需要今天的日期。 */
  stack: (today: string) => Screen[];
  /** 进入场景前先把状态调到位。 */
  prepare?: (s: State) => State;
}

export const SCENARIOS: Scenario[] = [
  { group: "每天一次", label: "首页 · 听—读—聊—探索", tab: "home", stack: () => [] },
  { group: "每天一次", label: "今日亲子听 · 文字稿", tab: "home", stack: (today) => [{ s: "listen", date: today }] },
  { group: "每天一次", label: "读文章 · 想一想（可选）", tab: "home", stack: () => [art("a6")] },
  { group: "我的", label: "选择年级 · 挑战更高等级", tab: "me", stack: () => [{ s: "gradeSetup" }] },
  { group: "我的", label: "阅读与收听记录", tab: "me", stack: () => [{ s: "history" }] },
  { group: "我的", label: "登录与保存说明", tab: "me", stack: () => [{ s: "login" }] },
  { group: "我的", label: "孩子档案（先模拟登录）", tab: "me", stack: () => [{ s: "profiles" }], prepare: login },
];
