// 原型里的业务规则。数字均为示例值，见 PRD「待确认」。
export const CHALLENGE_TARGET = 1;
export const FREE_SELF_READS = 3;
export const INVITE_BONUS = 3;

/** 老师发布清单不限篇数；这里只统计本班当月发布了几篇，同一篇的不同阅读等级只计 1 篇。 */
export function countPublished(articleIds: string[]): number {
  return new Set(articleIds).size;
}

/** 班级阅读挑战：老师布置的作业完成即达标（达标线为可配置的完成率）。 */
export function challengeProgress(done: number, total: number, target = CHALLENGE_TARGET) {
  const rate = total === 0 ? 0 : done / total;
  return { rate, met: total > 0 && rate >= target };
}

/** 本月还能免费自选几篇（老师清单不占用）。 */
export const freeReadsLeft = (used: number, bonus: number): number =>
  Math.max(0, FREE_SELF_READS + bonus - used);

/** 会员方案，价格为示例。 */
export const MEMBER_PLANS = [
  { id: "month", name: "月卡", price: 19, note: "按月付，随时可停" },
  { id: "year", name: "年卡", price: 168, note: "约 ¥14 / 月" },
] as const;

export type Access = "teacher" | "guest" | "class" | "member" | "trial" | "paywall";

export interface AccessInput {
  role: "teacher" | "family";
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

// ---------- 每日亲子听（数字均为建议示例值） ----------
export const LISTEN_DONE_RATIO = 0.8;
export const WEEKLY_LISTEN_GOAL = 5;
export const FREE_REPLAY_DAYS = 7;

export type ListenTier = "low" | "high";
/** 节目只做两档表达：1–3 年级听低年级版，4–6 年级听高年级版。 */
export const listenTier = (grade: number): ListenTier => (grade <= 3 ? "low" : "high");

/** 听到一期的大部分才算“一起听过”，避免点开就算。 */
export const isListened = (seconds: number, total: number): boolean =>
  total > 0 && seconds / total >= LISTEN_DONE_RATIO;

/** 连续收听天数：今天还没听时，从昨天往前数，不提前清零。 */
export function listenStreak(heardDays: number[], today: number): number {
  const heard = new Set(heardDays);
  let day = heard.has(today) ? today : today - 1;
  let n = 0;
  while (heard.has(day)) {
    n += 1;
    day -= 1;
  }
  return n;
}

// 连听奖励：阶梯规则用户已确认（3 天 +1 篇，7 天再 +2 篇）；每月上限为示例值。
export const LISTEN_STREAK_DAYS = 3;
export const LISTEN_STREAK_BONUS = 1;
export const LISTEN_STREAK_LONG_DAYS = 7;
export const LISTEN_STREAK_LONG_BONUS = 2;
export const LISTEN_BONUS_MONTHLY_CAP = 6;

/** 连听奖励：当天听的才算；连听第 3 天 +1 篇、第 7 天再 +2 篇，满 7 天后开始下一轮；断了重新数，每月封顶。 */
export function listenBonus(heardDays: number[]): number {
  const days = [...new Set(heardDays)].sort((a, b) => a - b);
  let run = 0;
  let prev: number | null = null;
  let earned = 0;
  for (const d of days) {
    run = prev !== null && d === prev + 1 ? run + 1 : 1;
    const pos = ((run - 1) % LISTEN_STREAK_LONG_DAYS) + 1;
    if (pos === LISTEN_STREAK_DAYS) earned += LISTEN_STREAK_BONUS;
    if (pos === LISTEN_STREAK_LONG_DAYS) earned += LISTEN_STREAK_LONG_BONUS;
    prev = d;
  }
  return Math.min(LISTEN_BONUS_MONTHLY_CAP, earned);
}

/** 这一轮连听到第几天、离下一档奖励还差几天。 */
export function listenRewardProgress(heardDays: number[], today: number) {
  const earned = listenBonus(heardDays);
  const streak = listenStreak(heardDays, today);
  const inRun = streak % LISTEN_STREAK_LONG_DAYS;
  const short = inRun < LISTEN_STREAK_DAYS;
  const target = short ? LISTEN_STREAK_DAYS : LISTEN_STREAK_LONG_DAYS;
  return {
    earned,
    capped: earned >= LISTEN_BONUS_MONTHLY_CAP,
    streak,
    inRun,
    need: target - inRun,
    nextBonus: short ? LISTEN_STREAK_BONUS : LISTEN_STREAK_LONG_BONUS,
  };
}

/** 每周目标按“听了几天”算，漏一天不清零。 */
export function weekListen(heardDays: number[], weekStart: number, goal = WEEKLY_LISTEN_GOAL) {
  const days = new Set(heardDays.filter((d) => d >= weekStart && d < weekStart + 7)).size;
  return { days, goal, met: days >= goal };
}

export type EpisodeAccess = "today" | "replay" | "unlocked" | "locked";
/** 当天一期和近 7 天回听免费；更早的往期需会员或邀请解锁。 */
export function episodeAccess(daysAgo: number, isMember: boolean, unlocked = false): EpisodeAccess {
  if (daysAgo <= 0) return "today";
  if (daysAgo <= FREE_REPLAY_DAYS) return "replay";
  return isMember || unlocked ? "unlocked" : "locked";
}
