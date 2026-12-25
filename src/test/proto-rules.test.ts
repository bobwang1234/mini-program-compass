import { describe, expect, it } from "vitest";

import { isListened, LISTEN_DONE_RATIO, listenStreak, listenTier, weekListen } from "@/lib/proto/rules";
import { ARTICLES, toLevel } from "@/lib/proto/data";
import { TODAY } from "@/lib/proto/listen";
import { plazaSections, recommendArticles, searchPlaza } from "@/lib/proto/recommend";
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

describe("清单广场", () => {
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
  it("听到大部分才算一起听过，点开就走不算", () => {
    expect(isListened(60, 780)).toBe(false);
    expect(isListened(780 * LISTEN_DONE_RATIO, 780)).toBe(true);
  });
  it("今天还没听时连续天数不提前清零，断了一天才重新数", () => {
    expect(listenStreak([14, 15, 17], 18)).toBe(1);
    expect(listenStreak([14, 15, 17, 18], 18)).toBe(2);
    expect(listenStreak([14, 15], 18)).toBe(0);
  });
  it("每周目标按听了几天算，漏一天不清零", () => {
    expect(weekListen([9, 14, 15, 17], 14)).toMatchObject({ days: 3, met: false });
    expect(weekListen([14, 15, 17, 18, 19], 14).met).toBe(true);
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
