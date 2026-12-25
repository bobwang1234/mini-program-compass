// 原型里的业务规则。全部内容免费，没有付费、会员或额度。数字均为示例值，见 PRD「待确认」。
export const CHALLENGE_TARGET = 1;

/** 老师发布清单不限篇数；这里只统计本班当月发布了几篇，同一篇的不同阅读等级只计 1 篇。 */
export function countPublished(articleIds: string[]): number {
  return new Set(articleIds).size;
}

/** 班级阅读挑战：老师布置的作业完成即达标（达标线为可配置的完成率）。 */
export function challengeProgress(done: number, total: number, target = CHALLENGE_TARGET) {
  const rate = total === 0 ? 0 : done / total;
  return { rate, met: total > 0 && rate >= target };
}

export type EntryChoice = "teacher" | "family" | "browse";

/** 打开时先选身份：老师进教师端，学生/学生家长进家庭端；“随便逛逛”不登录，按学生/家长端浏览。 */
export function resolveEntry(choice: EntryChoice): { role: "teacher" | "family"; loggedIn: boolean } {
  if (choice === "teacher") return { role: "teacher", loggedIn: true };
  return { role: "family", loggedIn: choice === "family" };
}

// ---------- 每日亲子听（数字均为建议示例值） ----------
export const LISTEN_DONE_RATIO = 0.8;
export const WEEKLY_LISTEN_GOAL = 5;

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

/** 每周目标按“听了几天”算，漏一天不清零。 */
export function weekListen(heardDays: number[], weekStart: number, goal = WEEKLY_LISTEN_GOAL) {
  const days = new Set(heardDays.filter((d) => d >= weekStart && d < weekStart + 7)).size;
  return { days, goal, met: days >= goal };
}
