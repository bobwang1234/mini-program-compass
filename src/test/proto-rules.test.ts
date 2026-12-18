import { describe, expect, it } from "vitest";

import {
  challengeProgress,
  countPublished,
  episodeAccess,
  FREE_REPLAY_DAYS,
  FREE_SELF_READS,
  isListened,
  LISTEN_DONE_RATIO,
  listenStreak,
  listenTier,
  weekListen,
  INVITE_BONUS,
  monthlyQuota,
  readAccess,
  type AccessInput,
} from "@/lib/proto/rules";
import { TODAY } from "@/lib/proto/listen";
import { initialState, seekListen, toggleListen } from "@/lib/proto/store";

const family: AccessInput = {
  role: "family",
  inClassList: false,
  isMember: false,
  alreadyOpened: false,
  selfReadsUsed: 0,
  bonusReads: 0,
};

describe("发布额度", () => {
  it("每班每月基础 12 篇，挑战达标后最多 20 篇", () => {
    expect(monthlyQuota(false)).toBe(12);
    expect(monthlyQuota(true)).toBe(20);
  });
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
