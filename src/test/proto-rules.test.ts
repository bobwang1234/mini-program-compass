import { describe, expect, it } from "vitest";

import {
  challengeProgress,
  countPublished,
  isListened,
  LISTEN_DONE_RATIO,
  listenStreak,
  listenTier,
  resolveEntry,
  weekListen,
} from "@/lib/proto/rules";
import { ARTICLES } from "@/lib/proto/data";
import { TODAY } from "@/lib/proto/listen";
import { plazaSections, recommendArticles, recommendLists, searchPlaza, weakestSkill } from "@/lib/proto/recommend";
import { familyAllowed, loginFamily, recordFamilyRead, activeChild, classStats, enterApp, initialState, seekListen, toggleListen } from "@/lib/proto/store";

describe("发布统计", () => {
  it("同一篇文章在本班当月只计 1 篇", () => {
    expect(countPublished(["a1", "a1", "a2"])).toBe(2);
  });
});

describe("班级阅读挑战", () => {
  it("老师留的作业全部完成即达标", () => {
    expect(challengeProgress(32, 32).met).toBe(true);
  });
  it("没有作业或完成很少时不达标", () => {
    expect(challengeProgress(0, 0).met).toBe(false);
    expect(challengeProgress(5, 32).met).toBe(false);
  });
});

describe("选择身份进入", () => {
  it("老师进教师端，学生/学生家长进家庭端，都算已登录", () => {
    expect(resolveEntry("teacher")).toEqual({ role: "teacher", loggedIn: true });
    expect(resolveEntry("family")).toEqual({ role: "family", loggedIn: true });
  });
  it("随便逛逛进的是学生/学生家长端，不登录", () => {
    expect(resolveEntry("browse")).toEqual({ role: "family", loggedIn: false });
    const s = enterApp(initialState(), "browse");
    expect(s).toMatchObject({ entered: true, role: "family", familyLoggedIn: false });
    expect(activeChild(s).id).toBe("guest");
  });
  it("选了身份后直接进入对应一端的首页", () => {
    const t = enterApp(initialState(), "teacher");
    expect(t).toMatchObject({ entered: true, role: "teacher", teacherStatus: "logged" });
    expect(t.nav.teacher).toEqual({ tab: "discover", stack: [] });
    const f = enterApp(initialState(), "family");
    expect(f).toMatchObject({ entered: true, role: "family", familyLoggedIn: true });
  });
});

describe("家庭端清单广场", () => {
  const lists = initialState().lists;
  it("分成老师留的作业、名校名师清单、平台推荐三块，互不重复", () => {
    const p = plazaSections(lists, "c1");
    expect(p.homework.map((l) => l.id)).toEqual(["l1"]);
    expect(p.official.map((l) => l.id)).toEqual(["l7", "l8"]);
    expect(p.teachers.map((l) => l.id)).not.toContain("l1");
    expect(p.teachers.map((l) => l.id)).not.toContain("l7");
    expect(p.teachers[0]?.kind).toBe("famous");
  });
  it("没入班时没有作业，未发布的清单不出现", () => {
    const p = plazaSections(lists, null);
    expect(p.homework).toEqual([]);
    expect([...p.teachers, ...p.official].map((l) => l.id)).not.toContain("l5");
  });
  it("搜索同时找清单和文章，空关键词不返回结果", () => {
    const r = searchPlaza("机器人", lists, ARTICLES);
    expect(r.lists.map((l) => l.id)).toContain("l7");
    expect(r.articles.length).toBeGreaterThan(0);
    expect(searchPlaza("陈老师", lists, ARTICLES).lists.map((l) => l.id)).toEqual(["l3"]);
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
  it("听完只记家庭收听记录，不算孩子完成老师的阅读任务", () => {
    const before = initialState();
    const after = seekListen(toggleListen(before, "e18"), "e18", 99999);
    expect(after.listen.heardDays).toContain(TODAY);
    expect(after.listen.heardEpisodes).toContain("e18");
    expect(after.listen.playingId).toBeNull();
    expect(after.done).toEqual(before.done);
  });
});

describe("推荐", () => {
  const base = { articles: ARTICLES, interests: ["科技"], done: ["a2"], assigned: ["a1", "a6"], weakSkill: null, today: "12月18日" };
  it("家庭端不重复推荐已读完和老师已布置的文章，兴趣话题排在最前", () => {
    const recs = recommendArticles(base);
    const ids = recs.map((r) => r.id);
    expect(ids).not.toContain("a2");
    expect(ids).not.toContain("a1");
    expect(ids).not.toContain("a6");
    expect(recs[0]).toMatchObject({ id: "a5", reason: "因为喜欢「科技」" });
  });
  it("班级最弱的一项能力用来做学情补弱", () => {
    expect(weakestSkill([[90, 60, 70], [80, 70, 72]])).toEqual({ skill: "推断理解", avg: 65 });
    expect(weakestSkill([])).toBeNull();
  });
  const cls = { grade: 3, gradeLabel: "三年级", articles: ARTICLES, assigned: ["a9", "a1"], weak: { skill: "推断理解" as const, avg: 67 }, peers: [] };
  it("教师端推荐清单不含本班已布置的文章，每份最多 4 篇", () => {
    const recs = recommendLists(cls);
    expect(recs.map((r) => r.source)).toEqual(["学情补弱", "时事热点", "教材同步"]);
    for (const r of recs) {
      expect(r.articleIds.length).toBeLessThanOrEqual(4);
      expect(r.articleIds).not.toContain("a9");
      expect(r.articleIds).not.toContain("a1");
    }
  });
  it("老师发布不受篇数限制：本班已发布很多篇后仍可继续发布", () => {
    const s = initialState();
    s.classes = s.classes.map((c) => (c.id === "c1" ? { ...c, prior: 40 } : c));
    const st = classStats(s, "c1");
    expect(st.used).toBe(44);
    expect(st).not.toHaveProperty("remaining");
  });
});


describe("家庭渐进登录", () => {
  it("游客浏览使用临时年级，不默认认领示例孩子", () => {
    const s = { ...initialState(), role: "family" as const, guestGrade: 5 };
    expect(activeChild(s)).toMatchObject({ id: "guest", grade: 5, classId: null });
  });
  it("保存进度需登录，作业与入班还需确认身份", () => {
    const guest = { ...initialState(), role: "family" as const };
    for (const p of ["save", "submit", "join"] as const) expect(familyAllowed(guest, p)).toBe(false);
    const logged = loginFamily(guest, "", false);
    expect(familyAllowed(logged, "save")).toBe(true);
    expect(familyAllowed(logged, "submit")).toBe(false);
    expect(familyAllowed(logged, "join")).toBe(false);
  });
  it("未确认身份不写作业，确认后只记新孩子，原有学生不被覆盖", () => {
    const guest = { ...initialState(), role: "family" as const };
    expect(recordFamilyRead(guest, "a6", "l1")).toBe(guest);
    const logged = loginFamily(guest, "新同学", true);
    const after = recordFamilyRead(logged, "a6", "l1");
    expect(after.done["family-child"]).toEqual(["a6"]);
    expect(after.done["ch1"]).toEqual(guest.done["ch1"]);
    expect(after.classes[0]?.members.find((m) => m.childId === "family-child")?.name).toBe("新同学");
  });
  it("游客的收听记录在登录后保留", () => {
    const guest = { ...initialState(), role: "family" as const, listen: { ...initialState().listen, heardDays: [16,17,18] } };
    expect(loginFamily(guest, "", false).listen.heardDays).toEqual([16,17,18]);
  });
});
