import { describe, expect, it } from "vitest";

import {
  challengeProgress,
  countPublished,
  episodeAccess,
  FREE_REPLAY_DAYS,
  FREE_SELF_READS,
  freeReadsLeft,
  isListened,
  LISTEN_DONE_RATIO,
  listenStreak,
  listenBonus,
  listenRewardProgress,
  LISTEN_BONUS_MONTHLY_CAP,
  listenTier,
  weekListen,
  INVITE_BONUS,
  readAccess,
  type AccessInput,
} from "@/lib/proto/rules";
import { ARTICLES } from "@/lib/proto/data";
import { TODAY } from "@/lib/proto/listen";
import { recommendArticles, recommendLists, weakestSkill } from "@/lib/proto/recommend";
import { familyAllowed, loginFamily, recordFamilyRead, activeChild, accessFor, bonusTotal, classStats, initialState, seekListen, toggleListen } from "@/lib/proto/store";

const family: AccessInput = {
  role: "family",
  inClassList: false,
  isMember: false,
  alreadyOpened: false,
  selfReadsUsed: 0,
  bonusReads: 0,
};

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

describe("阅读权限", () => {
  it("教师游客无需登录即可读，不因家庭免费篇数耗尽而被锁", () => {
    expect(readAccess({ ...family, role: "teacher", teacherVerified: false, selfReadsUsed: 99 })).toBe("guest");
  });
  it("老师看文章不收费", () => {
    expect(readAccess({ ...family, role: "teacher", teacherVerified: true, selfReadsUsed: 99 })).toBe("teacher");
  });
  it("老师布置的清单对孩子始终免费，即使免费篇数已用完", () => {
    expect(readAccess({ ...family, inClassList: true, selfReadsUsed: 99 })).toBe("class");
  });
  it("超出免费篇数后出现付费墙", () => {
    expect(readAccess({ ...family, selfReadsUsed: FREE_SELF_READS - 1 })).toBe("trial");
    expect(readAccess({ ...family, selfReadsUsed: FREE_SELF_READS })).toBe("paywall");
  });
  it("付费或拉新都能解锁继续阅读", () => {
    const blocked = { ...family, selfReadsUsed: FREE_SELF_READS };
    expect(readAccess({ ...blocked, isMember: true })).toBe("member");
    expect(readAccess({ ...blocked, bonusReads: INVITE_BONUS })).toBe("trial");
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
  it("连听 3 天多 1 篇，连到 7 天再多 2 篇，断了重新数，每月封顶", () => {
    expect(listenBonus([14, 16, 17])).toBe(0);
    expect(listenBonus([14, 16, 17, 18])).toBe(1);
    expect(listenBonus([1, 2, 4, 5, 7, 8])).toBe(0);
    expect(listenBonus([1, 2, 3, 4, 5, 6])).toBe(1);
    expect(listenBonus([1, 2, 3, 4, 5, 6, 7])).toBe(3);
    expect(listenBonus(Array.from({ length: 28 }, (_, i) => i + 1))).toBe(LISTEN_BONUS_MONTHLY_CAP);
    expect(listenRewardProgress([12, 13, 14, 15], 15)).toMatchObject({ need: 3, nextBonus: 2 });
    expect(listenRewardProgress([14, 16, 17], 18).need).toBe(1);
  });
  it("连听奖励的篇数可以继续免费读清单以外的文章", () => {
    const used = { ...initialState(), familyLoggedIn: true, listen: { ...initialState().listen, heardDays: [14,16,17] }, role: "family" as const, selfReads: ["x1", "x2", "x3"] };
    expect(accessFor(used, "a12")).toBe("paywall");
    const after = seekListen(toggleListen(used, "e18"), "e18", 99999);
    expect(bonusTotal(after)).toBe(1);
    expect(accessFor(after, "a12")).toBe("trial");
  });
  it("每周目标按听了几天算，漏一天不清零", () => {
    expect(weekListen([9, 14, 15, 17], 14)).toMatchObject({ days: 3, met: false });
    expect(weekListen([14, 15, 17, 18, 19], 14).met).toBe(true);
  });
  it("当天一期和近 7 天免费，更早的往期需会员或邀请解锁", () => {
    expect(episodeAccess(0, false)).toBe("today");
    expect(episodeAccess(FREE_REPLAY_DAYS, false)).toBe("replay");
    expect(episodeAccess(FREE_REPLAY_DAYS + 1, false)).toBe("locked");
    expect(episodeAccess(FREE_REPLAY_DAYS + 1, true)).toBe("unlocked");
    expect(episodeAccess(FREE_REPLAY_DAYS + 1, false, true)).toBe("unlocked");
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

describe("免费额度", () => {
  it("每月免费 3 篇自选，邀请后增加，用完为 0", () => {
    expect(freeReadsLeft(2, 0)).toBe(1);
    expect(freeReadsLeft(FREE_SELF_READS, 0)).toBe(0);
    expect(freeReadsLeft(FREE_SELF_READS, INVITE_BONUS)).toBe(INVITE_BONUS);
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
  it("保存与领取权益需登录，作业与入班还需确认身份", () => {
    const guest = { ...initialState(), role: "family" as const };
    for (const p of ["save", "member", "invite", "reward", "submit", "join"] as const) expect(familyAllowed(guest, p)).toBe(false);
    const logged = loginFamily(guest, "", false);
    expect(familyAllowed(logged, "save")).toBe(true);
    expect(familyAllowed(logged, "member")).toBe(true);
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
  it("游客收听不兑现奖励，登录后保留收听再绑定奖励", () => {
    const guest = { ...initialState(), role: "family" as const, listen: { ...initialState().listen, heardDays: [16,17,18] } };
    expect(bonusTotal(guest)).toBe(0);
    const logged = loginFamily(guest, "", false);
    expect(logged.listen.heardDays).toEqual([16,17,18]);
    expect(bonusTotal(logged)).toBe(1);
  });
});
