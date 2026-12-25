import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

import { toLevel, type Level } from "./data";
import { isISO, toISO } from "./dates";
import { markSegment, type ListenEntry, type ListenTier } from "./rules";

export type Screen =
  | { s: "article"; id: string }
  | { s: "listen"; date: string }
  | { s: "profileEdit"; id: string | null }
  | { s: "gradeSetup" | "profiles" | "history" | "login" | "search" | "articles" };

export const art = (id: string): Screen => ({ s: "article", id });

export interface Child {
  id: string;
  name: string;
  grade: number;
  level: Level;
}
/** 读完一篇的记录，保存完整日期。 */
export interface ReadRecord {
  id: string;
  date: string;
}

/** 游客的记录放在单独的空间里，不写进任何孩子档案。 */
export const GUEST = "guest";
type Space = "guest" | "family";

export interface State {
  loggedIn: boolean;
  /** 已选择年级或随便逛逛后，不重复首次引导。 */
  gradeSelected: boolean;
  guestGrade: number;
  nav: { tab: string; stack: Screen[] };
  children: Child[];
  activeChildId: string | null;
  /** 阅读记录：按孩子档案分开保存；游客记在 GUEST 下。 */
  done: Record<string, ReadRecord[]>;
  /** 亲子听记录：游客和家庭各一份；家庭的一份全家共用。 */
  listen: Record<Space, ListenEntry[]>;
  /** 家长手动选择的节目版本；为空时按当前孩子年级。 */
  tier: ListenTier | null;
  /** 示例节目排期的起点：第一次打开原型的那一天。 */
  anchor: string;
}

export function initialState(today: string): State {
  return {
    loggedIn: false,
    gradeSelected: false,
    guestGrade: 3,
    nav: { tab: "home", stack: [] },
    children: [],
    activeChildId: null,
    done: { [GUEST]: [] },
    listen: { guest: [], family: [] },
    tier: null,
    anchor: today,
  };
}

// ---------- 派生数据 ----------

/** 没登录时用临时的游客档案，只带年级。 */
export const activeChild = (s: State): Child => {
  const guest: Child = { id: GUEST, name: "孩子", grade: s.guestGrade, level: toLevel(s.guestGrade) };
  if (!s.loggedIn) return guest;
  return s.children.find((c) => c.id === s.activeChildId) ?? s.children[0] ?? guest;
};

/** 所在年级决定默认阅读等级；单篇挑战不会修改档案。 */
export function setReadingGrade(s: State, grade: number): State {
  const level = toLevel(grade);
  if (!s.loggedIn) return { ...s, gradeSelected: true, guestGrade: level };
  const child = activeChild(s);
  return { ...s, gradeSelected: true, children: s.children.map((c) => (c.id === child.id ? { ...c, grade: level, level } : c)) };
}

/** 随便逛逛：以六年级内容进入首页，不要求登录。 */
export function browseDefault(s: State): State {
  return setReadingGrade(s, 6);
}

export const readRecords = (s: State, childId: string): ReadRecord[] => s.done[childId] ?? [];
export const childDone = (s: State, childId: string): string[] => readRecords(s, childId).map((r) => r.id);

const space = (s: State): Space => (s.loggedIn ? "family" : "guest");
/** 当前身份看到的收听记录。 */
export const listenLog = (s: State): ListenEntry[] => s.listen[space(s)];

/**
 * 登录（原型只在本机模拟）：新建一个孩子档案，把这台设备上的游客记录转入这个新档案，
 * 游客空间随之清空；已有的孩子档案不受影响。
 */
export function login(s: State): State {
  if (s.loggedIn) return s;
  const id = `child-${s.children.length + 1}`;
  const child: Child = { id, name: "孩子", grade: s.guestGrade, level: toLevel(s.guestGrade) };
  return {
    ...s,
    loggedIn: true,
    activeChildId: id,
    children: [...s.children, child],
    done: { ...s.done, [id]: readRecords(s, GUEST), [GUEST]: [] },
    listen: { guest: [], family: s.listen.guest.reduce(markSegment, s.listen.family) },
  };
}

/** 读完一篇：记到当前孩子（游客记到游客空间）。同一篇只记一次，保留第一次读完的日期。 */
export function recordRead(s: State, articleId: string, today: string): State {
  const key = activeChild(s).id;
  const records = readRecords(s, key);
  if (records.some((r) => r.id === articleId)) return s;
  return { ...s, done: { ...s.done, [key]: [...records, { id: articleId, date: today }] } };
}

/** 标记某一期的一段听完了：记在今天。只写收听记录，不改阅读记录。 */
export function markHeard(s: State, episode: string, segment: number, today: string): State {
  const key = space(s);
  return { ...s, listen: { ...s.listen, [key]: markSegment(s.listen[key], { on: today, episode, segment }) } };
}

// ---------- 本机保存 ----------

const STORAGE_KEY = "zhishi-shaonian-v1";
type Saved = Omit<State, "nav">;

/** 保存到本机的内容：不含当前停在哪个页面。 */
export function serialize(s: State): Saved {
  const { nav: _nav, ...rest } = s;
  return rest;
}

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const isEntry = (v: unknown): v is ListenEntry => isRecord(v) && isISO(v["on"]) && isISO(v["episode"]) && typeof v["segment"] === "number";
const isRead = (v: unknown): v is ReadRecord => isRecord(v) && typeof v["id"] === "string" && isISO(v["date"]);
const isChild = (v: unknown): v is Child =>
  isRecord(v) && typeof v["id"] === "string" && typeof v["name"] === "string" && typeof v["grade"] === "number";

/** 读回本机保存的内容；格式不对就整份放弃，从头开始，不混入半截数据。 */
export function restore(raw: unknown, today: string): State | null {
  if (!isRecord(raw)) return null;
  const { children, done, listen } = raw;
  if (!Array.isArray(children) || !children.every(isChild) || !isRecord(done) || !isRecord(listen)) return null;
  const guest = listen["guest"];
  const family = listen["family"];
  if (!Array.isArray(guest) || !guest.every(isEntry) || !Array.isArray(family) || !family.every(isEntry)) return null;
  const records: Record<string, ReadRecord[]> = {};
  for (const [key, list] of Object.entries(done)) {
    if (!Array.isArray(list) || !list.every(isRead)) return null;
    records[key] = list;
  }
  const grade = typeof raw["guestGrade"] === "number" ? toLevel(raw["guestGrade"]) : 3;
  const kids = children.map((c) => ({ id: c.id, name: c.name, grade: toLevel(c.grade), level: toLevel(c.grade) }));
  const loggedIn = raw["loggedIn"] === true && kids.length > 0;
  const active = raw["activeChildId"];
  const tier = raw["tier"];
  return {
    ...initialState(today),
    loggedIn,
    gradeSelected: raw["gradeSelected"] === true,
    guestGrade: grade,
    children: kids,
    activeChildId: typeof active === "string" && kids.some((c) => c.id === active) ? active : kids[0]?.id ?? null,
    done: { [GUEST]: [], ...records },
    listen: { guest, family },
    tier: tier === "low" || tier === "high" ? tier : null,
    anchor: isISO(raw["anchor"]) ? raw["anchor"] : today,
  };
}

// ---------- 上下文 ----------

interface Api {
  state: State;
  /** 设备本地的今天（完整日期）。页面在浏览器里准备好之前为空字符串。 */
  today: string;
  /** 本机存储是否可用；不可用时记录只在本次打开期间有效。 */
  storageOk: boolean;
  update: (fn: (s: State) => State) => void;
  setTab: (tab: string) => void;
  push: (screen: Screen) => void;
  pop: () => void;
  replace: (screen: Screen) => void;
  jump: (tab: string, stack: Screen[]) => void;
  reset: () => void;
  /** 等待登录后继续的动作；为空表示没有弹出登录层。 */
  loginGate: { next: () => void } | null;
  /** 需要家庭档案的动作：已登录直接做，没登录先弹可关闭的登录层。 */
  requireLogin: (next: () => void) => void;
  completeLogin: () => void;
  cancelLogin: () => void;
}

const Ctx = createContext<Api | null>(null);

export function ProtoProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>(() => initialState(""));
  const [today, setToday] = useState("");
  const [storageOk, setStorageOk] = useState(true);
  const [loginGate, setLoginGate] = useState<{ next: () => void } | null>(null);

  // 日期和本机记录只能在浏览器里读。
  useEffect(() => {
    const now = toISO(new Date());
    let text: string | null = null;
    try {
      text = window.localStorage.getItem(STORAGE_KEY);
    } catch {
      setStorageOk(false);
    }
    let saved: State | null = null;
    if (text) {
      try {
        saved = restore(JSON.parse(text), now);
      } catch {
        saved = null;
      }
    }
    setState(saved ?? initialState(now));
    setToday(now);
  }, []);

  useEffect(() => {
    if (!today) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(serialize(state)));
    } catch {
      setStorageOk(false);
    }
  }, [state, today]);

  const api = useMemo<Api>(() => {
    const nav = (s: State, fn: (n: State["nav"]) => State["nav"]): State => ({ ...s, nav: fn(s.nav) });
    return {
      state,
      today,
      storageOk,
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
      reset: () => { setState(initialState(today)); setLoginGate(null); },
    };
  }, [state, today, storageOk, loginGate]);
  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}

export function useProto(): Api {
  const api = useContext(Ctx);
  if (!api) throw new Error("useProto must be used inside ProtoProvider");
  return api;
}
