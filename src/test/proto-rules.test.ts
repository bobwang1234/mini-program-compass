import { describe, expect, it } from "vitest";

import {
  challengeProgress,
  countPublished,
  FREE_SELF_READS,
  INVITE_BONUS,
  monthlyQuota,
  readAccess,
  type AccessInput,
} from "@/lib/proto/rules";

const family: AccessInput = {
  role: "child",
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
