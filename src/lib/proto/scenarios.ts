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
  { group: "每日亲子听", label: "本周收听与往期回听", tab: "home", stack: [{ s: "listenHub" }] },
  { group: "每日亲子听", label: "设置每天提醒", tab: "home", stack: [{ s: "listenReminder" }] },
  { group: "阅读学习", label: "为孩子推荐 · 自主选读", tab: "home", stack: [] },
  { group: "阅读学习", label: "读文章 · 答读后题", tab: "home", stack: [art("a6")] },
  { group: "阅读学习", label: "读完一份阅读清单", tab: "plaza", stack: [{ s: "list", id: "l1" }] },
  { group: "清单广场", label: "关注 · 名师 · 推荐 · 信息流", tab: "plaza", stack: [] },
  { group: "清单广场", label: "关注阅读清单", tab: "plaza", stack: [{ s: "list", id: "l3" }] },
  { group: "清单广场", label: "查看关注的清单", tab: "me", stack: [{ s: "following" }] },
  { group: "成长关注", label: "管理孩子档案", tab: "me", stack: [{ s: "profiles" }] },
  { group: "成长关注", label: "查看历史阅读记录", tab: "me", stack: [{ s: "history" }] },
  { group: "成长关注", label: "查看成长报告", tab: "me", stack: [{ s: "growth" }] },
  { group: "内容分享", label: "分享文章", tab: "home", stack: [art("a1")] },
  { group: "内容分享", label: "分享阅读成果", tab: "me", stack: [{ s: "shareAchievement" }] },
];
