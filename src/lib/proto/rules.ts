// 原型里的业务规则。全部内容免费，没有付费、会员或额度；也没有老师、班级和作业。

// ---------- 每日亲子听 ----------
export type ListenTier = "low" | "high";
/** 节目只做两档表达：1–3 年级听低年级版，4–6 年级听高年级版。 */
export const listenTier = (grade: number): ListenTier => (grade <= 3 ? "low" : "high");

/** 每一段都能单独听懂：听完第一段「今天的一件事」就算今天一起听过，不要求听完整期。 */
export const isListened = (seconds: number, firstSegmentSeconds: number): boolean =>
  firstSegmentSeconds > 0 && seconds >= firstSegmentSeconds;

/** 本周一起听了几天。只做记录：没有每周目标，也不算连续天数，漏一天不扣任何东西。 */
export const weekListenDays = (heardDays: number[], weekStart: number): number =>
  new Set(heardDays.filter((d) => d >= weekStart && d < weekStart + 7)).size;
