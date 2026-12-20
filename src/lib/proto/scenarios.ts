import { art, type Role, type Screen, type State } from "./store";

export interface Scenario {
  group: string;
  label: string;
  tab: string;
  stack: Screen[];
  /** 进入场景前先把示例状态调到位。 */
  prepare?: (s: State) => State;
}

export const ROLE_LABEL: Record<Role, string> = { teacher: "教师端", family: "家庭端（家长和孩子）" };

export const SCENARIOS: Record<Role, Scenario[]> = {
  teacher: [
    { group: "首次使用", label: "体验分级阅读", tab: "discover", stack: [{ s: "trial" }] },
    { group: "教学选材", label: "浏览文章", tab: "discover", stack: [] },
    { group: "教学选材", label: "收藏文章", tab: "me", stack: [{ s: "favorites" }] },
    { group: "教学选材", label: "课堂展示（导出 PDF）", tab: "discover", stack: [art("a1")] },
    { group: "阅读任务", label: "发布阅读清单", tab: "lists", stack: [{ s: "listEdit", id: "l5" }] },
    { group: "阅读任务", label: "采用推荐清单", tab: "lists", stack: [] },
    { group: "阅读任务", label: "管理阅读清单", tab: "lists", stack: [] },
    { group: "阅读任务", label: "更新阅读清单", tab: "lists", stack: [{ s: "listEdit", id: "l1" }] },
    { group: "阅读任务", label: "查看班级阅读挑战", tab: "classes", stack: [{ s: "challenge", id: "c1" }] },
    { group: "班级管理", label: "创建 / 管理班级", tab: "classes", stack: [] },
    { group: "班级管理", label: "邀请入班", tab: "classes", stack: [{ s: "invite", id: "c1" }] },
    { group: "班级管理", label: "管理班级成员", tab: "classes", stack: [{ s: "members", id: "c1" }] },
    {
      group: "学情分析",
      label: "查看任务完成情况",
      tab: "classes",
      stack: [{ s: "taskStats", classId: "c1", listId: "l1" }],
    },
    { group: "学情分析", label: "查看班级学情", tab: "classes", stack: [{ s: "classReport", id: "c1" }] },
    {
      group: "学情分析",
      label: "查看学生学情",
      tab: "classes",
      stack: [{ s: "studentReport", classId: "c1", studentId: "s6" }],
    },
  ],
  family: [
    { group: "首次使用", label: "游客首次打开 · 先读先听", tab: "home", stack: [], prepare: (s) => ({ ...s, familyLoggedIn: false, confirmedChildIds: [], selfReads: [], isMember: false, bonusReads: 0, listen: { ...s.listen, heardDays: [], heardEpisodes: [], pos: {}, playingId: null, celebrate: null } }) },
    { group: "首次使用", label: "老师分享 · 直接读作业", tab: "home", stack: [{ s: "list", id: "l1" }], prepare: (s) => ({ ...s, familyLoggedIn: false, confirmedChildIds: [] }) },
    { group: "每日亲子听", label: "播放今日亲子听", tab: "home", stack: [{ s: "listen", id: "e18" }] },
    { group: "每日亲子听", label: "本周收听与往期回听", tab: "listen", stack: [] },
    { group: "每日亲子听", label: "连听奖励", tab: "listen", stack: [] },
    { group: "每日亲子听", label: "设置每天提醒", tab: "listen", stack: [{ s: "listenReminder" }] },
    { group: "每日亲子听", label: "往期专题解锁", tab: "listen", stack: [{ s: "listen", id: "e09" }] },
    { group: "首次使用", label: "保存进度 · 轻登录", tab: "me", stack: [{ s: "login" }] },
    { group: "可选完善", label: "阅读测评", tab: "home", stack: [{ s: "assessment" }] },
    { group: "首次使用", label: "加入班级", tab: "me", stack: [{ s: "joinClass" }] },
    { group: "阅读学习", label: "完成阅读清单", tab: "home", stack: [{ s: "list", id: "l1" }] },
    { group: "阅读学习", label: "为孩子推荐 · 自主选读", tab: "home", stack: [] },
    {
      group: "免费额度与付费",
      label: "读到付费拦截",
      tab: "home",
      stack: [art("a12")],
      prepare: (s) => ({ ...s, familyLoggedIn: true, isMember: false, bonusReads: 0, selfReads: ["earlier-1", "earlier-2", "a11"] }),
    },
    { group: "免费额度与付费", label: "会员与邀请解锁", tab: "me", stack: [{ s: "member" }] },
    { group: "阅读学习", label: "听文章音频", tab: "home", stack: [art("a6")] },
    { group: "清单发现与关注", label: "浏览阅读清单", tab: "plaza", stack: [] },
    { group: "清单发现与关注", label: "关注阅读清单", tab: "plaza", stack: [{ s: "list", id: "l3" }] },
    { group: "清单发现与关注", label: "查看关注的清单", tab: "me", stack: [{ s: "following" }] },
    { group: "成长关注", label: "管理孩子档案", tab: "me", stack: [{ s: "profiles" }] },
    { group: "成长关注", label: "查看历史阅读记录", tab: "me", stack: [{ s: "history" }] },
    { group: "成长关注", label: "查看成长报告", tab: "me", stack: [{ s: "growth" }] },
    { group: "成长关注", label: "参与班级阅读挑战", tab: "me", stack: [{ s: "challenge", id: "c1" }] },
    { group: "内容分享", label: "分享文章", tab: "home", stack: [art("a1")] },
    { group: "内容分享", label: "分享阅读成果", tab: "me", stack: [{ s: "shareAchievement" }] },
  ],
};
