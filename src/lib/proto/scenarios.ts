import { art, type Role, type Screen } from "./store";

export interface Scenario {
  group: string;
  label: string;
  tab: string;
  stack: Screen[];
}

export const ROLE_LABEL: Record<Role, string> = { teacher: "教师端", parent: "家长端", child: "孩子端" };

export const SCENARIOS: Record<Role, Scenario[]> = {
  teacher: [
    { group: "首次使用", label: "体验分级阅读", tab: "discover", stack: [{ s: "trial" }] },
    { group: "教学选材", label: "浏览文章", tab: "discover", stack: [] },
    { group: "教学选材", label: "收藏文章", tab: "me", stack: [{ s: "favorites" }] },
    { group: "教学选材", label: "课堂展示（导出 PDF）", tab: "discover", stack: [art("a1")] },
    { group: "阅读任务", label: "发布阅读清单", tab: "lists", stack: [{ s: "listEdit", id: "l5" }] },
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
  child: [
    { group: "首次使用", label: "阅读测评", tab: "home", stack: [{ s: "assessment" }] },
    { group: "阅读学习", label: "完成阅读清单", tab: "home", stack: [{ s: "list", id: "l1" }] },
    { group: "阅读学习", label: "自主选读", tab: "home", stack: [] },
    { group: "清单发现与关注", label: "浏览阅读清单", tab: "plaza", stack: [] },
    { group: "清单发现与关注", label: "关注阅读清单", tab: "plaza", stack: [{ s: "list", id: "l3" }] },
    { group: "清单发现与关注", label: "查看关注的清单", tab: "me", stack: [{ s: "following" }] },
    { group: "成长与激励", label: "查看成长", tab: "me", stack: [{ s: "growth" }] },
    { group: "成长与激励", label: "参与班级阅读挑战", tab: "me", stack: [{ s: "challenge", id: "c1" }] },
  ],
  parent: [
    { group: "首次使用", label: "创建孩子档案", tab: "family", stack: [{ s: "login" }] },
    { group: "首次使用", label: "加入班级", tab: "family", stack: [{ s: "joinClass" }] },
    { group: "管理孩子档案", label: "管理孩子档案", tab: "family", stack: [{ s: "profiles" }] },
    { group: "成长关注", label: "查看阅读清单", tab: "family", stack: [{ s: "list", id: "l1" }] },
    { group: "成长关注", label: "查看历史阅读记录", tab: "family", stack: [{ s: "history" }] },
    { group: "成长关注", label: "查看成长报告", tab: "family", stack: [{ s: "growth" }] },
    { group: "内容阅读与收听", label: "播放音频", tab: "discover", stack: [art("a6")] },
    { group: "内容阅读与收听", label: "浏览文章", tab: "discover", stack: [] },
    { group: "内容阅读与收听", label: "浏览阅读清单", tab: "plaza", stack: [] },
    { group: "内容阅读与收听", label: "关注阅读清单", tab: "me", stack: [{ s: "following" }] },
    { group: "内容分享", label: "分享文章", tab: "discover", stack: [art("a1")] },
    { group: "内容分享", label: "分享阅读成果", tab: "family", stack: [{ s: "shareAchievement" }] },
  ],
};
