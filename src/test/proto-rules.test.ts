import { describe, expect, it } from "vitest";

import { ARTICLES, toLevel } from "@/lib/proto/data";
import { addDays, dateLabel, weekDates, weekStart } from "@/lib/proto/dates";
import { episodeOn, EPISODES, recentEpisodes } from "@/lib/proto/listen";
import { homePlan, recommendArticles, relatedArticles, searchArticles, searchContent } from "@/lib/proto/recommend";
import { heardDates, listenTier, segmentsDone, weekListenDays } from "@/lib/proto/rules";
import { SCENARIOS } from "@/lib/proto/scenarios";
import {
  activeChild, browseDefault, childDone, GUEST, initialState, listenLog, login, markHeard, readRecords, recordRead, restore, serialize, setReadingGrade,
  type State,
} from "@/lib/proto/store";

const TODAY = "2026-12-25"; // 周五
const fresh = () => initialState(TODAY);
const addChild = (s: State, id: string, grade: number): State => ({
  ...s,
  children: [...s.children, { id, name: id, grade, level: toLevel(grade) }],
  done: { ...s.done, [id]: [] },
});

describe("只有家庭端", () => {
  it("首次展示年级选择与随便逛逛入口，不用选身份或登录", () => {
    const s = fresh();
    expect(s.loggedIn).toBe(false);
    expect(s.gradeSelected).toBe(false);
    expect(s.nav).toEqual({ tab: "home", stack: [] });
  });
  it("没有教师端、班级、作业、清单、会员和付费的数据与场景", () => {
    const s = fresh();
    for (const key of ["role", "classes", "lists", "following", "member", "quota"]) expect(s).not.toHaveProperty(key);
    expect(SCENARIOS.every((x) => x.tab === "home" || x.tab === "me")).toBe(true);
    const text = SCENARIOS.map((x) => `${x.group}${x.label}`).join("");
    expect(text).not.toMatch(/教师|老师|班级|作业|清单|广场|会员|付费|测评|评测|成长报告/);
    const screens = SCENARIOS.flatMap((x) => x.stack(TODAY).map((v) => v.s));
    expect(new Set(screens)).toEqual(new Set(["listen", "article", "gradeSetup", "history", "login", "profiles", "search", "articles"]));
  });
});

describe("日期", () => {
  it("一周从周一到周日", () => {
    expect(weekStart("2026-12-25")).toBe("2026-12-21");
    expect(weekStart("2026-12-21")).toBe("2026-12-21");
    expect(weekStart("2026-12-27")).toBe("2026-12-21");
  });
  it("跨年的一周不会错位", () => {
    expect(weekDates("2027-01-01")).toEqual(["2026-12-28", "2026-12-29", "2026-12-30", "2026-12-31", "2027-01-01", "2027-01-02", "2027-01-03"]);
  });
  it("跨月和闰年 2 月能正确往前、往后数", () => {
    expect(addDays("2027-03-01", -1)).toBe("2027-02-28");
    expect(addDays("2028-02-28", 1)).toBe("2028-02-29");
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
  });
  it("日期显示为真实月日，不在同一年时带年份", () => {
    expect(dateLabel("2026-12-05", "2026-12-25")).toBe("12月5日");
    expect(dateLabel("2026-12-31", "2027-01-01")).toBe("2026年12月31日");
  });
});

describe("每日亲子听", () => {
  it("今日节目按当前日期匹配：同一个日期永远是同一期，相邻两天不同", () => {
    expect(episodeOn(TODAY, TODAY)?.id).toBe(EPISODES[0]?.id);
    expect(episodeOn("2026-12-26", TODAY)?.id).toBe(EPISODES[1]?.id);
    expect(episodeOn("2027-01-02", TODAY)).toBe(episodeOn("2027-01-02", TODAY));
    expect(episodeOn("2026-12-24", TODAY)?.id).toBe(EPISODES.at(-1)?.id);
  });
  it("最近 7 天的节目带完整日期，跨年也连续", () => {
    expect(recentEpisodes("2027-01-02", TODAY).map((x) => x.date)).toEqual([
      "2027-01-02", "2027-01-01", "2026-12-31", "2026-12-30", "2026-12-29", "2026-12-28", "2026-12-27",
    ]);
  });
  it("1–3 年级用低年级版，4–6 年级用高年级版", () => {
    expect(listenTier(3)).toBe("low");
    expect(listenTier(4)).toBe("high");
  });
  it("标记一段就算当天听过；同一天重复收听只记一天", () => {
    let s = markHeard(fresh(), TODAY, 0, TODAY);
    s = markHeard(s, TODAY, 0, TODAY);
    s = markHeard(s, TODAY, 1, TODAY);
    expect(listenLog(s)).toHaveLength(2);
    expect(heardDates(listenLog(s))).toEqual([TODAY]);
    expect(segmentsDone(listenLog(s), TODAY)).toEqual([0, 1]);
    expect(weekListenDays(listenLog(s), TODAY)).toBe(1);
  });
  it("补听前几天的节目，记在实际收听的那一天", () => {
    const s = markHeard(fresh(), "2026-12-23", 0, TODAY);
    expect(heardDates(listenLog(s))).toEqual([TODAY]);
    expect(segmentsDone(listenLog(s), "2026-12-23")).toEqual([0]);
    expect(segmentsDone(listenLog(s), TODAY)).toEqual([]);
  });
  it("本周只算本周一到周日；上周日和跨年的记录不串", () => {
    let s = markHeard(fresh(), "2026-12-20", 0, "2026-12-20"); // 上周日
    s = markHeard(s, "2026-12-21", 0, "2026-12-21"); // 本周一
    s = markHeard(s, TODAY, 0, TODAY);
    expect(weekListenDays(listenLog(s), TODAY)).toBe(2);
    let y = markHeard(fresh(), "2026-12-31", 0, "2026-12-31");
    y = markHeard(y, "2027-01-01", 0, "2027-01-01");
    y = markHeard(y, "2026-12-01", 0, "2026-12-01"); // 同是 1 号，但不是同一天
    expect(weekListenDays(listenLog(y), "2027-01-03")).toBe(2);
    expect(heardDates(listenLog(y))).toEqual(["2026-12-01", "2026-12-31", "2027-01-01"]);
  });
  it("收听只写收听记录，不算读完文章", () => {
    const s = markHeard(fresh(), TODAY, 0, TODAY);
    expect(s.done).toEqual(fresh().done);
  });
});

describe("首页：自主内容发现", () => {
  it("首页合并为四篇推荐，与更多内容去重并覆盖所有文章", () => {
    const plan = homePlan({ articles: ARTICLES, done: [], grade: 3 });
    expect(plan.recommended).toHaveLength(4);
    expect(plan.recommended.map((r) => r.id)).toContain("a9");
    const ids = [...plan.recommended.map((r) => r.id), ...plan.more.map((a) => a.id)];
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids).toHaveLength(ARTICLES.length);
  });
  it("未读优先推荐，已读仍可在更多内容中再看", () => {
    const plan = homePlan({ articles: ARTICLES, done: ["a12", "a9", "a1"], grade: 5 });
    expect(plan.recommended.map((r) => r.id)).not.toContain("a12");
    expect(plan.more.map((a) => a.id)).toContain("a12");
    expect(plan.recommended.every((r) => r.reason.startsWith("按 L5 打开"))).toBe(true);
  });
  it("全局搜索匹配文章和节目关键词，节目只返回一次并带可打开的日期", () => {
    const result = searchContent(ARTICLES, "机器人", TODAY, TODAY);
    expect(result.articles.map((a) => a.id)).toContain("a12");
    expect(result.episodes.map(({ ep }) => ep.id)).toContain("e18");
    expect(result.episodes.every(({ ep, date }) => episodeOn(date, TODAY)?.id === ep.id)).toBe(true);
    expect(new Set(result.episodes.map(({ ep }) => ep.id)).size).toBe(result.episodes.length);
    expect(searchContent(ARTICLES, "不存在的词", TODAY, TODAY)).toEqual({ articles: [], episodes: [] });
    expect(searchContent(ARTICLES, "  ", TODAY, TODAY)).toEqual({ articles: [], episodes: [] });
  });
  it("支持正文关键词与大小写匹配", () => {
    expect(searchContent(ARTICLES, "指南针", TODAY, TODAY).articles.map((a) => a.id)).toContain("a1");
    expect(searchContent(ARTICLES, "ai", TODAY, TODAY).articles.map((a) => a.id)).toContain("a11");
  });
  it("推荐理由不使用没有数据支撑的热度说法", () => {
    expect(recommendArticles({ articles: ARTICLES, done: [] }).map((r) => r.reason).join("")).not.toMatch(/都在读|热门/);
  });
  it("读完后推荐同话题文章，不含当前这篇和已读完的", () => {
    expect(relatedArticles(ARTICLES, "a9", [])[0]?.id).toBe("a10");
    const next = relatedArticles(ARTICLES, "a9", ["a10"]).map((a) => a.id);
    expect(next).toHaveLength(2);
    expect(next).not.toContain("a9");
    expect(next).not.toContain("a10");
  });
  it("文章搜索按标题、摘要、话题找，可叠加话题", () => {
    expect(searchArticles(ARTICLES, "机器人", null).map((a) => a.id)).toContain("a12");
    expect(searchArticles(ARTICLES, "", "AI").every((a) => a.topic === "AI")).toBe(true);
    expect(searchArticles(ARTICLES, "不存在的词", null)).toEqual([]);
  });
  it("首页主题筛选只展示对应文章，回到全部恢复内容且不重复推荐", () => {
    const plan = homePlan({ articles: ARTICLES, done: [], grade: 3 });
    expect(searchArticles(plan.more, "", "历史").map((a) => a.id)).toEqual(["a3", "a7"]);
    expect(searchArticles(plan.more, "", null)).toEqual(plan.more);
    const shown = plan.recommended.map((r) => r.id);
    expect(searchArticles(plan.more, "", "历史").every((a) => !shown.includes(a.id))).toBe(true);
  });
});

describe("年级与阅读等级", () => {
  it("随便逛逛以六年级 L6 进入，不登录且保存恢复后不重复引导", () => {
    const browsing = browseDefault(fresh());
    expect(activeChild(browsing)).toMatchObject({ grade: 6, level: 6 });
    expect(browsing.loggedIn).toBe(false);
    expect(browsing.gradeSelected).toBe(true);
    const back = restore(serialize(browsing), TODAY);
    expect(back?.gradeSelected).toBe(true);
    expect(back?.guestGrade).toBe(6);
    expect(activeChild(setReadingGrade(browsing, 2))).toMatchObject({ grade: 2, level: 2 });
  });
  it("主动选择年级后完成首次引导，保存恢复不重复选择", () => {
    const selected = setReadingGrade(fresh(), 2);
    expect(selected.gradeSelected).toBe(true);
    expect(selected.loggedIn).toBe(false);
    const restored = restore(serialize(selected), TODAY);
    expect(restored?.gradeSelected).toBe(true);
    expect(restored?.guestGrade).toBe(2);
  });
  it("未完成入口选择的记录和旧版默认年级仍展示首次引导", () => {
    expect(restore(serialize(fresh()), TODAY)?.gradeSelected).toBe(false);
    const { gradeSelected: _selected, ...legacy } = serialize(fresh());
    expect(restore(legacy, TODAY)?.gradeSelected).toBe(false);
  });
  it("一至六年级与 L1–L6 一一对应，不需要测评", () => {
    for (const grade of [1, 2, 3, 4, 5, 6]) {
      expect(activeChild(setReadingGrade(fresh(), grade))).toMatchObject({ grade, level: grade });
    }
  });
  it("修改年级只改当前孩子，不改其他孩子和已有记录", () => {
    const s = addChild(recordRead(login(fresh()), "a1", TODAY), "sister", 1);
    const after = setReadingGrade(s, 5);
    expect(activeChild(after)).toMatchObject({ grade: 5, level: 5 });
    expect(after.children.find((c) => c.id === "sister")).toMatchObject({ grade: 1, level: 1 });
    expect(after.done).toEqual(s.done);
  });
});

describe("游客与家庭的记录", () => {
  it("游客不登录也能完成阅读，记在游客空间并带完整日期；同一篇只记一次", () => {
    const s = recordRead(recordRead(fresh(), "a6", TODAY), "a6", "2026-12-26");
    expect(readRecords(s, GUEST)).toEqual([{ id: "a6", date: TODAY }]);
    expect(s.children).toEqual([]);
  });
  it("登录时游客记录转入新建的孩子档案，游客空间清空，所选年级保留", () => {
    let guest = setReadingGrade(fresh(), 5);
    guest = markHeard(recordRead(guest, "a6", TODAY), TODAY, 0, TODAY);
    const s = login(guest);
    const child = activeChild(s);
    expect(child).toMatchObject({ grade: 5, level: 5 });
    expect(childDone(s, child.id)).toEqual(["a6"]);
    expect(readRecords(s, GUEST)).toEqual([]);
    expect(s.listen.guest).toEqual([]);
    expect(heardDates(listenLog(s))).toEqual([TODAY]);
  });
  it("不同孩子的阅读记录分开保存", () => {
    let s = addChild(login(fresh()), "sister", 1);
    const first = activeChild(s).id;
    s = recordRead(s, "a1", TODAY);
    s = recordRead({ ...s, activeChildId: "sister" }, "a2", "2026-12-26");
    expect(childDone(s, first)).toEqual(["a1"]);
    expect(childDone(s, "sister")).toEqual(["a2"]);
    expect(readRecords(s, GUEST)).toEqual([]);
  });
});

describe("本机保存", () => {
  it("保存后再读回，年级、档案、阅读与收听记录都不变；不保存当前停在哪个页面", () => {
    let s = addChild(login(recordRead(setReadingGrade(fresh(), 4), "a6", TODAY)), "sister", 2);
    s = markHeard({ ...s, tier: "high", nav: { tab: "me", stack: [{ s: "history" }] } }, TODAY, 2, TODAY);
    const back = restore(JSON.parse(JSON.stringify(serialize(s))), "2027-01-02");
    expect(serialize(s)).not.toHaveProperty("nav");
    expect(back).toEqual({ ...s, nav: { tab: "home", stack: [] } });
    expect(back?.anchor).toBe(TODAY);
  });
  it("没有保存过、或保存的内容损坏时，从头开始而不是混入半截数据", () => {
    expect(restore(null, TODAY)).toBeNull();
    expect(restore("oops", TODAY)).toBeNull();
    expect(restore({ children: [], done: { guest: [{ id: "a1", date: "18" }] }, listen: { guest: [], family: [] } }, TODAY)).toBeNull();
    expect(restore({ children: [], done: {}, listen: { guest: [{ on: 18, episode: TODAY, segment: 0 }], family: [] } }, TODAY)).toBeNull();
  });
  it("保存的登录状态没有孩子档案时，按游客处理", () => {
    const back = restore({ loggedIn: true, children: [], done: {}, listen: { guest: [], family: [] } }, TODAY);
    expect(back?.loggedIn).toBe(false);
    expect(activeChild(back ?? fresh()).id).toBe(GUEST);
  });
});
