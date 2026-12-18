import { createContext, useContext, useMemo, useState, type ReactNode } from "react";

import type { Level } from "./data";
import { challengeProgress, countPublished, monthlyQuota, readAccess, type Access } from "./rules";

export type Role = "teacher" | "parent" | "child";

export type Screen =
  | { s: "article"; id: string; listId: string | null; guide: boolean; auto: boolean }
  | { s: "list"; id: string }
  | { s: "listEdit"; id: string }
  | { s: "listDone"; id: string }
  | { s: "class"; id: string }
  | { s: "members"; id: string }
  | { s: "invite"; id: string }
  | { s: "challenge"; id: string }
  | { s: "taskStats"; classId: string; listId: string }
  | { s: "classReport"; id: string }
  | { s: "studentReport"; classId: string; studentId: string }
  | { s: "profileEdit"; id: string | null }
  | {
      s:
        | "favorites"
        | "following"
        | "plaza"
        | "assessment"
        | "growth"
        | "profiles"
        | "joinClass"
        | "history"
        | "shareAchievement"
        | "trial"
        | "login"
        | "teacherVerify";
    };

export const art = (id: string, listId: string | null = null, guide = false, auto = false): Screen => ({
  s: "article",
  id,
  listId,
  guide,
  auto,
});

export interface Member {
  id: string;
  name: string;
  remark: string;
  level: Level;
  done: string[];
  acc: [number, number, number];
  childId: string | null;
}
export interface ClassRoom {
  id: string;
  name: string;
  grade: number;
  code: string;
  /** 本月更早已发布的篇数（示例数据）。 */
  prior: number;
  members: Member[];
}
export interface ReadingList {
  id: string;
  title: string;
  desc: string;
  teacher: string;
  mine: boolean;
  classId: string | null;
  /** 老师正在编辑的内容。 */
  articleIds: string[];
  /** 已发布、读者能看到的内容。 */
  liveIds: string[];
  published: boolean;
  followers: number;
  newIds: string[];
}
export interface Child {
  id: string;
  name: string;
  grade: number;
  level: Level;
  topics: string[];
  classId: string | null;
}

export interface State {
  role: Role;
  teacherStatus: "guest" | "logged" | "verified";
  teacherPromptSeen: boolean;
  nav: Record<Role, { tab: string; stack: Screen[] }>;
  favorites: string[];
  lists: ReadingList[];
  classes: ClassRoom[];
  children: Child[];
  activeChildId: string;
  done: Record<string, string[]>;
  following: string[];
  isMember: boolean;
  bonusReads: number;
  /** 本月已用掉的免费自选文章。 */
  selfReads: string[];
}

const m = (
  id: string,
  name: string,
  level: Level,
  done: string[],
  acc: [number, number, number],
  childId: string | null = null,
): Member => ({ id, name, remark: "", level, done, acc, childId });

export function initialState(): State {
  return {
    role: "teacher",
    teacherStatus: "guest",
    teacherPromptSeen: false,
    nav: {
      teacher: { tab: "discover", stack: [] },
      parent: { tab: "family", stack: [] },
      child: { tab: "home", stack: [] },
    },
    favorites: ["a3"],
    lists: [
      {
        id: "l1",
        title: "第七单元 · 走进自然",
        desc: "配合课文《大自然的声音》，从动物、天气到海洋，读一读身边的自然。",
        teacher: "王老师",
        mine: true,
        classId: "c1",
        articleIds: ["a1", "a6", "a8", "a4"],
        liveIds: ["a1", "a6", "a8", "a4"],
        published: true,
        followers: 36,
        newIds: [],
      },
      {
        id: "l5",
        title: "寒假科普阅读",
        desc: "假期每周两篇，科技和太空主题。",
        teacher: "王老师",
        mine: true,
        classId: null,
        articleIds: ["a2", "a5"],
        liveIds: [],
        published: false,
        followers: 0,
        newIds: [],
      },
      {
        id: "l6",
        title: "一年级 · 小问题大发现",
        desc: "短短的文章，回答孩子最爱问的“为什么”。",
        teacher: "王老师",
        mine: true,
        classId: "c2",
        articleIds: ["a5", "a2"],
        liveIds: ["a5", "a2"],
        published: true,
        followers: 12,
        newIds: [],
      },
      {
        id: "l2",
        title: "跟着课本看历史",
        desc: "四年级上册延伸阅读，每周更新。",
        teacher: "李老师",
        mine: false,
        classId: null,
        articleIds: ["a3", "a7"],
        liveIds: ["a3", "a7"],
        published: true,
        followers: 128,
        newIds: ["a7"],
      },
      {
        id: "l3",
        title: "科学小问号",
        desc: "为爱提问的孩子准备的科普清单。",
        teacher: "陈老师",
        mine: false,
        classId: null,
        articleIds: ["a2", "a5", "a8"],
        liveIds: ["a2", "a5", "a8"],
        published: true,
        followers: 342,
        newIds: [],
      },
      {
        id: "l4",
        title: "每周一读 · 生活观察",
        desc: "从生活小事里读出大道理。",
        teacher: "周老师",
        mine: false,
        classId: null,
        articleIds: ["a4", "a6"],
        liveIds: ["a4", "a6"],
        published: true,
        followers: 87,
        newIds: [],
      },
    ],
    classes: [
      {
        id: "c1",
        name: "三年级二班",
        grade: 3,
        code: "RD3K7P",
        prior: 6,
        members: [
          m("s1", "小满", 3, [], [82, 70, 66], "ch1"),
          m("s2", "林一诺", 4, ["a1", "a6", "a8", "a4"], [95, 84, 88]),
          m("s3", "陈子墨", 3, ["a1", "a6", "a8", "a4"], [88, 72, 70]),
          m("s4", "张雨桐", 4, ["a1", "a6", "a8", "a4"], [92, 80, 76]),
          m("s5", "王浩然", 3, ["a1", "a6", "a8", "a4"], [85, 66, 72]),
          m("s6", "刘思远", 2, ["a1", "a6", "a8"], [74, 52, 58]),
          m("s7", "赵可欣", 3, ["a1", "a6"], [80, 64, 62]),
          m("s8", "孙嘉禾", 2, ["a1"], [70, 48, 55]),
        ],
      },
      {
        id: "c2",
        name: "一年级三班",
        grade: 1,
        code: "RD8M2Q",
        prior: 0,
        members: [
          m("s9", "周乐乐", 1, ["a5"], [78, 60, 64]),
          m("s10", "吴小北", 1, ["a5", "a2"], [84, 66, 70]),
          m("s11", "郑安安", 2, [], [72, 58, 60]),
        ],
      },
    ],
    children: [
      { id: "ch1", name: "小满", grade: 3, level: 3, topics: ["自然", "动物"], classId: "c1" },
      { id: "ch2", name: "小禾", grade: 1, level: 1, topics: ["太空"], classId: null },
    ],
    activeChildId: "ch1",
    done: { ch1: ["a1"], ch2: [] },
    following: ["l2"],
    isMember: false,
    bonusReads: 0,
    selfReads: ["earlier-1"],
  };
}

// ---------- 派生数据 ----------

const FALLBACK_CHILD: Child = { id: "none", name: "孩子", grade: 1, level: 1, topics: [], classId: null };
export const activeChild = (s: State): Child =>
  s.children.find((c) => c.id === s.activeChildId) ?? s.children[0] ?? FALLBACK_CHILD;

export const childDone = (s: State, childId: string): string[] => s.done[childId] ?? [];
export const memberDone = (s: State, mem: Member): string[] =>
  mem.childId ? childDone(s, mem.childId) : mem.done;

export const classLists = (s: State, classId: string) =>
  s.lists.filter((l) => l.published && l.classId === classId);

export function classStats(s: State, classId: string) {
  const cls = s.classes.find((c) => c.id === classId);
  const lists = classLists(s, classId);
  const articleIds = [...new Set(lists.flatMap((l) => l.liveIds))];
  const members = cls?.members ?? [];
  const done = members.reduce(
    (n, mem) => n + memberDone(s, mem).filter((a) => articleIds.includes(a)).length,
    0,
  );
  const total = members.length * articleIds.length;
  const progress = challengeProgress(done, total);
  const used = (cls?.prior ?? 0) + countPublished(articleIds);
  const quota = monthlyQuota(progress.met);
  return { cls, lists, articleIds, done, total, ...progress, used, quota, remaining: Math.max(0, quota - used) };
}

export function inClassList(s: State, child: Child, articleId: string): boolean {
  if (!child.classId) return false;
  return classLists(s, child.classId).some((l) => l.liveIds.includes(articleId));
}

export function accessFor(s: State, articleId: string): Access {
  return readAccess({
    role: s.role,
    teacherVerified: s.teacherStatus === "verified",
    inClassList: inClassList(s, activeChild(s), articleId),
    isMember: s.isMember,
    alreadyOpened: s.selfReads.includes(articleId),
    selfReadsUsed: s.selfReads.length,
    bonusReads: s.bonusReads,
  });
}

// ---------- 上下文 ----------

interface Api {
  state: State;
  update: (fn: (s: State) => State) => void;
  setRole: (role: Role) => void;
  setTab: (tab: string) => void;
  push: (screen: Screen) => void;
  pop: () => void;
  replace: (screen: Screen) => void;
  jump: (role: Role, tab: string, stack: Screen[]) => void;
  reset: () => void;
}

const Ctx = createContext<Api | null>(null);

export function ProtoProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>(initialState);
  const api = useMemo<Api>(() => {
    const nav = (s: State, fn: (n: { tab: string; stack: Screen[] }) => { tab: string; stack: Screen[] }) => ({
      ...s,
      nav: { ...s.nav, [s.role]: fn(s.nav[s.role]) },
    });
    return {
      state,
      update: (fn) => setState(fn),
      setRole: (role) => setState((s) => ({ ...s, role })),
      setTab: (tab) => setState((s) => nav(s, () => ({ tab, stack: [] }))),
      push: (screen) => setState((s) => nav(s, (n) => ({ ...n, stack: [...n.stack, screen] }))),
      pop: () => setState((s) => nav(s, (n) => ({ ...n, stack: n.stack.slice(0, -1) }))),
      replace: (screen) =>
        setState((s) => nav(s, (n) => ({ ...n, stack: [...n.stack.slice(0, -1), screen] }))),
      jump: (role, tab, stack) =>
        setState((s) => ({ ...s, role, nav: { ...s.nav, [role]: { tab, stack } } })),
      reset: () => setState(initialState()),
    };
  }, [state]);
  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}

export function useProto(): Api {
  const api = useContext(Ctx);
  if (!api) throw new Error("useProto must be used inside ProtoProvider");
  return api;
}
