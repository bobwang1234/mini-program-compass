// 原型里的业务规则。全部内容免费；没有老师、班级、作业、清单，也没有打卡目标、连续天数和奖励。
import { weekDates } from "./dates";

export type ListenTier = "low" | "high";
/** 节目只做两档表达：1–3 年级用低年级版，4–6 年级用高年级版。 */
export const listenTier = (grade: number): ListenTier => (grade <= 3 ? "low" : "high");

/** 一条收听记录：哪一天听的、听的是哪一天的节目、第几段。原型没有音频，由家长手动标记“这一段听完了”。 */
export interface ListenEntry {
  on: string;
  episode: string;
  segment: number;
}

/** 标记一段听完；同一天重复标记同一段只记一次。 */
export function markSegment(log: ListenEntry[], entry: ListenEntry): ListenEntry[] {
  const same = (e: ListenEntry) => e.on === entry.on && e.episode === entry.episode && e.segment === entry.segment;
  return log.some(same) ? log : [...log, entry];
}

/** 听过的日期（完整日期），同一天只算一天。听完一段就算这一天听过。 */
export const heardDates = (log: ListenEntry[]): string[] => [...new Set(log.map((e) => e.on))].sort();

/** 某一期节目已经听完的分段。 */
export const segmentsDone = (log: ListenEntry[], episode: string): number[] =>
  [...new Set(log.filter((e) => e.episode === episode).map((e) => e.segment))].sort((a, b) => a - b);

/** 今天所在的这一周（周一到周日）一起听了几天。只做记录。 */
export function weekListenDays(log: ListenEntry[], today: string): number {
  const heard = new Set(heardDates(log));
  return weekDates(today).filter((d) => heard.has(d)).length;
}
