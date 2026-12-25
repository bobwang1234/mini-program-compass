import { createContext, useContext, useMemo, useState, type ReactNode } from "react";

import type { Level } from "./data";
import { episodeSeconds, getEpisode, TODAY } from "./listen";
import { challengeProgress, countPublished, isListened, resolveEntry, type EntryChoice, type ListenTier } from "./rules";

export type Role = "teacher" | "family";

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
  | { s: "listen"; id: string }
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
        | "teacherVerify"
        | "listenHub"
        | "listenReminder";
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
  /** 名校名师的清单，或平台编辑部的推荐清单；不填为普通老师清单。 */
  kind?: "famous" | "official";
  school?: string;
}
export interface Child {
  id: string;
  name: string;
  grade: number;
  level: Level;
  topics: string[];
  classId: string | null;
}

export type FamilyPurpose = "save" | "submit" | "join";
export const needsChildIdentity = (purpose: FamilyPurpose) => purpose === "submit" || purpose === "join";
export const familyAllowed = (s: State, purpose: FamilyPurpose) => s.familyLoggedIn && (!needsChildIdentity(purpose) || s.confirmedChildIds.includes(s.activeChildId));

export interface State {
  /** 是否已经过了“选择身份”那一页。 */
  entered: boolean;
  role: Role;
  teacherStatus: "guest" | "logged" | "verified";
  familyLoggedIn: boolean;
  confirmedChildIds: string[];
  guestGrade: number;
  nav: Record<Role, { tab: string; stack: Screen[] }>;
  favorites: string[];
  lists: ReadingList[];
  classes: ClassRoom[];
  children: Child[];
  activeChildId: string;
  done: Record<string, string[]>;
  following: string[];
  listen: ListenState;
}

/** 亲子听按家庭（账号）记录，不属于某个孩子的阅读作业。 */
export interface ListenState {
  /** 听过节目的日期（12 月的第几天）。 */
  heardDays: number[];
  heardEpisodes: string[];
  /** 每期听到第几秒。 */
  pos: Record<string, number>;
  playingId: string | null;
  /** 刚听完、等待展示亲子话题的一期。 */
  celebrate: string | null;
  speed: number;
  /** 家长手动选择的版本；为空时按当前孩子年级。 */
  tier: ListenTier | null;
  reminder: { on: boolean; time: string };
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
    entered: false,
    role: "family",
    teacherStatus: "guest",
    familyLoggedIn: false,
    confirmedChildIds: [],
    guestGrade: 3,
    nav: {
      teacher: { tab: "discover", stack: [] },
      family: { tab: "home", stack: [] },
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
        kind: "famous",
        school: "示例 · 市实验小学",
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
        kind: "famous",
        school: "示例 · 特级教师工作室",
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
        kind: "famous",
        school: "示例 · 区外国语小学",
      },
      {
        id: "l7",
        title: "本周看世界 · 时事、AI 与机器人",
        desc: "编辑部每周挑 4 篇，把新闻和新技术讲成孩子听得懂的话。",
        teacher: "知世少年编辑部",
        mine: false,
        classId: null,
        articleIds: ["a9", "a10", "a11", "a12"],
        liveIds: ["a9", "a10", "a11", "a12"],
        published: true,
        followers: 516,
        newIds: [],
        kind: "official",
      },
      {
        id: "l8",
        title: "寒假亲子共读 · 每周两篇",
        desc: "历史、太空和科技各选一点，适合晚饭后一起读。",
        teacher: "知世少年编辑部",
        mine: false,
        classId: null,
        articleIds: ["a3", "a5", "a7", "a2"],
        liveIds: ["a3", "a5", "a7", "a2"],
        published: true,
        followers: 264,
        newIds: [],
        kind: "official",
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
      { id: "ch1", name: "小满", grade: 3, level: 3, topics: ["自然", "动物", "科技"], classId: "c1" },
      { id: "ch2", name: "小禾", grade: 1, level: 1, topics: ["太空"], classId: null },
    ],
    activeChildId: "ch1",
    done: { ch1: ["a1"], ch2: [] },
    following: ["l2"],
    listen: {
      heardDays: [],
      heardEpisodes: [],
      pos: {},
      playingId: null,
      celebrate: null,
      speed: 1,
      tier: null,
      reminder: { on: false, time: "7:10" },
    },
  };
}

// ---------- 派生数据 ----------

const FALLBACK_CHILD: Child = { id: "none", name: "孩子", grade: 1, level: 1, topics: [], classId: null };
export const activeChild = (s: State): Child =>
  s.role === "family" && !s.familyLoggedIn ? { id: "guest", name: "孩子", grade: s.guestGrade, level: s.guestGrade as Level, topics: [], classId: null } : s.children.find((c) => c.id === s.activeChildId) ?? s.children[0] ?? FALLBACK_CHILD;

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
  return { cls, lists, articleIds, done, total, ...progress, used };
}

export function inClassList(s: State, child: Child, articleId: string): boolean {
  if (!child.classId) return false;
  return classLists(s, child.classId).some((l) => l.liveIds.includes(articleId));
}

/** 选完身份后进入对应的一端；“随便逛逛”以游客身份进家庭端。 */
export function enterApp(s: State, choice: EntryChoice): State {
  const { role, loggedIn } = resolveEntry(choice);
  const base: State = { ...s, entered: true, role, nav: { ...s.nav, [role]: { tab: role === "teacher" ? "discover" : "home", stack: [] } } };
  if (role === "teacher") return { ...base, teacherStatus: s.teacherStatus === "guest" ? "logged" : s.teacherStatus };
  return loggedIn ? loginFamily(base, "", false) : base;
}

/** 登录只绑定当前体验，不把游客记录写进已有示例学生。 */
export function loginFamily(s: State, name: string, confirmIdentity: boolean): State {
  const id = s.familyLoggedIn ? s.activeChildId : "family-child";
  const child: Child = { id, name: name.trim() || "孩子", grade: s.guestGrade, level: s.guestGrade as Level, topics: [], classId: null };
  return { ...s, familyLoggedIn: true, activeChildId: id,
    children: s.familyLoggedIn ? s.children.map((c) => c.id === id && confirmIdentity ? { ...c, name: name.trim() } : c) : [...s.children.filter((c) => c.id !== id), child],
    confirmedChildIds: confirmIdentity ? [...new Set([...s.confirmedChildIds, id])] : s.confirmedChildIds,
    done: { ...s.done, [id]: s.done[id] ?? s.done["guest"] ?? [] },
  };
}

export function recordFamilyRead(s: State, articleId: string, listId: string | null): State {
  if (!familyAllowed(s, listId ? "submit" : "save")) return s;
  const child = activeChild(s);
  const list = listId ? s.lists.find((l) => l.id === listId) : undefined;
  const classId = list?.classId ?? child.classId;
  return { ...s,
    done: { ...s.done, [child.id]: [...new Set([...childDone(s, child.id), articleId])] },
    children: s.children.map((c) => c.id === child.id ? { ...c, classId } : c),
    classes: s.classes.map((c) => c.id === classId && !c.members.some((m) => m.childId === child.id)
      ? { ...c, members: [...c.members, { id: `member-${child.id}`, name: child.name, remark: "", level: child.level, done: [], acc: [70, 60, 60], childId: child.id }] } : c),
  };
}

// ---------- 亲子听 ----------

/** 跳到某一秒。听到大部分即记“今天一起听过”；只写收听记录，不改任何孩子的阅读完成记录。 */
export function seekListen(s: State, id: string, to: number): State {
  const ep = getEpisode(id);
  if (!ep) return s;
  const total = episodeSeconds(ep);
  const pos = Math.min(total, Math.max(0, to));
  const L = s.listen;
  const heard = isListened(pos, total);
  const ended = pos >= total;
  const wasEnded = (L.pos[id] ?? 0) >= total;
  return {
    ...s,
    listen: {
      ...L,
      pos: { ...L.pos, [id]: pos },
      playingId: ended && L.playingId === id ? null : L.playingId,
      heardEpisodes: heard ? [...new Set([...L.heardEpisodes, id])] : L.heardEpisodes,
      heardDays: heard ? [...new Set([...L.heardDays, TODAY])] : L.heardDays,
      celebrate: ended && !wasEnded ? id : L.celebrate,
    },
  };
}

/** 播放中每走一步前进若干秒。 */
export function tickListen(s: State, seconds: number): State {
  const id = s.listen.playingId;
  if (!id) return s;
  return seekListen(s, id, (s.listen.pos[id] ?? 0) + seconds);
}

/** 播放 / 暂停；已听完的一期再点播放时从头开始。 */
export function toggleListen(s: State, id: string): State {
  const ep = getEpisode(id);
  if (!ep) return s;
  if (s.listen.playingId === id) return { ...s, listen: { ...s.listen, playingId: null } };
  const atEnd = (s.listen.pos[id] ?? 0) >= episodeSeconds(ep);
  return {
    ...s,
    listen: {
      ...s.listen,
      playingId: id,
      pos: atEnd ? { ...s.listen.pos, [id]: 0 } : s.listen.pos,
    },
  };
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
  familyGate: { purpose: FamilyPurpose; next: () => void } | null;
  familyAction: (purpose: FamilyPurpose, next: () => void) => void;
  completeFamily: (name: string) => void;
  cancelFamily: () => void;
}

const Ctx = createContext<Api | null>(null);

export function ProtoProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>(initialState);
  const [familyGate, setFamilyGate] = useState<{ purpose: FamilyPurpose; next: () => void } | null>(null);
  const api = useMemo<Api>(() => {
    const nav = (s: State, fn: (n: { tab: string; stack: Screen[] }) => { tab: string; stack: Screen[] }) => ({
      ...s,
      nav: { ...s.nav, [s.role]: fn(s.nav[s.role]) },
    });
    return {
      state,
      familyGate,
      familyAction: (purpose, next) => { if (familyAllowed(state, purpose)) next(); else setFamilyGate({ purpose, next }); },
      cancelFamily: () => setFamilyGate(null),
      completeFamily: (name) => {
        if (!familyGate || (needsChildIdentity(familyGate.purpose) && !name.trim())) return;
        setState((s) => loginFamily(s, name, needsChildIdentity(familyGate.purpose)));
        setFamilyGate(null);
        familyGate.next();
      },
      update: (fn) => setState(fn),
      setRole: (role) => setState((s) => ({ ...s, role, entered: true })),
      setTab: (tab) => setState((s) => nav(s, () => ({ tab, stack: [] }))),
      push: (screen) => setState((s) => nav(s, (n) => ({ ...n, stack: [...n.stack, screen] }))),
      pop: () => setState((s) => nav(s, (n) => ({ ...n, stack: n.stack.slice(0, -1) }))),
      replace: (screen) =>
        setState((s) => nav(s, (n) => ({ ...n, stack: [...n.stack.slice(0, -1), screen] }))),
      jump: (role, tab, stack) =>
        setState((s) => ({ ...s, role, entered: true, nav: { ...s.nav, [role]: { tab, stack } } })),
      reset: () => { setState(initialState()); setFamilyGate(null); },
    };
  }, [state, familyGate]);
  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}

export function useProto(): Api {
  const api = useContext(Ctx);
  if (!api) throw new Error("useProto must be used inside ProtoProvider");
  return api;
}
