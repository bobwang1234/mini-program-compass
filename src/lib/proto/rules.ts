// 原型里的业务规则。数字均为示例值，见 PRD「待确认」。
export const BASE_QUOTA = 12;
export const MAX_QUOTA = 20;
export const CHALLENGE_TARGET = 1;
export const FREE_SELF_READS = 3;
export const INVITE_BONUS = 3;

/** 班级当月可发布的文章篇数：基础额度，挑战达标后升到上限。 */
export function monthlyQuota(challengeMet: boolean): number {
  return challengeMet ? MAX_QUOTA : BASE_QUOTA;
}

/** 同一篇文章的不同阅读等级在本班当月只计 1 篇。 */
export function countPublished(articleIds: string[]): number {
  return new Set(articleIds).size;
}

/** 班级阅读挑战：老师布置的作业完成即达标（达标线为可配置的完成率）。 */
export function challengeProgress(done: number, total: number, target = CHALLENGE_TARGET) {
  const rate = total === 0 ? 0 : done / total;
  return { rate, met: total > 0 && rate >= target };
}

export type Access = "teacher" | "guest" | "class" | "member" | "trial" | "paywall";

export interface AccessInput {
  role: "teacher" | "parent" | "child";
  teacherVerified?: boolean;
  inClassList: boolean;
  isMember: boolean;
  alreadyOpened: boolean;
  selfReadsUsed: number;
  bonusReads: number;
}

/** 谁能免费读：老师始终免费；本班清单始终免费；其余超出免费篇数后需付费或拉新解锁。 */
export function readAccess(i: AccessInput): Access {
  if (i.role === "teacher") return i.teacherVerified ? "teacher" : "guest";
  if (i.inClassList) return "class";
  if (i.isMember) return "member";
  if (i.alreadyOpened) return "trial";
  if (i.selfReadsUsed < FREE_SELF_READS + i.bonusReads) return "trial";
  return "paywall";
}
