import { describe, expect, it } from "vitest";

import { isListened, listenTier, weekListenDays } from "@/lib/proto/rules";
import { ARTICLES, toLevel } from "@/lib/proto/data";
import { TODAY, todayEpisode } from "@/lib/proto/listen";
import { featuredLists, homePlan, plazaSections, recommendArticles, relatedArticles, searchPlaza } from "@/lib/proto/recommend";
import { SCENARIOS } from "@/lib/proto/scenarios";
import { activeChild, initialState, login, recordRead, seekListen, setReadingGrade, toggleListen } from "@/lib/proto/store";

describe("只有学生 / 学生家长一种用户", () => {
  it("打开就是首页，不用选身份，也不用登录", () => {
    const s = initialState();
    expect(s.loggedIn).toBe(false);
    expect(s.nav).toEqual({ tab: "home", stack: [] });
    expect(s).not.toHaveProperty("role");
  });
  it("没有老师、班级和作业的数据与场景", () => {
    const s = initialState();
    expect(s).not.toHaveProperty("classes");
    expect(SCENARIOS.map((x) => `${x.group}${x.label}`).join("")).not.toMatch(/教师端|班级|作业/);
  });
});

describe("阅读清单", () => {
  const lists = initialState().lists;
  it("分成我关注的、名校名师推荐、平台推荐三块，互不重复，按关注人数排", () => {
    const p = plazaSections(lists, ["l2"]);
    expect(p.followed.map((l) => l.id)).toEqual(["l2"]);
    expect(p.famous.map((l) => l.id)).toEqual(["l3", "l4"]);
    expect(p.official.map((l) => l.id)).toEqual(["l7", "l8", "l1"]);
  });
  it("名师清单带署名和学校，可按名师搜索", () => {
    expect(lists.find((l) => l.id === "l3")).toMatchObject({ by: "陈老师", school: "示例 · 特级教师工作室" });
    expect(searchPlaza("陈老师", lists, ARTICLES).lists.map((l) => l.id)).toEqual(["l3"]);
  });
  it("搜索同时找清单和文章，空关键词不返回结果", () => {
    const r = searchPlaza("机器人", lists, ARTICLES);
    expect(r.lists.map((l) => l.id)).toContain("l7");
    expect(r.articles.length).toBeGreaterThan(0);
    expect(searchPlaza("  ", lists, ARTICLES)).toEqual({ lists: [], articles: [] });
  });
});

describe("每日亲子听", () => {
  it("1–3 年级听低年级版，4–6 年级听高年级版", () => {
    expect(listenTier(1)).toBe("low");
    expect(listenTier(3)).toBe("low");
    expect(listenTier(4)).toBe("high");
    expect(listenTier(6)).toBe("high");
  });
  it("每段都能单独听：听完第一段就算今天听过，没听完第一段不算", () => {
    expect(isListened(60, 180)).toBe(false);
    expect(isListened(180, 180)).toBe(true);
    const s = seekListen(toggleListen(initialState(), "e18"), "e18", 180);
    expect(s.listen.heardDays).toContain(TODAY);
    expect(s.listen.celebrate).toBeNull();
  });
  it("本周只记听了几天，同一天不重复算，上周的不算", () => {
    expect(weekListenDays([9, 14, 15, 15, 17], 14)).toBe(3);
  });
  it("听完只记收听记录，不算孩子读完文章", () => {
    const before = initialState();
    const after = seekListen(toggleListen(before, "e18"), "e18", 99999);
    expect(after.listen.heardDays).toContain(TODAY);
    expect(after.listen.heardEpisodes).toContain("e18");
    expect(after.listen.playingId).toBeNull();
    expect(after.done).toEqual(before.done);
  });
});

describe("推荐", () => {
  it("不重复推荐已读完的文章，兴趣话题排在最前", () => {
    const recs = recommendArticles({ articles: ARTICLES, interests: ["科技"], done: ["a2"], today: "12月18日" });
    expect(recs.map((r) => r.id)).not.toContain("a2");
    expect(recs[0]).toMatchObject({ id: "a5", reason: "因为喜欢「科技」" });
  });
});

describe("首页主线：听 → 读 → 接着探索", () => {
  const input = { articles: ARTICLES, interests: [] as string[], done: [] as string[], today: "12月18日" };
  it("今日首选是今天亲子听的同主题文章，且不在接着探索里再出现一次", () => {
    const relatedId = todayEpisode()?.relatedId ?? null;
    const plan = homePlan({ ...input, relatedId });
    expect(relatedId).toBe("a12");
    expect(plan.lead).toMatchObject({ id: "a12", reason: "和今天的亲子听同一主题" });
    expect(plan.next).toHaveLength(4);
    expect(plan.next.map((r) => r.id)).not.toContain("a12");
  });
  it("同主题文章读完后，今日首选换成下一篇推荐", () => {
    const plan = homePlan({ ...input, done: ["a12"], relatedId: "a12" });
    expect(plan.linked).toBe(false);
    expect(plan.lead?.id).not.toBe("a12");
  });
  it("推荐理由不使用没有数据支撑的热度说法", () => {
    expect(recommendArticles(input).map((r) => r.reason).join("")).not.toMatch(/都在读|热门/);
  });
  it("读完后接着探索同话题的文章，不含当前这篇和已读完的", () => {
    const next = relatedArticles(ARTICLES, "a9", ["a10"]);
    expect(next).toHaveLength(2);
    expect(next.map((a) => a.id)).not.toContain("a9");
    expect(next.map((a) => a.id)).not.toContain("a10");
    expect(relatedArticles(ARTICLES, "a9", [])[0]?.id).toBe("a10");
  });
  it("首页只放两份精选清单：一份编辑部、一份名师，不含已关注的", () => {
    expect(featuredLists(initialState().lists, ["l2"]).map((l) => l.id)).toEqual(["l7", "l3"]);
  });
  it("底部只有今日和我的，场景里没有清单广场、成长报告和成果分享", () => {
    expect(SCENARIOS.every((x) => x.tab === "home" || x.tab === "me")).toBe(true);
    expect(SCENARIOS.map((x) => `${x.group}${x.label}`).join("")).not.toMatch(/广场|成长报告|阅读成果/);
  });
});

describe("先体验，保存时再登录", () => {
  it("一至六年级与 L1–L6 一一对应，不需要评测", () => {
    for (const grade of [1, 2, 3, 4, 5, 6]) {
      expect(toLevel(grade)).toBe(grade);
      expect(activeChild(setReadingGrade(initialState(), grade))).toMatchObject({ grade, level: grade });
    }
    expect(SCENARIOS.map((x) => x.label).join("")).not.toMatch(/测评|评测/);
  });
  it("游客所选年级在登录后保留，修改年级同步修改默认等级", () => {
    const logged = login(setReadingGrade(initialState(), 5));
    expect(activeChild(logged)).toMatchObject({ grade: 5, level: 5 });
    const after = setReadingGrade(logged, 2);
    expect(activeChild(after)).toMatchObject({ grade: 2, level: 2 });
    expect(after.children.find((c) => c.id === "ch1")).toEqual(logged.children.find((c) => c.id === "ch1"));
    expect(after.done).toEqual(logged.done);
  });
  it("游客浏览使用临时年级，不默认认领示例孩子", () => {
    const s = { ...initialState(), guestGrade: 5 };
    expect(activeChild(s)).toMatchObject({ id: "guest", grade: 5 });
  });
  it("没登录时读完不写任何记录", () => {
    const guest = initialState();
    expect(recordRead(guest, "a6")).toBe(guest);
  });
  it("登录后读完只记到新建的孩子档案，原有孩子不被覆盖", () => {
    const guest = initialState();
    const after = recordRead(login(guest), "a6");
    expect(after.done["family-child"]).toEqual(["a6"]);
    expect(after.done["ch1"]).toEqual(guest.done["ch1"]);
  });
  it("游客的收听记录在登录后保留", () => {
    const guest = { ...initialState(), listen: { ...initialState().listen, heardDays: [16, 17, 18] } };
    expect(login(guest).listen.heardDays).toEqual([16, 17, 18]);
  });
});
