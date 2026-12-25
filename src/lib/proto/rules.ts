// 原型里的业务规则。全部内容免费，没有付费、会员或额度；也没有老师、班级和作业。数字均为示例值，见 PRD「待确认」。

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
