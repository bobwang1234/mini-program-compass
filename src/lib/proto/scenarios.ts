import { art, type Screen, type State } from "./store";

export interface Scenario {
  group: string;
  label: string;
  tab: string;
  stack: Screen[];
  /** 进入场景前先把示例状态调到位。 */
  prepare?: (s: State) => State;
}

const asGuest = (s: State): State => ({ ...s, loggedIn: false });

export const SCENARIOS: Scenario[] = [
  { group: "首次使用", label: "首次打开 · 不登录先读先听", tab: "home", stack: [], prepare: (s) => ({ ...asGuest(s), listen: { ...s.listen, heardDays: [], heardEpisodes: [], pos: {}, playingId: null, celebrate: null } }) },
  { group: "首次使用", label: "保存进度 · 轻登录", tab: "me", stack: [{ s: "login" }] },
  { group: "首次使用", label: "选择年级 · 挑战更高等级", tab: "home", stack: [{ s: "gradeSetup" }] },
  { group: "每日亲子听", label: "播放今日亲子听", tab: "home", stack: [{ s: "listen", id: "e18" }] },
  { group: "每日亲子听", label: "收听记录与往期回听", tab: "home", stack: [{ s: "listenHub" }] },
  { group: "每日亲子听", label: "设置每天提醒", tab: "home", stack: [{ s: "listenReminder" }] },
  { group: "阅读学习", label: "首页 · 听完读一篇、聊一句", tab: "home", stack: [] },
  { group: "阅读学习", label: "读文章 · 想一想（可选）", tab: "home", stack: [art("a6")] },
  { group: "阅读清单", label: "全部清单 · 搜索", tab: "home", stack: [{ s: "plaza" }] },
  { group: "阅读清单", label: "关注一份名师清单", tab: "home", stack: [{ s: "plaza" }, { s: "list", id: "l3" }] },
  { group: "阅读清单", label: "读完一份阅读清单", tab: "home", stack: [{ s: "plaza" }, { s: "list", id: "l1" }] },
  { group: "阅读清单", label: "查看关注的清单", tab: "me", stack: [{ s: "following" }] },
  { group: "我的", label: "管理孩子档案", tab: "me", stack: [{ s: "profiles" }] },
  { group: "我的", label: "阅读与收听记录", tab: "me", stack: [{ s: "history" }] },
  { group: "内容分享", label: "分享文章", tab: "home", stack: [art("a1")] },
];
