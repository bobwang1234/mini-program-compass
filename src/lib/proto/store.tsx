import { createContext, useContext, useMemo, useState, type ReactNode } from "react";

import { toLevel, type Level } from "./data";
import { episodeSeconds, getEpisode, TODAY } from "./listen";
import { isListened, type ListenTier } from "./rules";

export type Screen =
  | { s: "article"; id: string; listId: string | null; auto: boolean }
  | { s: "list"; id: string }
  | { s: "listDone"; id: string }
  | { s: "profileEdit"; id: string | null }
  | { s: "listen"; id: string }
  | {
      s:
        | "following"
        | "gradeSetup"
        | "growth"
        | "profiles"
        | "history"
        | "shareAchievement"
        | "login"
        | "listenHub"
        | "listenReminder";
    };

export const art = (id: string, listId: string | null = null, auto = false): Screen => ({ s: "article", id, listId, auto });

/** 平台编辑部整理的阅读清单；产品里没有老师角色，也没有班级和作业。 */
export interface ReadingList {
  id: string;
  title: string;
  desc: string;
  /** 清单署名：编辑部，或一位名师。 */
  by: string;
  /** 名师清单才有：署名老师所在的学校或称号。名师只是内容署名，不是产品里的角色。 */
  school?: string;
  articleIds: string[];
  followers: number;
  newIds: string[];
}
export interface Child {
  id: string;
  name: string;
  grade: number;
  level: Level;
  topics: string[];
}

export interface State {
  loggedIn: boolean;
  guestGrade: number;
  nav: { tab: string; stack: Screen[] };
  lists: ReadingList[];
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

const EDITOR = "知世少年编辑部";
const list = (id: string, title: string, desc: string, articleIds: string[], followers: number, newIds: string[] = []): ReadingList => ({
  id, title, desc, by: EDITOR, articleIds, followers, newIds,
});
const famous = (l: ReadingList, by: string, school: string): ReadingList => ({ ...l, by, school });

export function initialState(): State {
  return {
    loggedIn: false,
    guestGrade: 3,
    nav: { tab: "home", stack: [] },
    lists: [
      list("l7", "本周看世界 · 时事、AI 与机器人", "每周挑 4 篇，把新闻和新技术讲成孩子听得懂的话。", ["a9", "a10", "a11", "a12"], 516),
      famous(list("l3", "科学小问号", "为爱提问的孩子准备的科普清单。", ["a2", "a5", "a8"], 342), "陈老师", "示例 · 特级教师工作室"),
      list("l8", "寒假亲子共读 · 每周两篇", "历史、太空和科技各选一点，适合晚饭后一起读。", ["a3", "a5", "a7", "a2"], 264),
      list("l1", "走进自然", "从动物、天气到海洋，读一读身边的自然。", ["a1", "a6", "a8", "a4"], 176),
      famous(list("l2", "跟着课本看历史", "配合课本的延伸阅读，每周更新。", ["a3", "a7"], 128, ["a7"]), "李老师", "示例 · 市实验小学"),
      famous(list("l4", "每周一读 · 生活观察", "从生活小事里读出大道理。", ["a4", "a6"], 87), "周老师", "示例 · 区外国语小学"),
    ],
    children: [
      { id: "ch1", name: "小满", grade: 3, level: 3, topics: ["自然", "动物", "科技"] },
      { id: "ch2", name: "小禾", grade: 1, level: 1, topics: ["太空"] },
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

const FALLBACK_CHILD: Child = { id: "none", name: "孩子", grade: 1, level: 1, topics: [] };
/** 没登录时用临时的游客档案，只带年级，不认领任何已有的孩子。 */
export const activeChild = (s: State): Child =>
  !s.loggedIn
    ? { id: "guest", name: "孩子", grade: s.guestGrade, level: toLevel(s.guestGrade), topics: [] }
    : s.children.find((c) => c.id === s.activeChildId) ?? s.children[0] ?? FALLBACK_CHILD;

/** 所在年级决定默认阅读等级；单篇挑战不会修改档案。 */
export function setReadingGrade(s: State, grade: number): State {
  const level = toLevel(grade);
  if (!s.loggedIn) return { ...s, guestGrade: level };
  const child = activeChild(s);
  return { ...s, children: s.children.map((c) => c.id === child.id ? { ...c, grade: level, level } : c) };
}

export const childDone = (s: State, childId: string): string[] => s.done[childId] ?? [];

/** 登录只绑定当前体验：新建一个孩子档案，不把记录写进已有的示例孩子。 */
export function login(s: State): State {
  if (s.loggedIn) return s;
  const id = "family-child";
  const child: Child = { id, name: "孩子", grade: s.guestGrade, level: toLevel(s.guestGrade), topics: [] };
  return {
    ...s,
    loggedIn: true,
    activeChildId: id,
    children: [...s.children.filter((c) => c.id !== id), child],
    done: { ...s.done, [id]: s.done[id] ?? [] },
  };
}

/** 读完一篇：只有登录后才写入当前孩子的阅读记录。 */
export function recordRead(s: State, articleId: string): State {
  if (!s.loggedIn) return s;
  const child = activeChild(s);
  return { ...s, done: { ...s.done, [child.id]: [...new Set([...childDone(s, child.id), articleId])] } };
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
  setTab: (tab: string) => void;
  push: (screen: Screen) => void;
  pop: () => void;
  replace: (screen: Screen) => void;
  jump: (tab: string, stack: Screen[]) => void;
  reset: () => void;
  /** 等待登录后继续的动作；为空表示没有弹出登录层。 */
  loginGate: { next: () => void } | null;
  /** 需要保存记录的动作：已登录直接做，没登录先弹可关闭的登录层。 */
  requireLogin: (next: () => void) => void;
  completeLogin: () => void;
  cancelLogin: () => void;
}

const Ctx = createContext<Api | null>(null);

export function ProtoProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>(initialState);
  const [loginGate, setLoginGate] = useState<{ next: () => void } | null>(null);
  const api = useMemo<Api>(() => {
    const nav = (s: State, fn: (n: State["nav"]) => State["nav"]): State => ({ ...s, nav: fn(s.nav) });
    return {
      state,
      loginGate,
      requireLogin: (next) => { if (state.loggedIn) next(); else setLoginGate({ next }); },
      cancelLogin: () => setLoginGate(null),
      completeLogin: () => {
        if (!loginGate) return;
        setState(login);
        setLoginGate(null);
        loginGate.next();
      },
      update: (fn) => setState(fn),
      setTab: (tab) => setState((s) => nav(s, () => ({ tab, stack: [] }))),
      push: (screen) => setState((s) => nav(s, (n) => ({ ...n, stack: [...n.stack, screen] }))),
      pop: () => setState((s) => nav(s, (n) => ({ ...n, stack: n.stack.slice(0, -1) }))),
      replace: (screen) => setState((s) => nav(s, (n) => ({ ...n, stack: [...n.stack.slice(0, -1), screen] }))),
      jump: (tab, stack) => setState((s) => ({ ...s, nav: { tab, stack } })),
      reset: () => { setState(initialState()); setLoginGate(null); },
    };
  }, [state, loginGate]);
  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}

export function useProto(): Api {
  const api = useContext(Ctx);
  if (!api) throw new Error("useProto must be used inside ProtoProvider");
  return api;
}
